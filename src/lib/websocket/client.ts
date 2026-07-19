'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { io, Socket } from 'socket.io-client'
import { getAuthTokens } from '@/lib/auth/jwt'

// WebSocket Event Types
export interface WebSocketMessage {
  id: string
  conversationId: string
  senderId: string
  content: string
  type: 'text' | 'file' | 'image' | 'system'
  fileUrl?: string
  fileName?: string
  timestamp: Date | string
  sender?: {
    id: string
    name: string
    avatar?: string
  }
  tempId?: string
}

export interface ConversationInfo {
  id: string
  type: 'direct' | 'group' | 'consultation'
  lastMessage?: string
  lastMessageAt?: Date | string
  participants: Participant[]
  unreadCount: number
}

export interface Participant {
  id: string
  name: string
  avatar?: string
  status?: string
  isOnline: boolean
}

export interface OnlineUser {
  userId: string
  userName: string
  userRole: string
  lastSeen: Date | string
}

export interface NotificationData {
  type: 'new_message' | 'new_application' | 'consultation_booked' | 'payment_received' | 'system'
  title: string
  body: string
  data?: Record<string, any>
  timestamp: Date | string
}

export interface TypingUser {
  userId: string
  userName: string
  isTyping: boolean
  conversationId: string
}

// Hook Options
interface UseWebSocketOptions {
  autoConnect?: boolean
  onMessage?: (message: WebSocketMessage) => void
  onNotification?: (notification: NotificationData) => void
  onUserOnline?: (user: OnlineUser) => void
  onUserOffline?: (user: { userId: string; userName: string }) => void
  onTyping?: (typing: TypingUser) => void
  onError?: (error: string) => void
}

// WebSocket Hook
export function useWebSocket(options: UseWebSocketOptions = {}) {
  const socketRef = useRef<Socket | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [onlineUsers, setOnlineUsers] = useState<OnlineUser[]>([])
  const [conversations, setConversations] = useState<ConversationInfo[]>([])

  // Get socket URL
  const getSocketURL = () => {
    if (typeof window !== 'undefined') {
      return window.location.origin
    }
    return process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  }

  // Initialize socket connection
  const connect = useCallback(() => {
    if (socketRef.current?.connected) {
      return socketRef.current
    }

    const tokens = getAuthTokens()
    if (!tokens?.accessToken) {
      console.warn('[WebSocket] No auth token available')
      return null
    }

    const socket = io(getSocketURL(), {
      path: '/socket.io',
      transports: ['websocket', 'polling'],
      auth: {
        token: tokens.accessToken
      },
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 10000
    })

    // Connection events
    socket.on('connect', () => {
      console.log('[WebSocket] Connected to server')
      setIsConnected(true)
    })

    socket.on('disconnect', (reason) => {
      console.log('[WebSocket] Disconnected:', reason)
      setIsConnected(false)
    })

    socket.connect_error((error) => {
      console.error('[WebSocket] Connection error:', error)
      options.onError?.(error.message)
    })

    // Message events
    socket.on('new-message', (message: WebSocketMessage) => {
      options.onMessage?.(message)
    })

    // Notification events
    socket.on('notification', (notification: NotificationData) => {
      options.onNotification?.(notification)
    })

    // User presence events
    socket.on('user-online', (user: OnlineUser) => {
      setOnlineUsers(prev => [...prev.filter(u => u.userId !== user.userId), user])
      options.onUserOnline?.(user)
    })

    socket.on('user-offline', (user: { userId: string; userName: string }) => {
      setOnlineUsers(prev => prev.filter(u => u.userId !== user.userId))
      options.onUserOffline?.(user)
    })

    socket.on('online-users', (users: OnlineUser[]) => {
      setOnlineUsers(users)
    })

    // Typing indicators
    socket.on('user-typing', (typing: TypingUser) => {
      options.onTyping?.(typing)
    })

    // Conversations list
    socket.on('conversations-list', (data: { conversations: ConversationInfo[] }) => {
      setConversations(data.conversations)
    })

    // Error handling
    socket.on('error', (error: { message: string }) => {
      console.error('[WebSocket] Server error:', error)
      options.onError?.(error.message)
    })

    socketRef.current = socket
    return socket
  }, [options])

  // Disconnect socket
  const disconnect = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.disconnect()
      socketRef.current = null
      setIsConnected(false)
    }
  }, [])

  // Join conversation
  const joinConversation = useCallback((conversationId: string) => {
    socketRef.current?.emit('join-conversation', { conversationId })
  }, [])

  // Leave conversation
  const leaveConversation = useCallback((conversationId: string) => {
    socketRef.current?.emit('leave-conversation', { conversationId })
  }, [])

  // Send message
  const sendMessage = useCallback((
    conversationId: string,
    content: string,
    options?: {
      type?: 'text' | 'file' | 'image'
      fileUrl?: string
      fileName?: string
      replyToId?: string
      tempId?: string
    }
  ) => {
    socketRef.current?.emit('send-message', {
      conversationId,
      content,
      ...options
    })
  }, [])

  // Mark messages as read
  const markAsRead = useCallback((conversationId: string, messageIds?: string[]) => {
    socketRef.current?.emit('mark-read', { conversationId, messageIds })
  }, [])

  // Send typing indicator
  const sendTyping = useCallback((conversationId: string, isTyping: boolean) => {
    socketRef.current?.emit('typing', { conversationId, isTyping })
  }, [])

  // Update user status
  const updateStatus = useCallback((status: 'online' | 'away' | 'busy' | 'offline') => {
    socketRef.current?.emit('update-status', { status })
  }, [])

  // Get conversation history
  const getMessages = useCallback((conversationId: string, page = 1, limit = 50) => {
    socketRef.current?.emit('get-messages', { conversationId, page, limit })
  }, [])

  // Get conversations list
  const getConversations = useCallback(() => {
    socketRef.current?.emit('get-conversations')
  }, [])

  // Initiate call
  const initiateCall = useCallback((
    conversationId: string,
    targetUserId: string,
    callType: 'audio' | 'video'
  ) => {
    socketRef.current?.emit('initiate-call', { conversationId, targetUserId, callType })
  }, [])

  // Answer call
  const answerCall = useCallback((callId: string, targetUserId: string, answer: any) => {
    socketRef.current?.emit('answer-call', { callId, targetUserId, answer })
  }, [])

  // Send ICE candidate
  const sendICECandidate = useCallback((targetUserId: string, candidate: any) => {
    socketRef.current?.emit('ice-candidate', { targetUserId, candidate })
  }, [])

  // End call
  const endCall = useCallback((callId: string, targetUserId: string) => {
    socketRef.current?.emit('end-call', { callId, targetUserId })
  }, [])

  // Share file
  const shareFile = useCallback((
    conversationId: string,
    fileName: string,
    fileType: string,
    fileSize: number,
    fileUrl: string
  ) => {
    socketRef.current?.emit('share-file', { conversationId, fileName, fileType, fileSize, fileUrl })
  }, [])

  // Auto-connect on mount
  useEffect(() => {
    if (options.autoConnect !== false) {
      connect()
    }

    return () => {
      disconnect()
    }
  }, [connect, disconnect, options.autoConnect])

  return {
    socket: socketRef.current,
    isConnected,
    onlineUsers,
    conversations,
    connect,
    disconnect,
    joinConversation,
    leaveConversation,
    sendMessage,
    markAsRead,
    sendTyping,
    updateStatus,
    getMessages,
    getConversations,
    initiateCall,
    answerCall,
    sendICECandidate,
    endCall,
    shareFile
  }
}

export default useWebSocket

import { createServer } from 'http'
import { Server, Socket } from 'socket.io'
import jwt from 'jsonwebtoken'
import { db } from '@/lib/db'

// JWT Secret (should match auth config)
const JWT_SECRET = process.env.JWT_SECRET || 'zameel-super-secret-key-2024-change-in-production'

// Socket.IO Server Configuration
interface AuthenticatedSocket extends Socket {
  userId?: string
  userRole?: string
  userName?: string
}

interface ChatMessage {
  id: string
  conversationId: string
  senderId: string
  content: string
  type: 'text' | 'file' | 'image' | 'system'
  fileUrl?: string
  fileName?: string
  timestamp: Date
  readAt?: Date
}

interface TypingIndicator {
  userId: string
  userName: string
  isTyping: boolean
  conversationId: string
}

interface OnlineUser {
  userId: string
  socketId: string
  userName: string
  userRole: string
  lastSeen: Date
  conversations: Set<string>
}

// Store online users
const onlineUsers = new Map<string, OnlineUser>()
const userSockets = new Map<string, string>() // userId -> socketId
const typingUsers = new Map<string, TypingIndicator>()

// Generate unique message ID
const generateId = () => Math.random().toString(36).substr(2, 9) + Date.now().toString(36)

// Create HTTP server for Socket.IO
export const createWebSocketServer = (httpServer: any) => {
  const io = new Server(httpServer, {
    path: '/socket.io',
    cors: {
      origin: process.env.NEXT_PUBLIC_APP_URL || '*',
      methods: ['GET', 'POST'],
      credentials: true
    },
    pingTimeout: 60000,
    pingInterval: 25000,
    transports: ['websocket', 'polling'],
    // Rate limiting
    connectionStateRecovery: {
      maxDisconnections: 10,
      timeout: 30000
    }
  })

  // Authentication middleware
  io.use(async (socket: any, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.query.token
      
      if (!token) {
        return next(new Error('Authentication required'))
      }

      // Verify JWT token
      const decoded = jwt.verify(token, JWT_SECRET) as any
      
      if (!decoded || !decoded.userId) {
        return next(new Error('Invalid token'))
      }

      // Get user from database
      const user = await db.user.findUnique({
        where: { id: decoded.userId },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          isActive: true
        }
      })

      if (!user || !user.isActive) {
        return next(new Error('User not found or inactive'))
      }

      // Attach user data to socket
      socket.userId = user.id
      socket.userRole = user.role
      socket.userName = user.name

      console.log(`[WebSocket] User authenticated: ${user.name} (${user.role})`)
      next()
    } catch (error) {
      console.error('[WebSocket] Authentication error:', error)
      next(new Error('Authentication failed'))
    }
  })

  // Connection handler
  io.on('connection', async (socket: AuthenticatedSocket) => {
    console.log(`[WebSocket] User connected: ${socket.userName} (${socket.id})`)
    
    // Register online user
    const onlineUser: OnlineUser = {
      userId: socket.userId!,
      socketId: socket.id,
      userName: socket.userName!,
      userRole: socket.userRole!,
      lastSeen: new Date(),
      conversations: new Set()
    }
    
    onlineUsers.set(socket.userId!, onlineUser)
    userSockets.set(socket.userId!, socket.id)

    // Notify others that user is online
    socket.broadcast.emit('user-online', {
      userId: socket.userId,
      userName: socket.userName,
      userRole: socket.userRole
    })

    // Send online users list to connected user
    const onlineUsersList = Array.from(onlineUsers.values()).map(u => ({
      userId: u.userId,
      userName: u.userName,
      userRole: u.userRole,
      lastSeen: u.lastSeen
    }))
    socket.emit('online-users', onlineUsersList)

    // ==================== CONVERSATION EVENTS ====================
    
    // Join a conversation room
    socket.on('join-conversation', async (data: { conversationId: string }) => {
      try {
        const { conversationId } = data
        
        // Verify user is part of this conversation
        const participant = await db.conversationParticipant.findFirst({
          where: {
            conversationId,
            userId: socket.userId!
          }
        })

        if (!participant) {
          socket.emit('error', { message: 'Not authorized to join this conversation' })
          return
        }

        // Join socket room
        socket.join(`conversation:${conversationId}`)
        onlineUser.conversations.add(conversationId)
        
        console.log(`[WebSocket] ${socket.userName} joined conversation: ${conversationId}`)
        
        // Send success response
        socket.emit('conversation-joined', { 
          conversationId,
          message: 'Joined conversation successfully' 
        })

        // Notify others in conversation
        socket.to(`conversation:${conversationId}`).emit('user-joined-conversation', {
          conversationId,
          userId: socket.userId,
          userName: socket.userName
        })

        // Mark unread messages as read
        await db.message.updateMany({
          where: {
            conversationId,
            senderId: { not: socket.userId },
            readAt: null
          },
          data: { readAt: new Date() }
        })

      } catch (error) {
        console.error('[WebSocket] Error joining conversation:', error)
        socket.emit('error', { message: 'Failed to join conversation' })
      }
    })

    // Leave conversation room
    socket.on('leave-conversation', (data: { conversationId: string }) => {
      const { conversationId } = data
      socket.leave(`conversation:${conversationId}`)
      onlineUser.conversations.delete(conversationId)
      
      socket.to(`conversation:${conversationId}`).emit('user-left-conversation', {
        conversationId,
        userId: socket.userId,
        userName: socket.userName
      })
      
      console.log(`[WebSocket] ${socket.userName} left conversation: ${conversationId}`)
    })

    // ==================== MESSAGING EVENTS ====================
    
    // Send message to conversation
    socket.on('send-message', async (data: { 
      conversationId: string
      content: string
      type?: 'text' | 'file' | 'image'
      fileUrl?: string
      fileName?: string
      replyToId?: string
      tempId?: string
    }) => {
      try {
        const { conversationId, content, type = 'text', fileUrl, fileName, replyToId, tempId } = data
        
        // Validate input
        if (!content?.trim() && type === 'text') {
          socket.emit('error', { message: 'Message cannot be empty' })
          return
        }

        // Verify user is part of conversation
        const participant = await db.conversationParticipant.findFirst({
          where: {
            conversationId,
            userId: socket.userId!
          }
        })

        if (!participant) {
          socket.emit('error', { message: 'Not authorized to send messages in this conversation' })
          return
        }

        // Create message in database
        const message = await db.message.create({
          data: {
            id: generateId(),
            conversationId,
            senderId: socket.userId!,
            content: content.trim(),
            type,
            fileUrl,
            fileName,
            replyToId
          },
          include: {
            sender: {
              select: {
                id: true,
                name: true,
                avatar: true
              }
            }
          }
        })

        // Update conversation's last message and timestamp
        await db.conversation.update({
          where: { id: conversationId },
          data: {
            lastMessage: content.trim(),
            lastMessageAt: new Date()
          }
        })

        // Create message object for broadcasting
        const chatMessage: ChatMessage = {
          id: message.id,
          conversationId: message.conversationId,
          senderId: message.senderId,
          content: message.content,
          type: message.type as any,
          fileUrl: message.fileUrl || undefined,
          fileName: message.fileName || undefined,
          timestamp: message.createdAt
        }

        // Broadcast message to all participants in conversation
        io.to(`conversation:${conversationId}`).emit('new-message', {
          ...chatMessage,
          sender: message.sender,
          tempId // For optimistic UI updates
        })

        // Send notification to other participants (not sender)
        const participants = await db.conversationParticipant.findMany({
          where: {
            conversationId,
            userId: { not: socket.userId! }
          },
          include: {
            user: {
              select: { id: true, name: true, email: true }
            }
          }
        })

        for (const p of participants) {
          const recipientSocketId = userSockets.get(p.user.id)
          
          if (recipientSocketId) {
            // User is online - send real-time notification
            io.to(recipientSocketId).emit('notification', {
              type: 'new_message',
              title: 'رسالة جديدة',
              body: `${socket.userName}: ${content.substring(0, 50)}...`,
              data: {
                conversationId,
                messageId: message.id
              },
              timestamp: new Date()
            })
          } else {
            // User is offline - could trigger push notification/email here
            console.log(`[WebSocket] User ${p.user.name} offline, would send push notification`)
          }
        }

        console.log(`[WebSocket] Message sent by ${socket.userName} in conversation ${conversationId}`)

      } catch (error) {
        console.error('[WebSocket] Error sending message:', error)
        socket.emit('error', { message: 'Failed to send message' })
      }
    })

    // Mark messages as read
    socket.on('mark-read', async (data: { conversationId: string; messageIds?: string[] }) => {
      try {
        const { conversationId, messageIds } = data
        
        let updateQuery: any = {
          conversationId,
          senderId: { not: socket.userId! },
          readAt: null
        }

        if (messageIds?.length) {
          updateQuery.id = { in: messageIds }
        }

        await db.message.updateMany({
          where: updateQuery,
          data: { readAt: new Date() }
        })

        // Notify sender that messages were read
        socket.to(`conversation:${conversationId}`).emit('messages-read', {
          conversationId,
          readBy: socket.userId,
          readAt: new Date()
        })

      } catch (error) {
        console.error('[WebSocket] Error marking messages as read:', error)
      }
    })

    // ==================== TYPING INDICATORS ====================
    
    socket.on('typing', (data: { conversationId: string; isTyping: boolean }) => {
      const { conversationId, isTyping } = data
      
      if (isTyping) {
        typingUsers.set(`${socket.userId}:${conversationId}`, {
          userId: socket.userId!,
          userName: socket.userName!,
          isTyping: true,
          conversationId
        })
      } else {
        typingUsers.delete(`${socket.userId}:${conversationId}`)
      }

      socket.to(`conversation:${conversationId}`).emit('user-typing', {
        userId: socket.userId,
        userName: socket.userName,
        isTyping,
        conversationId
      })
    })

    // ==================== PRESENCE & STATUS ====================
    
    // Update user status
    socket.on('update-status', async (data: { status: 'online' | 'away' | 'busy' | 'offline' }) => {
      try {
        await db.user.update({
          where: { id: socket.userId! },
          data: { status: data.status }
        })
        
        socket.broadcast.emit('user-status-changed', {
          userId: socket.userId,
          status: data.status
        })
        
        socket.emit('status-updated', { status: data.status })
      } catch (error) {
        console.error('[WebSocket] Error updating status:', error)
      }
    })

    // Get conversation history
    socket.on('get-messages', async (data: { 
      conversationId: string
      page?: number
      limit?: number
    }) => {
      try {
        const { conversationId, page = 1, limit = 50 } = data
        
        const messages = await db.message.findMany({
          where: { conversationId },
          include: {
            sender: {
              select: {
                id: true,
                name: true,
                avatar: true
              }
            },
            replyTo: {
              include: {
                sender: {
                  select: { id: true, name: true }
                }
              }
            }
          },
          orderBy: { createdAt: 'desc' },
          skip: (page - 1) * limit,
          take: limit
        })

        // Reverse to get chronological order
        const reversedMessages = messages.reverse()

        socket.emit('messages-history', {
          conversationId,
          messages: reversedMessages,
          page,
          hasMore: messages.length === limit
        })

      } catch (error) {
        console.error('[WebSocket] Error fetching messages:', error)
        socket.emit('error', { message: 'Failed to fetch messages' })
      }
    })

    // Get user's conversations list
    socket.on('get-conversations', async () => {
      try {
        const conversations = await db.conversationParticipant.findMany({
          where: { userId: socket.userId! },
          include: {
            conversation: {
              include: {
                participants: {
                  include: {
                    user: {
                      select: {
                        id: true,
                        name: true,
                        avatar: true,
                        status: true
                      }
                    }
                  }
                },
                _count: {
                  select: {
                    messages: {
                      where: {
                        senderId: { not: socket.userId! },
                        readAt: null
                      }
                    }
                  }
                }
              }
            }
          },
          orderBy: { joinedAt: 'desc' }
        })

        socket.emit('conversations-list', {
          conversations: conversations.map(cp => ({
            id: cp.conversation.id,
            type: cp.conversation.type,
            lastMessage: cp.conversation.lastMessage,
            lastMessageAt: cp.conversation.lastMessageAt,
            participants: cp.conversation.participants.map(p => ({
              id: p.user.id,
              name: p.user.name,
              avatar: p.user.avatar,
              status: p.user.status,
              isOnline: onlineUsers.has(p.user.id)
            })),
            unreadCount: cp.conversation._count.messages
          }))
        })

      } catch (error) {
        console.error('[WebSocket] Error fetching conversations:', error)
        socket.emit('error', { message: 'Failed to fetch conversations' })
      }
    })

    // ==================== CALL EVENTS (WebRTC signaling) ====================
    
    // Initiate call
    socket.on('initiate-call', (data: { 
      conversationId: string
      targetUserId: string
      callType: 'audio' | 'video'
      offer?: any
    }) => {
      const targetSocketId = userSockets.get(data.targetUserId)
      
      if (targetSocketId) {
        io.to(targetSocketId).emit('incoming-call', {
          callId: generateId(),
          from: {
            id: socket.userId,
            name: socket.userName
          },
          callType: data.callType,
          conversationId: data.conversationId,
          offer: data.offer
        })
        
        socket.emit('call-initiated', { 
          targetUserId: data.targetUserId,
          callType: data.callType 
        })
      } else {
        socket.emit('call-failed', { 
          reason: 'User is offline',
          targetUserId: data.targetUserId 
        })
      }
    })

    // Call answer
    socket.on('answer-call', (data: { 
      callId: string
      targetUserId: string
      answer: any
    }) => {
      const targetSocketId = userSockets.get(data.targetUserId)
      if (targetSocketId) {
        io.to(targetSocketId).emit('call-answered', {
          callId: data.callId,
          from: socket.userId,
          answer: data.answer
        })
      }
    })

    // ICE candidate exchange
    socket.on('ice-candidate', (data: { 
      targetUserId: string
      candidate: any
    }) => {
      const targetSocketId = userSockets.get(data.targetUserId)
      if (targetSocketId) {
        io.to(targetSocketId).emit('ice-candidate', {
          from: socket.userId,
          candidate: data.candidate
        })
      }
    })

    // End call
    socket.on('end-call', (data: { callId: string; targetUserId: string }) => {
      const targetSocketId = userSockets.get(data.targetUserId)
      if (targetSocketId) {
        io.to(targetSocketId).emit('call-ended', {
          callId: data.callId,
          from: socket.userId
        })
      }
    })

    // ==================== FILE SHARING ====================
    
    // Share file in conversation
    socket.on('share-file', async (data: {
      conversationId: string
      fileName: string
      fileType: string
      fileSize: number
      fileUrl: string
    }) => {
      try {
        const message = await db.message.create({
          data: {
            id: generateId(),
            conversationId: data.conversationId,
            senderId: socket.userId!,
            content: `📎_SHARED_FILE:${data.fileName}`,
            type: 'file',
            fileUrl: data.fileUrl,
            fileName: data.fileName
          }
        })

        io.to(`conversation:${data.conversationId}`).emit('file-shared', {
          messageId: message.id,
          conversationId: data.conversationId,
          sender: {
            id: socket.userId,
            name: socket.userName
          },
          file: {
            name: data.fileName,
            type: data.fileType,
            size: data.fileSize,
            url: data.fileUrl
          },
          timestamp: new Date()
        })

      } catch (error) {
        console.error('[WebSocket] Error sharing file:', error)
        socket.emit('error', { message: 'Failed to share file' })
      }
    })

    // ==================== DISCONNECT HANDLER ====================
    
    socket.on('disconnect', (reason) => {
      console.log(`[WebSocket] User disconnected: ${socket.userName} (${reason})`)
      
      // Remove from online users
      if (socket.userId) {
        onlineUsers.delete(socket.userId)
        userSockets.delete(socket.userId)
        
        // Clean up typing indicators
        for (const [key, indicator] of typingUsers.entries()) {
          if (indicator.userId === socket.userId) {
            typingUsers.delete(key)
          }
        }

        // Notify others that user went offline
        socket.broadcast.emit('user-offline', {
          userId: socket.userId,
          userName: socket.userName
        })

        // Update user's last seen in database
        db.user.update({
          where: { id: socket.userId },
          data: { lastSeenAt: new Date() }
        }).catch(console.error)
      }
    })

    // Error handler
    socket.on('error', (error) => {
      console.error(`[WebSocket] Socket error (${socket.userName}):`, error)
    })

    // Ping/Pong for connection health
    socket.on('ping', () => {
      socket.emit('pong', { timestamp: new Date() })
    })
  })

  // ==================== SERVER UTILITIES ====================
  
  // Extend IO with utility functions
  ;(io as any).getOnlineUsersCount = () => onlineUsers.size
  
  ;(io as any).isUserOnline = (userId: string) => onlineUsers.has(userId)
  
  ;(io as any).sendNotificationToUser = (userId: string, notification: any) => {
    const socketId = userSockets.get(userId)
    if (socketId) {
      io.to(socketId).emit('notification', notification)
      return true
    }
    return false
  }
  
  ;(io as any).broadcastToRole = (role: string, event: string, data: any) => {
    for (const [userId, user] of onlineUsers.entries()) {
      if (user.userRole === role) {
        io.to(user.socketId).emit(event, data)
      }
    }
  }

  console.log('[WebSocket] Server initialized and ready')
  return io
}

export default createWebSocketServer

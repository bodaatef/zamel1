/**
 * 🚀 Production-Ready WebSocket Server
 * خادم WebSocket جاهز للإنتاج مع دعم التوسع
 */

import { createServer } from 'http'
import { Server, Socket } from 'socket.io'
import { createAdapter } from '@socket.io/redis-adapter'
import { getRedisClient, getRedisSubscriber, checkRateLimit } from '@/lib/redis'
import jwt from 'jsonwebtoken'
import { db } from '@/lib/db'

// ==================== CONFIGURATION ====================

const JWT_SECRET = process.env.JWT_SECRET || ''

if (!JWT_SECRET) {
  console.error('[WebSocket] ❌ JWT_SECRET environment variable is required!')
  process.exit(1)
}

const SOCKET_CONFIG = {
  // Socket.IO options
  path: '/socket.io',
  cors: {
    origin: process.env.SOCKET_CORS_ORIGIN || '*',
    methods: ['GET', 'POST'],
    credentials: true
  },
  
  // Ping configuration
  pingTimeout: 60000,
  pingInterval: 25000,
  
  // Transports
  transports: ['websocket', 'polling'] as const,
  
  // Connection state recovery
  connectionStateRecovery: {
    maxDisconnections: 10,
    timeout: 30000
  },
  
  // Rate limiting per connection
  maxEventsPerSecond: 100,
  burstLimit: 200
}

// ==================== TYPES ====================

interface AuthenticatedSocket extends Socket {
  userId?: string
  userRole?: string
  userName?: string
  isAuthenticated?: boolean
}

interface OnlineUser {
  userId: string
  socketId: string
  userName: string
  userRole: string
  lastSeen: Date
  conversations: Set<string>
  connectedAt: Date
}

interface MessagePayload {
  conversationId: string
  content: string
  type?: 'text' | 'file' | 'image' | 'system'
  fileUrl?: string
  fileName?: string
  replyToId?: string
  tempId?: string
}

// ==================== STATE MANAGEMENT ====================

// In-memory state (for single server - use Redis for multi-server)
const onlineUsers = new Map<string, OnlineUser>()
const userSockets = new Map<string, Set<string>>() // userId -> Set of socketIds
const typingUsers = new Map<string, { userId: string; userName: string; timestamp: Date }>()

// Metrics tracking
const metrics = {
  totalConnections: 0,
  activeConnections: 0,
  messagesSent: 0,
  errors: 0,
  startTime: Date.now()
}

// ==================== UTILITY FUNCTIONS ====================

function generateId(): string {
  return crypto.randomUUID()
}

function sanitizeMessage(content: string): string {
  if (!content) return ''
  return content
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .trim()
    .substring(0, 5000) // Max message length
}

// ==================== AUTHENTICATION MIDDLEWARE ====================

async function authenticateSocket(socket: AuthenticatedSocket, next: (err?: Error) => void) {
  try {
    const token = socket.handshake.auth.token || socket.handshake.query.token
    
    if (!token) {
      return next(new Error('Authentication required: No token provided'))
    }

    // Verify JWT token
    let decoded: any
    try {
      decoded = jwt.verify(token, JWT_SECRET)
    } catch (jwtError) {
      return next(new Error('Authentication failed: Invalid or expired token'))
    }
    
    if (!decoded?.userId) {
      return next(new Error('Authentication failed: Invalid token payload'))
    }

    // Rate limit authentication attempts
    const rateLimitResult = await checkRateLimit(
      socket.handshake.address || 'unknown',
      'socket_auth',
      { windowMs: 60000, maxRequests: 10 }
    )
    
    if (!rateLimitResult.allowed) {
      return next(new Error(`Rate limit exceeded: Try again after ${rateLimitResult.retryAfter} seconds`))
    }

    // Get user from database with caching
    const cacheKey = `user:${decoded.userId}`
    let user
    
    // Try cache first (would use Redis in production)
    user = await db.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        status: true
      }
    })

    if (!user) {
      return next(new Error('Authentication failed: User not found'))
    }

    if (!user.isActive) {
      return next(new Error('Authentication failed: User account is inactive'))
    }

    // Attach user data to socket
    socket.userId = user.id
    socket.userRole = user.role
    socket.userName = user.name
    socket.isAuthenticated = true

    console.log(`[WebSocket] ✅ User authenticated: ${user.name} (${user.role})`)
    next()

  } catch (error) {
    console.error('[WebSocket] Authentication error:', error)
    next(error instanceof Error ? error : new Error('Authentication failed'))
  }
}

// ==================== SERVER CREATION ====================

export async function createProductionWebSocketServer(httpServer: any): Promise<Server> {
  let io: Server
  
  try {
    // Try to create Redis adapter for scaling
    const redisClient = await getRedisClient()
    const redisSubscriber = await getRedisSubscriber()
    
    const pubClient = redisClient.duplicate()
    const subClient = redisSubscriber.duplicate()
    
    io = new Server(httpServer, {
      ...SOCKET_CONFIG,
      adapter: createAdapter(pubClient, subClient)
    })
    
    console.log('[WebSocket] 🚀 Using Redis adapter for horizontal scaling')
    
  } catch (redisError) {
    console.warn('[Redis] ⚠️ Not available, using in-memory state')
    console.warn('[WebSocket] ⚠️ Single server mode only')
    
    // Fallback without Redis
    io = new Server(httpServer, SOCKET_CONFIG)
  }

  // Apply authentication middleware
  io.use(authenticateSocket)

  // ==================== CONNECTION HANDLER ====================
  
  io.on('connection', async (socket: AuthenticatedSocket) => {
    if (!socket.isAuthenticated || !socket.userId) {
      socket.disconnect(true)
      return
    }

    metrics.totalConnections++
    metrics.activeConnections++
    
    console.log(`[WebSocket] 🔗 User connected: ${socket.userName} (${socket.id})`)
    console.log(`[WebSocket] 📊 Total connections today: ${metrics.totalConnections}, Active: ${metrics.activeConnections}`)

    // Register online user
    const onlineUser: OnlineUser = {
      userId: socket.userId!,
      socketId: socket.id,
      userName: socket.userName!,
      userRole: socket.userRole!,
      lastSeen: new Date(),
      conversations: new Set(),
      connectedAt: new Date()
    }
    
    onlineUsers.set(socket.id, onlineUser)
    
    // Track multiple sockets per user
    if (!userSockets.has(socket.userId!)) {
      userSockets.set(socket.userId!, new Set())
    }
    userSockets.get(socket.userId!)!.add(socket.id)

    // Update user status in database
    db.user.update({
      where: { id: socket.userId! },
      data: { 
        status: 'online',
        lastSeenAt: new Date()
      }
    }).catch(console.error)

    // Notify others about online status
    socket.broadcast.emit('user-online', {
      userId: socket.userId,
      userName: socket.userName,
      userRole: socket.userRole
    })

    // Send current user's info
    socket.emit('connection-established', {
      socketId: socket.id,
      userId: socket.userId,
      message: 'Connected successfully'
    })

    // Send online users list
    const onlineUsersList = Array.from(onlineUsers.values()).map(u => ({
      userId: u.userId,
      userName: u.userName,
      userRole: u.userRole,
      lastSeen: u.lastSeen
    }))
    socket.emit('online-users', onlineUsersList)

    // ==================== JOIN CONVERSATION ====================
    
    socket.on('join-conversation', async (data: { conversationId: string }) => {
      try {
        // Validate input
        if (!data.conversationId || typeof data.conversationId !== 'string') {
          socket.emit('error', { message: 'Invalid conversation ID' })
          return
        }

        // Rate limit joining rooms
        const rateLimit = await checkRateLimit(socket.userId!, 'join_room', {
          windowMs: 60000,
          maxRequests: 30
        })
        
        if (!rateLimit.allowed) {
          socket.emit('error', { message: 'Too many room joins, please slow down' })
          return
        }

        // Verify user is participant
        const participant = await db.conversationParticipant.findFirst({
          where: {
            conversationId: data.conversationId,
            userId: socket.userId!
          }
        })

        if (!participant) {
          socket.emit('error', { message: 'Not authorized to join this conversation' })
          return
        }

        // Join room
        socket.join(`conversation:${data.conversationId}`)
        onlineUser.conversations.add(data.conversationId)
        
        console.log(`[WebSocket] 👥 ${socket.userName} joined: ${data.conversationId}`)
        
        socket.emit('conversation-joined', { 
          conversationId: data.conversationId,
          success: true
        })

        socket.to(`conversation:${data.conversationId}`).emit('user-joined-conversation', {
          conversationId: data.conversationId,
          userId: socket.userId,
          userName: socket.userName
        })

        // Mark unread as read
        await db.message.updateMany({
          where: {
            conversationId: data.conversationId,
            senderId: { not: socket.userId! },
            readAt: null
          },
          data: { readAt: new Date() }
        })

      } catch (error) {
        console.error('[WebSocket] Join conversation error:', error)
        socket.emit('error', { message: 'Failed to join conversation' })
      }
    })

    // ==================== LEAVE CONVERSATION ====================
    
    socket.on('leave-conversation', (data: { conversationId: string }) => {
      if (data.conversationId) {
        socket.leave(`conversation:${data.conversationId}`)
        onlineUser.conversations.delete(data.conversationId)
        
        socket.to(`conversation:${data.conversationId}`).emit('user-left-conversation', {
          conversationId: data.conversationId,
          userId: socket.userId,
          userName: socket.userName
        })
      }
    })

    // ==================== SEND MESSAGE ====================
    
    socket.on('send-message', async (data: MessagePayload) => {
      try {
        // Validate required fields
        if (!data.conversationId || !data.content?.trim()) {
          socket.emit('error', { message: 'Conversation ID and content are required' })
          return
        }

        // Sanitize content
        const sanitizedContent = sanitizeMessage(data.content)
        
        if (!sanitizedContent) {
          socket.emit('error', { message: 'Message cannot be empty' })
          return
        }

        // Rate limit messages
        const rateLimit = await checkRateLimit(socket.userId!, 'message', {
          windowMs: 60000,
          maxRequests: 60
        })
        
        if (!rateLimit.allowed) {
          socket.emit('rate-limited', { 
            retryAfter: rateLimit.retryAfter,
            message: 'Sending messages too fast'
          })
          return
        }

        // Validate message length
        if (sanitizedContent.length > 5000) {
          socket.emit('error', { message: 'Message too long (max 5000 characters)' })
          return
        }

        // Verify participation
        const participant = await db.conversationParticipant.findFirst({
          where: {
            conversationId: data.conversationId,
            userId: socket.userId!
          }
        })

        if (!participant) {
          socket.emit('error', { message: 'Not authorized to send messages here' })
          return
        }

        // Create message in DB
        const message = await db.message.create({
          data: {
            id: generateId(),
            conversationId: data.conversationId,
            senderId: socket.userId!,
            content: sanitizedContent,
            type: data.type || 'text',
            fileUrl: data.fileUrl,
            fileName: data.fileName,
            replyToId: data.replyToId
          },
          include: {
            sender: {
              select: { id: true, name: true, avatar: true }
            }
          }
        })

        // Update conversation
        await db.conversation.update({
          where: { id: data.conversationId },
          data: {
            lastMessage: sanitizedContent.substring(0, 100),
            lastMessageAt: new Date()
          }
        })

        // Broadcast to room
        const messageData = {
          id: message.id,
          conversationId: message.conversationId,
          senderId: message.senderId,
          content: message.content,
          type: message.type,
          fileUrl: message.fileUrl,
          fileName: message.fileName,
          sender: message.sender,
          timestamp: message.createdAt,
          tempId: data.tempId
        }

        io.to(`conversation:${data.conversationId}`).emit('new-message', messageData)
        
        metrics.messagesSent++

        // Notify other participants
        const participants = await db.conversationParticipant.findMany({
          where: {
            conversationId: data.conversationId,
            userId: { not: socket.userId! }
          },
          include: {
            user: { select: { id: true, name: true } }
          }
        })

        for (const p of participants) {
          // Check if user is online and notify
          const userSocketIds = userSockets.get(p.user.id)
          
          if (userSocketIds && userSocketIds.size > 0) {
            for (const sid of userSocketIds) {
              io.to(sid).emit('notification', {
                type: 'new_message',
                title: 'رسالة جديدة',
                body: `${socket.userName}: ${sanitizedContent.substring(0, 50)}...`,
                data: { conversationId: data.conversationId, messageId: message.id },
                timestamp: new Date()
              })
            }
          }
        }

      } catch (error) {
        console.error('[WebSocket] Send message error:', error)
        metrics.errors++
        socket.emit('error', { message: 'Failed to send message' })
      }
    })

    // ==================== TYPING INDICATOR ====================
    
    socket.on('typing', (data: { conversationId: string; isTyping: boolean }) => {
      if (!data.conversationId) return
      
      const key = `${socket.userId}:${data.conversationId}`
      
      if (data.isTyping) {
        typingUsers.set(key, {
          userId: socket.userId!,
          userName: socket.userName!,
          timestamp: new Date()
        })
      } else {
        typingUsers.delete(key)
      }

      socket.to(`conversation:${data.conversationId}`).emit('user-typing', {
        userId: socket.userId,
        userName: socket.userName,
        isTyping: data.isTyping,
        conversationId: data.conversationId
      })
    })

    // ==================== MARK AS READ ====================
    
    socket.on('mark-read', async (data: { conversationId: string }) => {
      try {
        if (!data.conversationId) return
        
        await db.message.updateMany({
          where: {
            conversationId: data.conversationId,
            senderId: { not: socket.userId! },
            readAt: null
          },
          data: { readAt: new Date() }
        })

        socket.to(`conversation:${data.conversationId}`).emit('messages-read', {
          conversationId: data.conversationId,
          readBy: socket.userId,
          readAt: new Date()
        })
      } catch (error) {
        console.error('[WebSocket] Mark read error:', error)
      }
    })

    // ==================== GET MESSAGES ====================
    
    socket.on('get-messages', async (data: { conversationId: string; page?: number; limit?: number }) => {
      try {
        // Validate and sanitize pagination
        const page = Math.max(1, Math.min(data.page || 1, 100))
        const limit = Math.max(1, Math.min(data.limit || 50, 100))
        
        if (!data.conversationId) {
          socket.emit('error', { message: 'Conversation ID required' })
          return
        }

        const messages = await db.message.findMany({
          where: { conversationId: data.conversationId },
          include: {
            sender: { select: { id: true, name: true, avatar: true } },
            replyTo: {
              include: { sender: { select: { id: true, name: true } } }
            }
          },
          orderBy: { createdAt: 'desc' },
          skip: (page - 1) * limit,
          take: limit
        })

        socket.emit('messages-history', {
          conversationId: data.conversationId,
          messages: messages.reverse(),
          page,
          hasMore: messages.length === limit
        })

      } catch (error) {
        console.error('[WebSocket] Get messages error:', error)
        socket.emit('error', { message: 'Failed to fetch messages' })
      }
    })

    // ==================== GET CONVERSATIONS ====================
    
    socket.on('get-conversations', async () => {
      try {
        const conversations = await db.conversationParticipant.findMany({
          where: { userId: socket.userId! },
          include: {
            conversation: {
              include: {
                participants: {
                  include: {
                    user: { select: { id: true, name: true, avatar: true, status: true } }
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
          orderBy: { joinedAt: 'desc' },
          take: 50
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
              isOnline: userSockets.has(p.user.id)
            })),
            unreadCount: cp.conversation._count.messages
          }))
        })

      } catch (error) {
        console.error('[WebSocket] Get conversations error:', error)
        socket.emit('error', { message: 'Failed to fetch conversations' })
      }
    })

    // ==================== UPDATE STATUS ====================
    
    socket.on('update-status', async (data: { status: string }) => {
      const validStatuses = ['online', 'away', 'busy', 'offline']
      
      if (!validStatuses.includes(data.status)) {
        socket.emit('error', { message: 'Invalid status' })
        return
      }

      await db.user.update({
        where: { id: socket.userId! },
        data: { status: data.status }
      })

      socket.broadcast.emit('user-status-changed', {
        userId: socket.userId,
        status: data.status
      })
      
      socket.emit('status-updated', { status: data.status })
    })

    // ==================== CALL EVENTS (WebRTC) ====================
    
    socket.on('initiate-call', (data: { conversationId: string; targetUserId: string; callType: string }) => {
      const targetSockets = userSockets.get(data.targetUserId)
      
      if (targetSockets && targetSockets.size > 0) {
        const callData = {
          callId: generateId(),
          from: { id: socket.userId, name: socket.userName },
          callType: data.callType,
          conversationId: data.conversationId
        }
        
        targetSockets.forEach(sid => {
          io.to(sid).emit('incoming-call', callData)
        })
        
        socket.emit('call-initiated', { success: true, ...callData })
      } else {
        socket.emit('call-failed', { reason: 'User is offline' })
      }
    })

    socket.on('answer-call', (data: { callId: string; targetUserId: string; answer: any }) => {
      const targetSockets = userSockets.get(data.targetUserId)
      if (targetSockets) {
        targetSockets.forEach(sid => {
          io.to(sid).emit('call-answered', { callId: data.callId, from: socket.userId, answer: data.answer })
        })
      }
    })

    socket.on('ice-candidate', (data: { targetUserId: string; candidate: any }) => {
      const targetSockets = userSockets.get(data.targetUserId)
      if (targetSockets) {
        targetSockets.forEach(sid => {
          io.to(sid).emit('ice-candidate', { from: socket.userId, candidate: data.candidate })
        })
      }
    })

    socket.on('end-call', (data: { callId: string; targetUserId: string }) => {
      const targetSockets = userSockets.get(data.targetUserId)
      if (targetSockets) {
        targetSockets.forEach(sid => {
          io.to(sid).emit('call-ended', { callId: data.callId, from: socket.userId })
        })
      }
    })

    // ==================== FILE SHARING ====================
    
    socket.on('share-file', async (data: { conversationId: string; fileName: string; fileType: string; fileSize: number; fileUrl: string }) => {
      try {
        // Validate file size (max 25MB)
        if (data.fileSize > 25 * 1024 * 1024) {
          socket.emit('error', { message: 'File too large (max 25MB)' })
          return
        }

        const message = await db.message.create({
          data: {
            id: generateId(),
            conversationId: data.conversationId,
            senderId: socket.userId!,
            content: `[File: ${data.fileName}]`,
            type: 'file',
            fileUrl: data.fileUrl,
            fileName: data.fileName
          }
        })

        io.to(`conversation:${data.conversationId}`).emit('file-shared', {
          messageId: message.id,
          conversationId: data.conversationId,
          sender: { id: socket.userId, name: socket.userName },
          file: { name: data.fileName, type: data.fileType, size: data.fileSize, url: data.fileUrl },
          timestamp: new Date()
        })

      } catch (error) {
        console.error('[WebSocket] Share file error:', error)
        socket.emit('error', { message: 'Failed to share file' })
      }
    })

    // ==================== PING/PONG ====================
    
    socket.on('ping', () => {
      socket.emit('pong', { timestamp: new Date(), latency: Date.now() })
    })

    // ==================== DISCONNECT HANDLER ====================
    
    socket.on('disconnect', (reason) => {
      handleDisconnect(socket, reason)
    })

    // Handle errors
    socket.on('error', (error) => {
      console.error(`[WebSocket] Socket error (${socket.userName}):`, error)
      metrics.errors++
    })
  })

  // Server-level error handling
  io.engine.on('connection_error', (err) => {
    console.error('[WebSocket Engine] Connection error:', err)
    metrics.errors++
  })

  console.log('[WebSocket] ✅ Production server initialized')
  console.log(`[WebSocket] 📊 Started at: ${new Date().toISOString()}`)

  return io
}

// ==================== DISCONNECT HANDLER ====================

function handleDisconnect(socket: AuthenticatedSocket, reason: string) {
  if (!socket.userId) return

  metrics.activeConnections--
  
  console.log(`[WebSocket] 🔌 User disconnected: ${socket.userName} (${reason})`)

  // Clean up online users
  const onlineUser = onlineUsers.get(socket.id)
  if (onlineUser) {
    onlineUsers.delete(socket.id)
  }

  // Remove from user sockets mapping
  const userSocketSet = userSockets.get(socket.userId!)
  if (userSocketSet) {
    userSocketSet.delete(socket.id)
    
    // If no more sockets for this user, they're offline
    if (userSocketSet.size === 0) {
      userSockets.delete(socket.userId!)
      
      // Notify others
      socket.broadcast.emit('user-offline', {
        userId: socket.userId,
        userName: socket.userName
      })

      // Update database
      db.user.update({
        where: { id: socket.userId! },
        data: { 
          status: 'offline',
          lastSeenAt: new Date()
        }
      }).catch(console.error)
    }
  }

  // Clean up typing indicators
  for (const [key, indicator] of typingUsers.entries()) {
    if (indicator.userId === socket.userId) {
      typingUsers.delete(key)
    }
  }

  console.log(`[WebSocket] 📊 Active connections: ${metrics.activeConnections}`)
}

// ==================== METRICS & HEALTH ====================

export function getMetrics() {
  return {
    ...metrics,
    uptime: Date.now() - metrics.startTime,
    onlineUsers: onlineUsers.size,
    uniqueOnlineUsers: userSockets.size,
    typingUsers: typingUsers.size,
    memoryUsage: process.memoryUsage()
  }
}

export function healthCheck() {
  return {
    status: 'healthy',
    uptime: Date.now() - metrics.startTime,
    connections: {
      total: metrics.totalConnections,
      active: metrics.activeConnections,
      uniqueUsers: userSockets.size
    },
    messages: metrics.messagesSent,
    errors: metrics.errors
  }
}

export default createProductionWebSocketServer

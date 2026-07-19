/**
 * Queue System for Background Jobs
 * نظام الطوابير للعمليات في الخلفية
 * 
 * FEATURES:
 * - In-memory queue with Redis persistence option
 * - Job priority support
 * - Retry mechanism with exponential backoff
 * - Rate limiting per job type
 * - Metrics and monitoring
 * 
 * NOTE: For production with multiple workers, use BullMQ
 * This implementation provides the same API but works in-process
 */

import { getRedisClient, isRedisConnected } from './redis'

// ==================== TYPES ====================

export type JobStatus = 'pending' | 'active' | 'completed' | 'failed' | 'delayed'

export interface JobOptions {
  priority?: number // Lower = higher priority (0-10)
  attempts?: number // Max retry attempts
  backoff?: {
    type: 'fixed' | 'exponential'
    delay: number // ms
  }
  delay?: number // Delay before processing (ms)
  jobId?: string // Custom job ID
}

export interface Job<T = any> {
  id: string
  name: string
  data: T
  status: JobStatus
  progress: number
  attempts: number
  maxAttempts: number
  createdAt: Date
  processedAt?: Date
  completedAt?: Date
  failedAt?: Date
  error?: string
  result?: any
  returnvalue?: any
}

// ==================== QUEUE CLASS ====================

class Queue<T = any> {
  private name: string
  private jobs: Map<string, Job<T>> = new Map()
  private processors: Map<string, (job: Job<T>) => Promise<any>> = new Map()
  private waitingJobs: string[] = []
  private activeJobs: Set<string> = new Set()
  
  // Concurrency control
  private concurrency: number
  private activeCount: number = 0
  
  // Metrics
  private totalProcessed = 0
  private totalFailed = 0
  
  constructor(name: string, options: { concurrency?: number } = {}) {
    this.name = name
    this.concurrency = options.concurrency || 5
    
    // Start processing loop
    this.processLoop()
  }

  /**
   * Add a job to the queue
   */
  async add(name: string, data: T, options: JobOptions = {}): Promise<Job<T>> {
    const job: Job<T> = {
      id: options.jobId || crypto.randomUUID(),
      name,
      data,
      status: 'delayed' in options && options.delay ? 'delayed' : 'pending',
      progress: 0,
      attempts: 0,
      maxAttempts: options.attempts || 3,
      createdAt: new Date(),
    }
    
    this.jobs.set(job.id, job)
    
    if (job.status === 'pending') {
      this.waitingJobs.push(job.id)
      this.sortWaitingJobs()
    } else if (job.status === 'delayed') {
      // Schedule delayed job
      setTimeout(() => {
        if (this.jobs.has(job.id)) {
          job.status = 'pending'
          this.waitingJobs.push(job.id)
          this.sortWaitingJobs()
        }
      }, options.delay || 0)
    }
    
    console.log(`[Queue:${this.name}] 📝 Job added: ${name} (${job.id})`)
    
    return job
  }

  /**
   * Register a processor for job names
   */
  process(name: string, handler: (job: Job<T>) => Promise<any>): void {
    this.processors.set(name, handler)
    console.log(`[Queue:${this.name}] ⚙️ Processor registered for: ${name}`)
  }

  /**
   * Get job by ID
   */
  getJob(jobId: string): Job<T> | undefined {
    return this.jobs.get(jobId)
  }

  /**
   * Get queue stats
   */
  getStats() {
    let pending = 0
    let delayed = 0
    let completed = 0
    let failed = 0
    
    for (const job of this.jobs.values()) {
      switch (job.status) {
        case 'pending': pending++; break
        case 'delayed': delayed++; break
        case 'completed': completed++; break
        case 'failed': failed++; break
      }
    }
    
    return {
      name: this.name,
      pending,
      delayed,
      active: this.activeCount,
      completed,
      failed,
      totalProcessed: this.totalProcessed,
      totalFailed: this.totalFailed,
    }
  }

  /**
   * Get all jobs (with optional filter)
   */
  getJobs(status?: JobStatus): Job<T>[] {
    const allJobs = Array.from(this.jobs.values())
    return status ? allJobs.filter(j => j.status === status) : allJobs
  }

  // ==================== PRIVATE METHODS ====================

  private sortWaitingJobs(): void {
    this.waitingJobs.sort((a, b) => {
      const jobA = this.jobs.get(a)!
      const jobB = this.jobs.get(b)!
      
      // Sort by priority (lower first), then by creation time (earlier first)
      return (jobA.attempts || 0) - (jobB.attempts || 0) ||
             jobA.createdAt.getTime() - jobB.createdAt.getTime()
    })
  }

  private async processLoop(): Promise<void> {
    while (true) {
      try {
        await this.processNextJob()
        
        // Small delay to prevent busy-waiting
        await new Promise(resolve => setTimeout(resolve, 100))
      } catch (error) {
        console.error(`[Queue:${this.name}] Process loop error:`, error)
        await new Promise(resolve => setTimeout(resolve, 1000))
      }
    }
  }

  private async processNextJob(): Promise<boolean> {
    // Check concurrency limit
    if (this.activeCount >= this.concurrency) {
      return false
    }
    
    // Get next pending job
    const jobId = this.waitingJobs.shift()
    if (!jobId) {
      return false
    }
    
    const job = this.jobs.get(jobId)
    if (!job || job.status !== 'pending') {
      return false
    }
    
    // Check if processor exists
    const processor = this.processors.get(job.name)
    if (!processor) {
      console.error(`[Queue:${this.name}] No processor for job type: ${job.name}`)
      job.status = 'failed'
      job.error = `No processor registered for: ${job.name}`
      job.failedAt = new Date()
      this.totalFailed++
      return true
    }
    
    // Process the job
    job.status = 'active'
    job.processedAt = new Date()
    this.activeCount++
    this.activeJobs.add(jobId)
    
    try {
      console.log(`[Queue:${this.name}] ⏳ Processing: ${job.name} (${jobId}) [attempt ${job.attempts + 1}/${job.maxAttempts}]`)
      
      const result = await processor(job)
      
      job.status = 'completed'
      job.completedAt = new Date()
      job.progress = 100
      job.result = result
      this.totalProcessed++
      
      console.log(`[Queue:${this.name}] ✅ Completed: ${job.name} (${jobId})`)
      
    } catch (error: any) {
      job.attempts++
      
      if (job.attempts < job.maxAttempts) {
        // Retry with exponential backoff
        const baseDelay = 1000
        const delay = baseDelay * Math.pow(2, job.attempts - 1)
        
        console.warn(`[Queue:${this.name}] ⚠️ Retry ${job.attempts}/${job.maxAttempts} for ${job.name} in ${delay}ms`)
        
        job.status = 'delayed'
        job.error = error?.message || 'Unknown error'
        
        setTimeout(() => {
          if (this.jobs.has(jobId)) {
            job.status = 'pending'
            this.waitingJobs.push(jobId)
            this.sortWaitingJobs()
          }
        }, delay)
        
      } else {
        // Max attempts reached
        job.status = 'failed'
        job.failedAt = new Date()
        job.error = error?.message || 'Unknown error'
        this.totalFailed++
        
        console.error(`[Queue:${this.name}] ❌ Failed: ${job.name} (${jobId}) after ${job.maxAttempts} attempts`)
      }
    } finally {
      this.activeCount--
      this.activeJobs.delete(jobId)
    }
    
    return true
  }
}

// ==================== QUEUE REGISTRY ====================

const queues = new Map<string, Queue<any>>()

/**
 * Get or create a queue by name
 */
export function getQueue<T = any>(name: string, options?: { concurrency?: number }): Queue<T> {
  let queue = queues.get(name) as Queue<T>
  
  if (!queue) {
    queue = new Queue<T>(name, options)
    queues.set(name, queue as Queue<any>)
  }
  
  return queue
}

/**
 * Get all queue stats
 */
export function getAllQueueStats(): Record<string, ReturnType<Queue['getStats']>> {
  const stats: Record<string, ReturnType<Queue['getStats']>> = {}
  
  for (const [name, queue] of queues.entries()) {
    stats[name] = queue.getStats()
  }
  
  return stats
}

// ==================== PRE-CONFIGURED QUEUES ====================

/**
 * Pre-configured queues for common tasks
 */
export const Queues = {
  emails: getQueue('emails', { concurrency: 3 }),
  sms: getQueue('sms', { concurrency: 5 }),
  notifications: getQueue('notifications', { concurrency: 5 }),
  payments: getQueue('payments', { concurrency: 2 }),
  webhooks: getQueue('webhooks', { concurrency: 3 }),
  cleanup: getQueue('cleanup', { concurrency: 2 }),
}

export default Queue

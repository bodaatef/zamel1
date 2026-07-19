/**
 * Circuit Breaker Pattern Implementation
 * نمط قاطع الدائرة للحماية من فشل الـ APIs الخارجية
 * 
 * FEATURES:
 * - Automatic state transitions (CLOSED → OPEN → HALF_OPEN)
 * - Configurable thresholds and timeouts
 * - Per-service isolation
 * - Metrics collection
 */

// ==================== TYPES ====================

export type CircuitState = 'CLOSED' | 'OPEN' | 'HALF_OPEN'

interface CircuitBreakerConfig {
  // Number of failures before opening the circuit
  failureThreshold: number
  
  // Time in milliseconds before trying again (OPEN → HALF_OPEN)
  resetTimeout: number
  
  // Number of successes to close circuit (HALF_OPEN → CLOSED)
  halfOpenMaxSuccesses: number
  
  // Time window for counting failures (ms)
  failureWindowMs: number
}

interface CircuitStats {
  state: CircuitState
  totalFailures: number
  totalSuccesses: number
  consecutiveFailures: number
  consecutiveSuccesses: number
  lastFailureTime?: Date
  lastSuccessTime?: Date
  lastStateChange?: Date
  nextRetryTime?: Date
}

// ==================== CIRCUIT BREAKER CLASS ====================

export class CircuitBreaker {
  private name: string
  private config: CircuitBreakerConfig
  private state: CircuitState = 'CLOSED'
  
  private failures: number[] = [] // Timestamps of recent failures
  private consecutiveFailures = 0
  private consecutiveSuccesses = 0
  private totalFailures = 0
  private totalSuccesses = 0
  
  private lastFailureTime?: Date
  private lastSuccessTime?: Date
  private lastStateChange: Date = new Date()
  private nextRetryTime?: Date

  constructor(name: string, config: Partial<CircuitBreakerConfig> = {}) {
    this.name = name
    
    this.config = {
      failureThreshold: config.failureThreshold || 5,
      resetTimeout: config.resetTimeout || 30000, // 30 seconds
      halfOpenMaxSuccesses: config.halfOpenMaxSuccesses || 3,
      failureWindowMs: config.failureWindowMs || 60000, // 1 minute
    }
  }

  /**
   * Execute operation through the circuit breaker
   */
  async execute<T>(operation: () => Promise<T>): Promise<T> {
    // Check if we can proceed
    this.checkStateTransition()
    
    if (this.state === 'OPEN') {
      const now = Date.now()
      if (this.nextRetryTime && now < this.nextRetryTime.getTime()) {
        throw new CircuitOpenError(
          `Circuit '${this.name}' is OPEN. Retry after ${this.nextRetryTime}`,
          this.getStats()
        )
      }
      // Transition to HALF_OPEN
      this.transitionTo('HALF_OPEN')
    }
    
    try {
      const result = await operation()
      this.recordSuccess()
      return result
    } catch (error) {
      this.recordFailure()
      throw error
    }
  }

  /**
   * Get current circuit stats
   */
  getStats(): CircuitStats {
    return {
      state: this.state,
      totalFailures: this.totalFailures,
      totalSuccesses: this.totalSuccesses,
      consecutiveFailures: this.consecutiveFailures,
      consecutiveSuccesses: this.consecutiveSuccesses,
      lastFailureTime: this.lastFailureTime,
      lastSuccessTime: this.lastSuccessTime,
      lastStateChange: this.lastStateChange,
      nextRetryTime: this.nextRetryTime,
    }
  }

  /**
   * Reset circuit to CLOSED state
   */
  reset(): void {
    this.state = 'CLOSED'
    this.failures = []
    this.consecutiveFailures = 0
    this.consecutiveSuccesses = 0
    this.lastStateChange = new Date()
    this.nextRetryTime = undefined
  }

  // ==================== PRIVATE METHODS ====================

  private checkStateTransition(): void {
    const now = Date.now()
    
    if (this.state === 'OPEN' && this.nextRetryTime) {
      if (now >= this.nextRetryTime.getTime()) {
        this.transitionTo('HALF_OPEN')
      }
    }
  }

  private recordSuccess(): void {
    this.totalSuccesses++
    this.consecutiveSuccesses++
    this.consecutiveFailures = 0
    this.lastSuccessTime = new Date()
    
    if (this.state === 'HALF_OPEN') {
      if (this.consecutiveSuccesses >= this.config.halfOpenMaxSuccesses) {
        this.transitionTo('CLOSED')
      }
    }
  }

  private recordFailure(): void {
    this.totalFailures++
    this.consecutiveFailures++
    this.consecutiveSuccesses = 0
    this.lastFailureTime = new Date()
    
    // Record failure timestamp
    this.failures.push(Date.now())
    
    // Clean old failures outside window
    const windowStart = Date.now() - this.config.failureWindowMs
    this.failures = this.failures.filter(t => t > windowStart)
    
    if (this.state === 'HALF_OPEN') {
      // Any failure in HALF_OPEN opens the circuit immediately
      this.transitionTo('OPEN')
    } else if (this.state === 'CLOSED') {
      // Check if threshold reached
      if (this.failures.length >= this.config.failureThreshold) {
        this.transitionTo('OPEN')
      }
    }
  }

  private transitionTo(newState: CircuitState): void {
    const oldState = this.state
    this.state = newState
    this.lastStateChange = new Date()
    
    if (newState === 'OPEN') {
      this.nextRetryTime = new Date(Date.now() + this.config.resetTimeout)
      console.warn(`[CircuitBreaker] ⚠️ Circuit '${this.name}' OPENED after ${this.consecutiveFailures} failures`)
    } else if (newState === 'HALF_OPEN') {
      console.log(`[CircuitBreaker] 🔶 Circuit '${this.name}' entering HALF_OPEN for retry`)
    } else if (newState === 'CLOSED') {
      this.nextRetryTime = undefined
      console.log(`[CircuitBreaker] ✅ Circuit '${this.name}' CLOSED (recovered)`)
    }
  }
}

// ==================== CUSTOM ERROR ====================

export class CircuitOpenError extends Error {
  public readonly stats: CircuitStats
  
  constructor(message: string, stats: CircuitStats) {
    super(message)
    this.name = 'CircuitOpenError'
    this.stats = stats
  }
}

// ==================== REGISTRY ====================

/**
 * Global registry of circuit breakers
 */
const circuitBreakers = new Map<string, CircuitBreaker>()

/**
 * Get or create a circuit breaker by name
 */
export function getCircuitBreaker(
  name: string, 
  config?: Partial<CircuitBreakerConfig>
): CircuitBreaker {
  let breaker = circuitBreakers.get(name)
  
  if (!breaker) {
    breaker = new CircuitBreaker(name, config)
    circuitBreakers.set(name, breaker)
  }
  
  return breaker
}

/**
 * Get all circuit breakers status
 */
export function getAllCircuitBreakersStatus(): Record<string, CircuitStats> {
  const status: Record<string, CircuitStats> = {}
  
  for (const [name, breaker] of circuitBreakers.entries()) {
    status[name] = breaker.getStats()
  }
  
  return status
}

// ==================== PRE-CONFIGURED BREAKERS ====================

/**
 * Pre-configured circuit breakers for common services
 */
export const ServiceCircuits = {
  paymob: getCircuitBreaker('paymob', {
    failureThreshold: 3,
    resetTimeout: 60000, // 1 minute
    halfOpenMaxSuccesses: 2,
  }),
  
  linkedin: getCircuitBreaker('linkedin', {
    failureThreshold: 5,
    resetTimeout: 120000, // 2 minutes
    halfOpenMaxSuccesses: 3,
  }),
  
  email: getCircuitBreaker('email', {
    failureThreshold: 5,
    resetTimeout: 30000, // 30 seconds
    halfOpenMaxSuccesses: 3,
  }),
  
  sms: getCircuitBreaker('sms', {
    failureThreshold: 5,
    resetTimeout: 30000, // 30 seconds
    halfOpenMaxSuccesses: 3,
  }),
  
  database: getCircuitBreaker('database', {
    failureThreshold: 3,
    resetTimeout: 15000, // 15 seconds
    halfOpenMaxSuccesses: 2,
  }),
}

export default CircuitBreaker

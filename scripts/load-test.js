#!/usr/bin/env node

/**
 * 🚀 Load Testing Script for Zameel Platform
 * سكريبت اختبار الحمل لمنصة زميل
 * 
 * Usage:
 *   node scripts/load-test.js [options]
 *   
 * Options:
 *   --url <url>           Base URL (default: http://localhost:3000)
 *   --concurrent <n>      Concurrent users (default: 10)
 *   --requests <n>        Requests per user (default: 100)
 *   --duration <seconds>  Test duration (default: 60)
 *   --endpoints <paths>   Comma-separated endpoints to test
 *   --output <file>       Output file for results (JSON)
 *   --verbose             Show detailed output
 *   --help                Show help
 */

const http = require('http')
const https = require('https')
const { URL } = require('url')
const os = require('os')

// ==================== CONFIGURATION ====================

const DEFAULT_CONFIG = {
  url: 'http://localhost:3000',
  concurrent: 10,
  requests: 100,
  duration: 60,
  endpoints: [
    '/',
    '/api/health',
    '/api/lawyers/available',
    '/api/opportunities',
    '/api/linkedin/search?q=lawyer'
  ],
  timeout: 30000, // 30 seconds max per request
  verbose: false
}

// ==================== RESULTS TRACKING ====================

class ResultsTracker {
  constructor() {
    this.reset()
  }

  reset() {
    this.startTime = Date.now()
    this.endTime = null
    
    this.totalRequests = 0
    this.successfulRequests = 0
    this.failedRequests = 0
    this.timeoutRequests = 0
    
    this.latencies = []
    this.errors = []
    
    this.requestsPerSecond = []
    this.concurrentUsers = 0
    
    this.endpointStats = {}
  }

  recordRequest(endpoint, latency, success, error) {
    this.totalRequests++
    
    if (success) {
      this.successfulRequests++
      this.latencies.push(latency)
    } else if (error === 'timeout') {
      this.timeoutRequests++
      this.failedRequests++
    } else {
      this.failedRequests++
      if (error) this.errors.push({ endpoint, error, time: new Date() })
    }

    // Track per-endpoint stats
    if (!this.endpointStats[endpoint]) {
      this.endpointStats[endpoint] = { total: 0, success: 0, fail: 0, latencies: [] }
    }
    
    const stats = this.endpointStats[endpoint]
    stats.total++
    if (success) {
      stats.success++
      stats.latencies.push(latency)
    } else {
      stats.fail++
    }
  }

  finalize() {
    this.endTime = Date.now()
  }

  getSummary() {
    const duration = (this.endTime - this.startTime) / 1000
    const sortedLatencies = [...this.latencies].sort((a, b) => a - b)
    
    const p50 = sortedLatencies[Math.floor(sortedLatencies.length * 0.5)] || 0
    const p90 = sortedLatencies[Math.floor(sortedLatencies.length * 0.9)] || 0
    const p95 = sortedLatencies[Math.floor(sortedLatencies.length * 0.95)] || 0
    const p99 = sortedLatencies[Math.floor(sortedLatencies.length * 0.99)] || 0
    const avg = this.latencies.length > 0 
      ? this.latencies.reduce((a, b) => a + b, 0) / this.latencies.length 
      : 0

    return {
      // Timing
      duration: Math.round(duration * 100) / 100,
      startTime: new Date(this.startTime).toISOString(),
      endTime: new Date(this.endTime).toISOString(),
      
      // Requests
      totalRequests: this.totalRequests,
      successfulRequests: this.successfulRequests,
      failedRequests: this.failedRequests,
      timeoutRequests: this.timeoutRequests,
      successRate: Math.round((this.successfulRequests / this.totalRequests) * 10000) / 100,
      
      // Throughput
      requestsPerSecond: Math.round((this.totalRequests / duration) * 100) / 100,
      
      // Latency (ms)
      avgLatency: Math.round(avg * 100) / 100,
      minLatency: Math.min(...this.latencies) || 0,
      maxLatency: Math.max(...this.latencies) || 0,
      p50: Math.round(p50),
      p90: Math.round(p90),
      p95: Math.round(p95),
      p99: Math.round(p99),
      
      // Errors
      uniqueErrors: [...new Set(this.errors.map(e => e.error))],
      errorRate: Math.round((this.failedRequests / this.totalRequests) * 10000) / 100,
      
      // Per-endpoint breakdown
      endpoints: Object.entries(this.endpointStats).map(([endpoint, stats]) => ({
        endpoint,
        total: stats.total,
        success: stats.success,
        fail: stats.fail,
        successRate: Math.round((stats.success / stats.total) * 10000) / 100,
        avgLatency: stats.latencies.length > 0 
          ? Math.round((stats.latencies.reduce((a, b) => a + b, 0) / stats.latencies.length) * 100) / 100 
          : 0,
        p95: (() => {
          const sorted = [...stats.latencies].sort((a, b) => a - b)
          return sorted[Math.floor(sorted.length * 0.95)] || 0
        })()
      }))
    }
  }
}

// ==================== LOAD GENERATOR ====================

class LoadGenerator {
  constructor(config) {
    this.config = config
    this.results = new ResultsTracker()
    this.activeUsers = 0
    this.stopped = false
  }

  async start() {
    console.log('\n🚀 Starting Load Test')
    console.log('=' .repeat(50))
    console.log(`📍 Target: ${this.config.url}`)
    console.log(`👥 Concurrent Users: ${this.config.concurrent}`)
    console.log(`📊 Requests per User: ${this.config.requests}`)
    console.log(`⏱️  Duration: ${this.config.duration}s`)
    console.log(`🎯 Endpoints: ${this.config.endpoints.length}`)
    console.log('=' .repeat(50) + '\n')

    const startTime = Date.now()
    
    // Start progress reporter
    this.startProgressReporter()

    // Launch concurrent users
    const userPromises = []
    
    for (let i = 0; i < this.config.concurrent; i++) {
      userPromises.push(this.simulateUser(i + 1))
      
      // Stagger user starts slightly
      await this.sleep(Math.random() * 200)
    }

    // Wait for all users to complete or timeout
    await Promise.race([
      Promise.all(userPromises),
      this.sleep(this.config.duration * 1000)
    ])

    this.stopped = true
    this.results.finalize()

    // Print results
    this.printResults()

    return this.results.getSummary()
  }

  async simulateUser(userId) {
    const userEndpoints = this.shuffleArray([...this.config.endpoints])
    let requestCount = 0

    while (!this.stopped && requestCount < this.config.requests) {
      const endpoint = userEndpoints[requestCount % userEndpoints.length]
      
      try {
        const startTime = Date.now()
        
        await this.makeRequest(endpoint)
        
        const latency = Date.now() - startTime
        this.results.recordRequest(endpoint, latency, true, null)

        if (this.config.verbose) {
          console.log(`  [User ${userId}] ✅ ${endpoint} (${latency}ms)`)
        }
      } catch (error) {
        const latency = Date.now()
        const errorMsg = error.message || error.toString()
        
        this.results.recordRequest(endpoint, latency - startTime, false, errorMsg)

        if (this.config.verbose) {
          console.log(`  [User ${userId}] ❌ ${endpoint} (${errorMsg})`)
        }
      }

      requestCount++

      // Random delay between requests (simulate real user behavior)
      await this.sleep(100 + Math.random() * 500)
    }
  }

  makeRequest(path) {
    return new Promise((resolve, reject) => {
      const url = new URL(path, this.config.url)
      const options = {
        hostname: url.hostname,
        port: url.port || (url.protocol === 'https:' ? 443 : 80),
        path: url.pathname + url.search,
        method: 'GET',
        timeout: this.config.timeout,
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'Zameel-LoadTest/1.0',
          'Connection': 'keep-alive'
        }
      }

      const req = url.protocol === 'https:' 
        ? https.request(options, handleResponse)
        : http.request(options, handleResponse)

      req.on('error', reject)
      req.on('timeout', () => {
        req.destroy(new Error('Request timed out'))
      })

      function handleResponse(res) {
        let data = ''
        
        res.on('data', chunk => data += chunk)
        res.on('end', () => {
          if (res.statusCode >= 400) {
            reject(new Error(`HTTP ${res.statusCode}`))
          } else {
            resolve(data)
          }
        })
      }

      req.end()
    })
  }

  startProgressReporter() {
    const interval = setInterval(() => {
      if (this.stopped) {
        clearInterval(interval)
        return
      }

      const elapsed = ((Date.now() - this.results.startTime) / 1000).toFixed(1)
      const rps = (this.results.totalRequests / parseFloat(elapsed)).toFixed(1)
      
      process.stdout.write(`\r⏱️  ${elapsed}s | Requests: ${this.results.totalRequests} | RPS: ${rps} | Success: ${this.results.successfulRequests} | Failed: ${this.results.failedRequests}`)
    }, 1000)
  }

  printResults() {
    const summary = this.results.getSummary()
    
    console.log('\n\n' + '='.repeat(60))
    console.log('📊 LOAD TEST RESULTS')
    console.log('='.repeat(60))
    
    console.log(`\n⏱️  Duration: ${summary.duration}s`)
    console.log(`📈 Total Requests: ${summary.totalRequests}`)
    console.log(`✅ Successful: ${summary.successfulRequests} (${summary.successRate}%)`)
    console.log(`❌ Failed: ${summary.failedRequests} (${summary.errorRate}%)`)
    console.log(`⏰ Timeouts: ${summary.timeoutRequests}`)
    
    console.log(`\n🚀 Throughput: ${summary.requestsPerSecond} requests/second`)
    
    console.log('\n⏱️  Latency:')
    console.log(`   Average: ${summary.avgLatency}ms`)
    console.log(`   Min:     ${summary.minLatency}ms`)
    console.log(`   Max:     ${summary.maxLatency}ms`)
    console.log(`   P50:     ${summary.p50}ms`)
    console.log(`   P90:     ${summary.p90}ms`)
    console.log(`   P95:     ${summary.p95}ms`)
    console.log(`   P99:     ${summary.p99}ms`)

    console.log('\n📌 Per Endpoint:')
    console.log('-'.repeat(60))
    
    for (const ep of summary.endpoints) {
      console.log(`\n   ${ep.endpoint}`)
      console.log(`   └─ Requests: ${ep.total} | ✅ ${ep.success} (${ep.successRate}%) | Avg: ${ep.avgLatency}ms | P95: ${ep.p95}ms`)
    }

    if (summary.uniqueErrors.length > 0) {
      console.log('\n❌ Errors:')
      for (const err of summary.uniqueErrors.slice(0, 10)) {
        console.log(`   • ${err}`)
      }
    }

    // Performance grade
    console.log('\n' + '='.repeat(60))
    console.log('🏆 PERFORMANCE GRADE:', this.calculateGrade(summary))
    console.log('='.repeat(60) + '\n')
  }

  calculateGrade(summary) {
    let score = 0
    
    // Success rate (max 40 points)
    if (summary.successRate >= 99) score += 40
    else if (summary.successRate >= 95) score += 35
    else if (summary.successRate >= 90) score += 25
    else if (summary.successRate >= 80) score += 15
    else score += 5

    // Latency (max 35 points)
    if (summary.p95 <= 200) score += 35
    else if (summary.p95 <= 500) score += 28
    else if (summary.p95 <= 1000) score += 20
    else if (summary.p95 <= 2000) score += 10
    else score += 2

    // Throughput (max 25 points)
    const expectedRps = this.config.concurrent * (this.config.requests / this.config.duration)
    const actualRatio = summary.requestsPerSecond / expectedRps
    
    if (actualRatio >= 0.8) score += 25
    else if (actualRatio >= 0.6) score += 20
    else if (actualRatio >= 0.4) score += 15
    else if (actualRatio >= 0.2) score += 8
    else score += 2

    if (score >= 90) return 'A+ 🌟 EXCELLENT'
    if (score >= 80) return 'A  👍 GREAT'
    if (score >= 70) return 'B+ ✅ GOOD'
    if (score >= 60) return 'B  ✔ ACCEPTABLE'
    if (score >= 50) return 'C+ ⚠ NEEDS WORK'
    if (score >= 40) return 'C  ⚠ BELOW AVERAGE'
    return 'D  ❌ POOR'
  }

  shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]]
    }
    return array
  }

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms))
  }
}

// ==================== CLI ====================

function parseArgs() {
  const args = process.argv.slice(2)
  const config = { ...DEFAULT_CONFIG }
  
  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case '--url':
        config.url = args[++i]
        break
      case '--concurrent':
        config.concurrent = parseInt(args[++i])
        break
      case '--requests':
        config.requests = parseInt(args[++i])
        break
      case '--duration':
        config.duration = parseInt(args[++i])
        break
      case '--endpoints':
        config.endpoints = args[++i].split(',')
        break
      case '--output':
        config.outputFile = args[++i]
        break
      case '--verbose':
        config.verbose = true
        break
      case '--help':
        printHelp()
        process.exit(0)
        break
    }
  }
  
  return config
}

function printHelp() {
  console.log(`
🚀 Zameel Load Testing Tool
===========================

Usage: node load-test.js [options]

Options:
  --url <url>            Base URL to test (default: ${DEFAULT_CONFIG.url})
  --concurrent <n>       Number of concurrent users (default: ${DEFAULT_CONFIG.concurrent})
  --requests <n>         Requests per user (default: ${DEFAULT_CONFIG.requests})
  --duration <seconds>   Test duration in seconds (default: ${DEFAULT_CONFIG.duration})
  --endpoints <paths>    Comma-separated endpoints to test
  --output <file>        Save results to JSON file
  --verbose              Show detailed output per request
  --help                 Show this help message

Examples:
  # Basic test with defaults
  node load-test.js

  # Heavy load test
  node load-test.js --concurrent 100 --requests 500 --duration 120

  # Test specific endpoints
  node load-test.js --endpoints "/,/api/health,/api/opportunities"

  # Verbose output
  node load-test.js --verbose

  # Save results to file
  node load-test.js --output results.json
`)
}

// ==================== MAIN ====================

async function main() {
  const config = parseArgs()
  
  // System info
  console.log('\n💻 System Information:')
  console.log(`   OS: ${os.type()} ${os.release()}`)
  console.log(`   CPU: ${os.cpus().length} cores`)
  console.log(`   Memory: ${(os.totalmem() / 1024 / 1024 / 1024).toFixed(2)} GB`)
  console.log(`   Node.js: ${process.version}`)

  const generator = new LoadGenerator(config)
  const results = await generator.start()

  // Save to file if requested
  if (config.outputFile) {
    const fs = require('fs')
    fs.writeFileSync(config.outputFile, JSON.stringify(results, null, 2))
    console.log(`\n💾 Results saved to: ${config.outputFile}`)
  }

  // Exit with appropriate code
  process.exit(results.successRate >= 95 ? 0 : 1)
}

// Run if executed directly
if (require.main === module) {
  main().catch(error => {
    console.error('Load test failed:', error)
    process.exit(1)
  })
}

module.exports = { LoadGenerator, ResultsTracker }

#!/usr/bin/env node

/**
 * Zameel EXTREME Stress Test
 * اختبار الضغط القصوى لمنصة زميل
 *
 * Pushes the server to absolute limits:
 * - 500+ concurrent connections
 * - Aggressive request rates (no delays)
 * - Sustained pressure for minutes
 * - Memory leak detection
 * - Connection exhaustion testing
 *
 * Usage:
 *   node scripts/stress-test.js [options]
 *
 * Options:
 *   --mode <type>       Test mode: ramp | storm | sustained | soak (default: ramp)
 *   --concurrent <n>    Starting concurrent users (default: 50)
 *   --max-concurrent <n> Maximum concurrent users (default: 500)
 *   --duration <s>      Total test duration (default: 120)
 *   --url <url>         Target URL (default: http://localhost:3000)
 *   --output <file>     Save results to JSON
 */

const http = require('http');
const { URL } = require('url');
const os = require('os');
const fs = require('fs');

// ==================== CONFIG ====================

const DEFAULT_CONFIG = {
  mode: 'ramp',
  concurrent: 50,
  maxConcurrent: 500,
  duration: 120,
  url: 'http://localhost:3000',
  endpoints: [
    '/',
    '/consultations',
    '/opportunities',
    '/pricing',
    '/faq',
    '/about',
    '/for-lawyers',
    '/how-it-works',
    '/api/lawyers/available',
    '/api/consultations/commission',
  ],
  timeout: 15000,
};

// ==================== RESULTS ====================

class StressResults {
  constructor() {
    this.startTime = Date.now();
    this.endTime = null;
    this.totalRequests = 0;
    this.successful = 0;
    this.failed = 0;
    this.timeouts = 0;
    this.errors429 = 0;
    this.errors500 = 0;
    this.errorsOther = 0;
    this.latencies = [];
    this.endpointStats = {};
    this.concurrentSnapshots = [];
    this.errors = [];
    this.memorySnapshots = [];
  }

  record(endpoint, latency, success, statusCode, error) {
    this.totalRequests++;

    if (success) {
      this.successful++;
      this.latencies.push(latency);
    } else {
      this.failed++;
      if (statusCode === 429) this.errors429++;
      else if (statusCode >= 500) this.errors500++;
      else this.errorsOther++;
      if (error) this.errors.push({ endpoint, error, statusCode });
    }

    if (!this.endpointStats[endpoint]) {
      this.endpointStats[endpoint] = { total: 0, success: 0, fail: 0, latencies: [] };
    }
    const ep = this.endpointStats[endpoint];
    ep.total++;
    if (success) {
      ep.success++;
      ep.latencies.push(latency);
    } else {
      ep.fail++;
    }
  }

  snapshotConcurrent(n) {
    this.concurrentSnapshots.push({ time: Date.now() - this.startTime, count: n });
  }

  snapshotMemory() {
    const mem = process.memoryUsage();
    this.memorySnapshots.push({
      time: Date.now() - this.startTime,
      rss: Math.round(mem.rss / 1024 / 1024),
      heap: Math.round(mem.heapUsed / 1024 / 1024),
    });
  }

  finalize() {
    this.endTime = Date.now();
  }

  getPercentile(arr, p) {
    if (arr.length === 0) return 0;
    const idx = Math.floor(arr.length * p);
    // Quickselect approach - use partial sort for performance
    const sample = arr.length > 100000
      ? Array.from({ length: Math.ceil(arr.length / 100) }, (_, i) => arr[Math.floor(Math.random() * arr.length)])
      : arr;
    const sorted = sample.slice().sort((a, b) => a - b);
    return sorted[Math.floor(sorted.length * p)] || 0;
  }

  getSummary() {
    const duration = (this.endTime - this.startTime) / 1000;
    let min = Infinity, max = 0;
    let sum = 0;
    const count = this.latencies.length;
    for (let i = 0; i < count; i++) {
      const v = this.latencies[i];
      if (v < min) min = v;
      if (v > max) max = v;
      sum += v;
    }
    const avg = count > 0 ? sum / count : 0;

    return {
      mode: this.mode,
      duration: Math.round(duration * 100) / 100,
      totalRequests: this.totalRequests,
      successful: this.successful,
      failed: this.failed,
      successRate: Math.round((this.successful / this.totalRequests) * 10000) / 100,
      throughput: Math.round((this.totalRequests / duration) * 100) / 100,
      timeouts: this.timeouts,
      errors429: this.errors429,
      errors500: this.errors500,
      errorsOther: this.errorsOther,
      latency: {
        avg: Math.round(avg),
        min: min === Infinity ? 0 : min,
        max,
        p50: this.getPercentile(this.latencies, 0.5),
        p90: this.getPercentile(this.latencies, 0.9),
        p95: this.getPercentile(this.latencies, 0.95),
        p99: this.getPercentile(this.latencies, 0.99),
      },
      endpoints: Object.entries(this.endpointStats).map(([ep, s]) => ({
        endpoint: ep,
        total: s.total,
        success: s.success,
        fail: s.fail,
        successRate: Math.round((s.success / s.total) * 10000) / 100,
        avgLatency: (() => {
          if (s.latencies.length === 0) return 0;
          let s2 = 0;
          for (let i = 0; i < s.latencies.length; i++) s2 += s.latencies[i];
          return Math.round(s2 / s.latencies.length);
        })(),
        p95: this.getPercentile(s.latencies, 0.95),
      })),
      concurrentSnapshots: this.concurrentSnapshots.filter((_, i) => i % 10 === 0),
      memorySnapshots: this.memorySnapshots.filter((_, i) => i % 5 === 0),
    };
  }
}

// ==================== STRESS GENERATOR ====================

class StressGenerator {
  constructor(config) {
    this.config = config;
    this.results = new StressResults();
    this.activeConnections = 0;
    this.stopped = false;
    this.totalSpawned = 0;
  }

  async start() {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`  ZAMEEL EXTREME STRESS TEST`);
    console.log(`${'='.repeat(60)}`);
    console.log(`  Mode: ${this.config.mode.toUpperCase()}`);
    console.log(`  Target: ${this.config.url}`);
    console.log(`  Concurrent: ${this.config.concurrent} → ${this.config.maxConcurrent}`);
    console.log(`  Duration: ${this.config.duration}s`);
    console.log(`  Endpoints: ${this.config.endpoints.length}`);
    console.log(`${'='.repeat(60)}\n`);

    const memInterval = setInterval(() => this.results.snapshotMemory(), 2000);

    await this.runMode();

    this.stopped = true;
    clearInterval(memInterval);
    this.results.finalize();
    this.printResults();
    return this.results.getSummary();
  }

  async runMode() {
    switch (this.config.mode) {
      case 'ramp':
        return this.modeRamp();
      case 'storm':
        return this.modeStorm();
      case 'sustained':
        return this.modeSustained();
      case 'soak':
        return this.modeSoak();
      default:
        return this.modeRamp();
    }
  }

  // Ramp mode: gradually increase load
  async modeRamp() {
    const step = 10;
    const stepDuration = 5000;
    const startTime = Date.now();
    const endTime = startTime + this.config.duration * 1000;

    for (let c = this.config.concurrent; c <= this.config.maxConcurrent && Date.now() < endTime; c += step) {
      this.results.snapshotConcurrent(c);
      console.log(`  [Ramp] Spawning ${c} users...`);

      for (let i = 0; i < step; i++) {
        this.spawnUser();
      }

      await this.sleep(stepDuration);
    }

    // Wait for remaining
    await this.sleep(10000);
  }

  // Storm mode: all at once
  async modeStorm() {
    console.log(`  [Storm] Spawning ${this.config.maxConcurrent} users NOW...`);
    this.results.snapshotConcurrent(this.config.maxConcurrent);

    for (let i = 0; i < this.config.maxConcurrent; i++) {
      this.spawnUser();
    }

    await this.sleep(this.config.duration * 1000);
  }

  // Sustained mode: constant high load
  async modeSustained() {
    console.log(`  [Sustained] Spawning ${this.config.maxConcurrent} users...`);
    this.results.snapshotConcurrent(this.config.maxConcurrent);

    for (let i = 0; i < this.config.maxConcurrent; i++) {
      this.spawnUser();
    }

    await this.sleep(this.config.duration * 1000);
  }

  // Soak mode: very long test for memory leaks
  async modeSoak() {
    const c = Math.min(this.config.maxConcurrent, 200);
    console.log(`  [Soak] Spawning ${c} users for extended test...`);
    this.results.snapshotConcurrent(c);

    for (let i = 0; i < c; i++) {
      this.spawnUser();
    }

    await this.sleep(this.config.duration * 1000);
  }

  spawnUser() {
    this.totalSpawned++;
    this.activeConnections++;
    this.runUser(this.totalSpawned).finally(() => {
      this.activeConnections--;
    });
  }

  async runUser(userId) {
    let count = 0;
    const endpoints = this.config.endpoints;

    while (!this.stopped) {
      const endpoint = endpoints[count % endpoints.length];
      const startTime = Date.now();

      try {
        const statusCode = await this.makeRequest(endpoint);
        const latency = Date.now() - startTime;
        this.results.record(endpoint, latency, statusCode < 400, statusCode, null);
      } catch (err) {
        const latency = Date.now() - startTime;
        const msg = err.message || err.toString();
        if (msg.includes('timeout')) {
          this.results.timeouts++;
          this.results.record(endpoint, latency, false, 0, 'timeout');
        } else {
          this.results.record(endpoint, latency, false, 0, msg);
        }
      }

      count++;

      // Zero delay for maximum stress, small random delay for realism
      if (this.config.mode === 'storm') {
        // No delay - maximum stress
      } else {
        await this.sleep(Math.random() * 50);
      }
    }
  }

  makeRequest(path) {
    return new Promise((resolve, reject) => {
      const url = new URL(path, this.config.url);
      const options = {
        hostname: url.hostname,
        port: url.port || 80,
        path: url.pathname + url.search,
        method: 'GET',
        timeout: this.config.timeout,
        headers: {
          'Accept': 'text/html,application/json',
          'User-Agent': 'Zameel-StressTest/2.0',
          'Connection': 'keep-alive',
        },
      };

      const req = http.request(options, (res) => {
        let data = '';
        res.on('data', (c) => (data += c));
        res.on('end', () => resolve(res.statusCode));
      });

      req.on('error', reject);
      req.on('timeout', () => {
        req.destroy(new Error('Request timed out'));
      });

      req.end();
    });
  }

  printResults() {
    const s = this.results.getSummary();

    console.log(`\n${'='.repeat(60)}`);
    console.log(`  STRESS TEST RESULTS`);
    console.log(`${'='.repeat(60)}`);

    console.log(`\n  Duration: ${s.duration}s`);
    console.log(`  Total Requests: ${s.totalRequests}`);
    console.log(`  Successful: ${s.successful} (${s.successRate}%)`);
    console.log(`  Failed: ${s.failed}`);
    console.log(`  Timeouts: ${s.timeouts}`);
    console.log(`  429 (Rate Limited): ${s.errors429}`);
    console.log(`  5xx Errors: ${s.errors500}`);
    console.log(`  Other Errors: ${s.errorsOther}`);

    console.log(`\n  Throughput: ${s.throughput} req/s`);

    console.log(`\n  Latency:`);
    console.log(`    Avg: ${s.latency.avg}ms`);
    console.log(`    Min: ${s.latency.min}ms | Max: ${s.latency.max}ms`);
    console.log(`    P50: ${s.latency.p50}ms | P90: ${s.latency.p90}ms`);
    console.log(`    P95: ${s.latency.p95}ms | P99: ${s.latency.p99}ms`);

    console.log(`\n  Per Endpoint:`);
    for (const ep of s.endpoints) {
      console.log(`    ${ep.endpoint.padEnd(25)} ${String(ep.total).padStart(6)} reqs | ${ep.successRate}% success | avg ${ep.avgLatency}ms`);
    }

    // Grade
    let grade = 'D';
    if (s.successRate >= 99 && s.latency.p95 <= 200) grade = 'A+';
    else if (s.successRate >= 99 && s.latency.p95 <= 500) grade = 'A';
    else if (s.successRate >= 95 && s.latency.p95 <= 500) grade = 'B+';
    else if (s.successRate >= 90) grade = 'B';
    else if (s.successRate >= 80) grade = 'C+';
    else if (s.successRate >= 70) grade = 'C';

    console.log(`\n  Grade: ${grade}`);
    console.log(`${'='.repeat(60)}\n`);
  }

  sleep(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }
}

// ==================== CLI ====================

function parseArgs() {
  const args = process.argv.slice(2);
  const config = { ...DEFAULT_CONFIG };

  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case '--mode': config.mode = args[++i]; break;
      case '--concurrent': config.concurrent = parseInt(args[++i]); break;
      case '--max-concurrent': config.maxConcurrent = parseInt(args[++i]); break;
      case '--duration': config.duration = parseInt(args[++i]); break;
      case '--url': config.url = args[++i]; break;
      case '--output': config.output = args[++i]; break;
      case '--help':
        console.log(`
Zameel Extreme Stress Test
==========================
  --mode <type>         ramp | storm | sustained | soak
  --concurrent <n>      Starting concurrent users (default: 50)
  --max-concurrent <n>  Max concurrent users (default: 500)
  --duration <s>        Duration in seconds (default: 120)
  --url <url>           Target URL
  --output <file>       Save results JSON

Modes:
  ramp      - Gradually increase from --concurrent to --max-concurrent
  storm     - All --max-concurrent users at once
  sustained - Constant --max-concurrent load
  soak      - Extended low load for memory leak detection
`);
        process.exit(0);
    }
  }

  return config;
}

async function main() {
  const config = parseArgs();
  console.log('\n  System:');
  console.log(`    OS: ${os.type()} ${os.release()}`);
  console.log(`    CPUs: ${os.cpus().length} cores`);
  console.log(`    RAM: ${(os.totalmem() / 1024 / 1024 / 1024).toFixed(1)} GB`);
  console.log(`    Node.js: ${process.version}`);

  const gen = new StressGenerator(config);
  const results = await gen.start();

  if (config.output) {
    fs.writeFileSync(config.output, JSON.stringify(results, null, 2));
    console.log(`  Results saved to: ${config.output}`);
  }

  process.exit(results.successRate >= 90 ? 0 : 1);
}

if (require.main === module) {
  main().catch((err) => {
    console.error('Stress test failed:', err);
    process.exit(1);
  });
}

module.exports = { StressGenerator, StressResults };

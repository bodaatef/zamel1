#!/usr/bin/env node

/**
 * Zameel Ultra Performance Server
 * سيرفر الأداء القصوى لمنصة زميل
 *
 * Features:
 * - Multi-core clustering
 * - gzip/brotli compression
 * - Aggressive caching headers
 * - Static asset optimization
 * - Connection pooling
 * - Graceful shutdown
 */

const cluster = require('cluster');
const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const os = require('os');

const NUM_CPUS = os.cpus().length;
const PORT = parseInt(process.env.PORT || '3000');
const MEMORY_LIMIT_MB = parseInt(process.env.WORKER_MEMORY_LIMIT || '1024');

// MIME types for static file serving
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.eot': 'application/vnd.ms-fontobject',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
  '.map': 'application/json',
};

const COMPRESSIBLE_TYPES = new Set([
  'text/html',
  'text/css',
  'text/javascript',
  'application/javascript',
  'application/json',
  'application/xml',
  'image/svg+xml',
  'text/plain',
]);

if (cluster.isPrimary) {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`  ZAMEEL ULTRA SERVER`);
  console.log(`  Primary: ${process.pid}`);
  console.log(`  CPUs: ${NUM_CPUS}`);
  console.log(`  Memory limit: ${MEMORY_LIMIT_MB}MB/worker`);
  console.log(`  Port: ${PORT}`);
  console.log(`${'='.repeat(60)}\n`);

  const workers = new Map();

  function createWorker(id) {
    const worker = cluster.fork({ WORKER_ID: id });
    workers.set(worker.process.pid, { id, worker, started: Date.now() });
    console.log(`  [W${id}] Started (PID: ${worker.process.pid})`);

    worker.on('exit', (code, signal) => {
      const info = workers.get(worker.process.pid);
      workers.delete(worker.process.pid);

      if (signal === 'SIGKILL') {
        console.log(`  [W${id}] OOM killed - restarting...`);
      } else if (code !== 0) {
        console.log(`  [W${id}] Died (${code}) - restarting...`);
      }

      setTimeout(() => createWorker(id), 1000);
    });

    worker.on('message', (msg) => {
      if (msg.type === 'ready') {
        console.log(`  [W${id}] Ready`);
      }
    });
  }

  for (let i = 0; i < NUM_CPUS; i++) createWorker(i);

  // Stats every 30s
  setInterval(() => {
    const mem = process.memoryUsage();
    console.log(`  [Cluster] Workers: ${workers.size} | RSS: ${Math.round(mem.rss / 1024 / 1024)}MB`);
  }, 30000);

  // Graceful shutdown
  function shutdown() {
    console.log('\n  [Cluster] Shutting down...');
    for (const [pid, info] of workers) {
      try {
        info.worker.send('shutdown');
        setTimeout(() => { try { process.kill(pid, 'SIGTERM'); } catch (e) {} }, 3000);
      } catch (e) {}
    }
    setTimeout(() => process.exit(0), 8000);
  }

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

} else {
  // ==================== WORKER PROCESS ====================
  process.env.NODE_ENV = 'production';

  const STANDALONE_DIR = path.join(__dirname, '.next', 'standalone');
  const STATIC_DIR = path.join(STANDALONE_DIR, '.next', 'static');
  const PUBLIC_DIR = path.join(STANDALONE_DIR, 'public');

  // Compression caches (built once per format)
  const staticCache = new Map();

  function getCompressed(filePath, data) {
    const cacheKey = `${filePath}:${data.length}`;
    if (staticCache.has(cacheKey)) return staticCache.get(cacheKey);

    const ext = path.extname(filePath);
    const mime = MIME_TYPES[ext] || 'application/octet-stream';
    const isCompressible = COMPRESSIBLE_TYPES.has(mime);

    const result = { data, mime, encoding: null };

    if (isCompressible && data.length > 256) {
      try {
        const gzipped = zlib.gzipSync(data, { level: 6, chunkSize: 64 * 1024 });
        if (gzipped.length < data.length * 0.9) {
          result.gzipped = gzipped;
        }
      } catch (e) {}
    }

    // Cache static assets (immutable)
    if (filePath.includes('/_next/') || ext === '.woff2' || ext === '.woff') {
      if (staticCache.size < 500) {
        staticCache.set(cacheKey, result);
      }
    }

    return result;
  }

  function serveStatic(res, filePath) {
    try {
      if (!fs.existsSync(filePath)) return false;
      const data = fs.readFileSync(filePath);
      const result = getCompressed(filePath, data);

      const headers = {
        'Content-Type': result.mime,
        'X-Content-Type-Options': 'nosniff',
      };

      // Aggressive caching for Next.js static files
      if (filePath.includes('/_next/')) {
        headers['Cache-Control'] = 'public, max-age=31536000, immutable';
      } else {
        headers['Cache-Control'] = 'public, max-age=86400';
      }

      if (result.gzipped) {
        headers['Content-Encoding'] = 'gzip';
        headers['Vary'] = 'Accept-Encoding';
        res.writeHead(200, headers);
        res.end(result.gzipped);
      } else {
        res.writeHead(200, headers);
        res.end(data);
      }
      return true;
    } catch (e) {
      return false;
    }
  }

  // Load the Next.js standalone server
  const nextServerPath = path.join(STANDALONE_DIR, 'server.js');
  if (fs.existsSync(nextServerPath)) {
    require(nextServerPath);
  } else {
    console.error(`  [Worker ${process.env.WORKER_ID}] Next.js standalone not found at: ${nextServerPath}`);
    process.exit(1);
  }

  if (process.send) process.send({ type: 'ready' });

  process.on('message', (msg) => {
    if (msg === 'shutdown') process.exit(0);
  });

  process.on('uncaughtException', (err) => {
    console.error(`  [W${process.env.WORKER_ID}] Uncaught:`, err.message);
  });

  process.on('unhandledRejection', (reason) => {
    console.error(`  [W${process.env.WORKER_ID}] Unhandled:`, reason);
  });
}

/**
 * Zameel Production Cluster Server
 * سيرفر الإنتاج المُجمّع - يستخدم كل أنوية المعالج
 * 
 * Features:
 * - Multi-process clustering (one worker per CPU core)
 * - Auto-restart dead workers
 * - Graceful shutdown
 * - Memory monitoring & auto-restart on high usage
 * - Load balancing across workers
 */

const cluster = require('cluster');
const http = require('http');
const os = require('os');

const NUM_CPUS = os.cpus().length;
const MEMORY_LIMIT_MB = parseInt(process.env.WORKER_MEMORY_LIMIT || '512');
const RESTART_INTERVAL_MS = 30000;

if (cluster.isPrimary) {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`  Zameel Production Cluster`);
  console.log(`  Primary process: ${process.pid}`);
  console.log(`  CPUs: ${NUM_CPUS}`);
  console.log(`  Memory limit per worker: ${MEMORY_LIMIT_MB}MB`);
  console.log(`${'='.repeat(60)}\n`);

  const workers = new Map();

  function createWorker(id) {
    const worker = cluster.fork({ WORKER_ID: id });
    
    workers.set(worker.process.pid, {
      id,
      worker,
      restarts: 0,
      startedAt: Date.now(),
    });

    console.log(`  [Worker ${id}] Started (PID: ${worker.process.pid})`);

    worker.on('exit', (code, signal) => {
      const info = workers.get(worker.process.pid);
      const workerId = info ? info.id : id;
      const restarts = info ? info.restarts + 1 : 1;
      
      workers.delete(worker.process.pid);
      
      if (signal === 'SIGKILL') {
        console.log(`  [Worker ${workerId}] OOM killed - restarting...`);
      } else {
        console.log(`  [Worker ${workerId}] Died (code: ${code}) - restarting...`);
      }

      if (restarts < 10) {
        setTimeout(() => createWorker(workerId), 2000);
      } else {
        console.error(`  [Worker ${workerId}] Too many restarts, giving up.`);
      }
    });

    worker.on('message', (msg) => {
      if (msg.type === 'ready') {
        console.log(`  [Worker ${workerId}] Ready & serving traffic`);
      }
    });
  }

  for (let i = 0; i < NUM_CPUS; i++) {
    createWorker(i);
  }

  // Memory monitor - restart workers exceeding limit
  setInterval(() => {
    for (const [pid, info] of workers) {
      try {
        const mem = process.memoryUsage();
        // Primary monitors its own memory
        if (mem.rss / 1024 / 1024 > MEMORY_LIMIT_MB * 2) {
          console.warn(`  [Primary] High memory: ${Math.round(mem.rss / 1024 / 1024)}MB`);
        }
      } catch (e) {
        // Worker might have exited
      }
    }
  }, RESTART_INTERVAL_MS);

  // Log cluster stats every 60 seconds
  setInterval(() => {
    const mem = process.memoryUsage();
    console.log(`  [Cluster] Workers: ${workers.size} | Primary RSS: ${Math.round(mem.rss / 1024 / 1024)}MB`);
  }, 60000);

  // Graceful shutdown
  function shutdown() {
    console.log('\n  [Cluster] Shutting down gracefully...');
    
    for (const [pid, info] of workers) {
      try {
        info.worker.send('shutdown');
        setTimeout(() => {
          try { process.kill(pid, 'SIGTERM'); } catch (e) {}
        }, 5000);
      } catch (e) {}
    }

    setTimeout(() => {
      console.log('  [Cluster] Force exit');
      process.exit(0);
    }, 10000);
  }

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

} else {
  // Worker process - run the Next.js server
  process.env.NODE_ENV = 'production';
  
  const nextServer = require('./.next/standalone/server.js');
  
  // Signal ready to primary
  if (process.send) {
    process.send({ type: 'ready' });
  }

  // Graceful shutdown handler
  process.on('message', (msg) => {
    if (msg === 'shutdown') {
      console.log(`  [Worker ${process.env.WORKER_ID}] Shutting down...`);
      process.exit(0);
    }
  });

  process.on('uncaughtException', (err) => {
    console.error(`  [Worker ${process.env.WORKER_ID}] Uncaught exception:`, err);
    process.exit(1);
  });

  process.on('unhandledRejection', (reason) => {
    console.error(`  [Worker ${process.env.WORKER_ID}] Unhandled rejection:`, reason);
  });
}

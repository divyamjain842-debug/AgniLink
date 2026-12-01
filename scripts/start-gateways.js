const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const envPath = path.join(rootDir, '.env');

let projectKey = process.env.GC_PROJECT_KEY || '';
if (!projectKey && fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf-8').split(/\r?\n/);
  for (const line of lines) {
    if (line.startsWith('GC_PROJECT_KEY=')) {
      projectKey = line.slice('GC_PROJECT_KEY='.length).trim();
      break;
    }
  }
}

const isWin = process.platform === 'win32';
const localGg = path.join(rootDir, 'tools', 'gg', 'bin', isWin ? 'gg.exe' : 'gg');
const ggBin = fs.existsSync(localGg) ? localGg : 'gg';

const services = [
  { name: 'produce-service', dir: path.join(rootDir, 'services', 'produce-service'), port: 8080, httpPort: 8081 },
  { name: 'buyer-service', dir: path.join(rootDir, 'services', 'buyer-service'), port: 8082, httpPort: 8083 },
  { name: 'order-service', dir: path.join(rootDir, 'services', 'order-service'), port: 8084, httpPort: 8085 },
  { name: 'price-insights-service', dir: path.join(rootDir, 'services', 'price-insights-service'), port: 8086, httpPort: 8087 }
];

const children = [];

function startService(svc) {
  const args = [
    '--runtime', 'nodejs',
    '--modules', svc.dir,
    '--port', String(svc.port),
    '--httpPort', String(svc.httpPort),
    '--corsAllowedOrigins', 'http://localhost:3000',
    '--verbosity', 'info'
  ];
  if (projectKey) {
    args.push('--projectKey', projectKey);
  }

  const child = spawn(ggBin, args, {
    cwd: rootDir,
    env: {
      ...process.env,
      GRAFT_PRODUCE_WS: process.env.GRAFT_PRODUCE_WS || 'ws://localhost:8080/ws',
      GRAFT_BUYER_WS: process.env.GRAFT_BUYER_WS || 'ws://localhost:8082/ws',
      GRAFT_ORDER_WS: process.env.GRAFT_ORDER_WS || 'ws://localhost:8084/ws',
      GRAFT_INSIGHTS_WS: process.env.GRAFT_INSIGHTS_WS || 'ws://localhost:8086/ws'
    },
    stdio: ['ignore', 'pipe', 'pipe']
  });

  child.stdout.on('data', (chunk) => {
    const lines = chunk.toString().trim().split(/\r?\n/);
    for (const l of lines) {
      if (l.trim()) console.log(`[${svc.name}:${svc.port}] ${l}`);
    }
  });

  child.stderr.on('data', (chunk) => {
    const lines = chunk.toString().trim().split(/\r?\n/);
    for (const l of lines) {
      if (l.trim()) console.error(`[${svc.name}:${svc.port}:ERR] ${l}`);
    }
  });

  child.on('exit', (code) => {
    console.log(`[${svc.name}:${svc.port}] exited with code ${code}`);
  });

  children.push(child);
}

console.log('[AgriLink] Starting 4 independent Graftcode Gateway microservices...');
// Stagger starts slightly so shared .graftcode extraction doesn't race
services.forEach((svc, idx) => {
  setTimeout(() => startService(svc), idx * 1200);
});

function shutdown() {
  console.log('\n[AgriLink] Shutting down Graftcode Gateways...');
  for (const c of children) {
    try { c.kill(); } catch {}
  }
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

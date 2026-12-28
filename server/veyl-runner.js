import { execFile } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

const TIMEOUT_MS = 6000;
const MAX_BUFFER = 128 * 1024;
const MAX_BODY_BYTES = 64 * 1024;
const RATE_WINDOW_MS = 60 * 1000;
const RATE_LIMIT = 30;
const rateBuckets = new Map();

async function resolveBinary(name) {
  const ext = process.platform === 'win32' ? '.exe' : '';
  const candidates = [];
  if (process.env.VEYL_BIN_DIR) {
    candidates.push(path.join(process.env.VEYL_BIN_DIR, `${name}${ext}`));
  }
  candidates.push(path.join(os.homedir(), '.veyll', 'bin', `${name}${ext}`));
  for (const candidate of candidates) {
    try {
      await fs.access(candidate);
      return candidate;
    } catch {}
  }
  return `${name}${ext}`;
}

function runProcess(bin, args, cwd) {
  return new Promise((resolve) => {
    const start = performance.now();
    execFile(bin, args, { cwd, timeout: TIMEOUT_MS, maxBuffer: MAX_BUFFER }, (err, stdout, stderr) => {
      const durationMs = Math.round(performance.now() - start);
      const exitCode = err ? (typeof err.code === 'number' ? err.code : 1) : 0;
      resolve({
        ok: exitCode === 0,
        exitCode,
        stdout: stdout || '',
        stderr: stderr || (err && !stdout && !stderr ? err.message : ''),
        durationMs,
      });
    });
  });
}

function parseCommand(rawCommand) {
  const parts = String(rawCommand || 'veyl check')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const tool = parts[0];
  const sub = parts[1];

  if (tool === 'veyl') {
    if (['check', 'run', 'trace', 'test'].includes(sub)) {
      return { binName: 'veyl', args: [sub], needsFile: true, normalized: `veyl ${sub}` };
    }
    if (sub === 'fmt') {
      return { binName: 'veyl', args: ['fmt', '--check'], needsFile: true, normalized: 'veyl fmt --check' };
    }
    if (sub === 'doctor') {
      return { binName: 'veyl', args: ['doctor'], needsFile: false, normalized: 'veyl doctor' };
    }
    if (sub === 'explain' && /^E\d{3,4}$/i.test(parts[2] || '')) {
      const code = parts[2].toUpperCase();
      return { binName: 'veyl', args: ['explain', code], needsFile: false, normalized: `veyl explain ${code}` };
    }
  }

  if (tool === 'veylc' && ['check', 'solve', 'emit-ir', 'emit-mir', 'emit-smt2', 'test'].includes(sub)) {
    return { binName: 'veylc', args: [sub], needsFile: true, normalized: `veylc ${sub}` };
  }

  return null;
}

export async function executeVeylCommand({ code = '', command = 'veyl check' }) {
  const parsed = parseCommand(command);
  if (!parsed) {
    return {
      ok: false,
      exitCode: 2,
      command: String(command),
      stdout: '',
      stderr: `Unsupported command "${command}". Allowed: veyl check|run|trace|test|fmt|doctor|explain E001, veylc check|solve|emit-ir|emit-mir|emit-smt2|test`,
      durationMs: 0,
    };
  }

  const bin = await resolveBinary(parsed.binName);
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), `veyll-sandbox-${randomUUID().slice(0, 8)}-`));
  const filePath = path.join(tempDir, 'playground.vyl');

  try {
    if (parsed.needsFile) {
      await fs.writeFile(filePath, String(code), 'utf8');
    }
    const args = parsed.needsFile ? [...parsed.args, filePath] : parsed.args;
    const res = await runProcess(bin, args, tempDir);

    const sanitize = (text) => text.split(filePath).join('playground.vyl').split(tempDir).join('.');
    return {
      ok: res.ok,
      exitCode: res.exitCode,
      command: parsed.normalized,
      stdout: sanitize(res.stdout),
      stderr: sanitize(res.stderr),
      durationMs: res.durationMs,
    };
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true }).catch(() => {});
  }
}

export async function getVeylHealth() {
  const bin = await resolveBinary('veyl');
  const res = await runProcess(bin, ['--version'], os.tmpdir());
  return {
    connected: res.ok,
    version: (res.stdout || res.stderr).trim(),
    binary: bin,
  };
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > MAX_BODY_BYTES) reject(new Error('Payload too large'));
    });
    req.on('end', () => {
      try { resolve(raw ? JSON.parse(raw) : {}); } catch (e) { reject(e); }
    });
    req.on('error', reject);
  });
}

function isRateLimited(req) {
  const forwarded = req.headers['x-forwarded-for'];
  const ip = typeof forwarded === 'string' && forwarded.trim()
    ? forwarded.split(',')[0].trim()
    : req.socket?.remoteAddress || 'unknown';
  const now = Date.now();
  const entry = rateBuckets.get(ip);
  if (!entry || now >= entry.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    if (rateBuckets.size > 5000) {
      for (const [k, v] of rateBuckets) {
        if (now >= v.resetAt) rateBuckets.delete(k);
      }
    }
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_LIMIT;
}

export function createVeylMiddleware() {
  return async (req, res, next) => {
    if (!req.url?.startsWith('/api/veyl/')) return next();

    res.setHeader('Content-Type', 'application/json; charset=utf-8');

    if (req.method === 'GET' && req.url === '/api/veyl/health') {
      const health = await getVeylHealth();
      res.statusCode = health.connected ? 200 : 503;
      res.end(JSON.stringify(health));
      return;
    }

    if (req.method === 'POST' && req.url === '/api/veyl/exec') {
      if (isRateLimited(req)) {
        res.statusCode = 429;
        res.end(JSON.stringify({ ok: false, exitCode: 429, stdout: '', stderr: 'Rate limit exceeded. Try again in a minute.', durationMs: 0 }));
        return;
      }
      try {
        const body = await readJsonBody(req);
        const result = await executeVeylCommand(body);
        res.statusCode = 200;
        res.end(JSON.stringify(result));
      } catch (err) {
        res.statusCode = 400;
        res.end(JSON.stringify({ ok: false, exitCode: 1, stdout: '', stderr: err.message, durationMs: 0 }));
      }
      return;
    }

    res.statusCode = 404;
    res.end(JSON.stringify({ error: 'Not found' }));
  };
}

function applyCors(req, res) {
  const rawAllowed = (process.env.ALLOWED_ORIGINS || '*').trim();
  const origin = req.headers.origin;
  if (rawAllowed === '*') {
    res.setHeader('Access-Control-Allow-Origin', '*');
  } else {
    const allowedList = rawAllowed.split(',').map((s) => s.trim()).filter(Boolean);
    if (origin && allowedList.includes(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
    }
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'))) {
  const port = Number(process.env.PORT || 4174);
  const host = process.env.HOST || (process.env.RENDER ? '0.0.0.0' : '127.0.0.1');
  const middleware = createVeylMiddleware();
  const server = http.createServer((req, res) => {
    applyCors(req, res);
    if (req.method === 'OPTIONS') { res.statusCode = 204; res.end(); return; }
    if (req.method === 'GET' && (req.url === '/' || req.url === '/healthz')) {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.statusCode = 200;
      res.end(JSON.stringify({ ok: true, service: 'veyll-runner' }));
      return;
    }
    middleware(req, res, () => {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.statusCode = 404;
      res.end(JSON.stringify({ error: 'Not found' }));
    });
  });
  server.listen(port, host, () => {
    console.log(`Veyll runner listening at http://${host}:${port}`);
  });
}

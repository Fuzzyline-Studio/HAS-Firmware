/**
 * Live progress UI server — zero-dep HTTP + Server-Sent Events.
 *
 * export.mjs 파이프라인이 `emit(type, payload)` 로 이벤트를 쏘면
 * 브라우저에서 EventSource 로 실시간 구독한다. 자산 썸네일/compare PNG 는
 * /file/<rel> 경로로 whitelist 된 서브트리만 서빙.
 *
 * 공개 API:
 *   const srv = await createUiServer({ repoRoot, port, toolRoot });
 *   srv.emit('file:start', { source_file, index, total });
 *   srv.resetRun();            // watch 모드에서 새 빌드 시작 직전
 *   srv.saveSnapshot(state);   // 최종 요약 상태 (late-joiner 가 idle 중에도 봄)
 *   await srv.close();
 */

import http from 'http';
import { promises as fs, createReadStream } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const RING_CAP = 5000;
const HEARTBEAT_MS = 20_000;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.md': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

/**
 * @param {object} opts
 * @param {string} opts.repoRoot         레포 루트 (화이트리스트 기준)
 * @param {string} opts.toolRoot         nextion-exporter 툴 루트 (clien HTML 경로용)
 * @param {number} [opts.port=5175]
 * @param {string[]} [opts.serveAllow]   `/file/` 로 서빙 허용할 상대 경로 프리픽스 (레포 루트 기준)
 * @returns {Promise<{ url, port, emit, resetRun, saveSnapshot, close }>}
 */
export async function createUiServer(opts) {
  const {
    repoRoot,
    toolRoot,
    port = 5175,
    serveAllow = ['exports', 'assets/fonts/sources'],
  } = opts;

  const clientHtmlPath = path.join(toolRoot, 'scripts', 'lib', 'ui-client.html');
  const clientHtml = await fs.readFile(clientHtmlPath, 'utf8');

  const allowRoots = serveAllow.map(r => path.resolve(repoRoot, r) + path.sep);

  const sessionId = crypto.randomBytes(6).toString('hex');
  const startedAt = Date.now();

  let seq = 0;
  const ring = [];
  let snapshot = null;

  /** @type {Set<import('http').ServerResponse>} */
  const clients = new Set();

  function pushRing(evt) {
    ring.push(evt);
    if (ring.length > RING_CAP) ring.splice(0, ring.length - RING_CAP);
  }

  function broadcast(evt) {
    // `event:` 필드를 일부러 넣지 않는다. EventSource 는 해당 필드가 있으면 그 이름의
    // 커스텀 리스너(addEventListener) 로만 라우팅하고 onmessage 를 호출하지 않기 때문.
    // 이벤트 이름은 JSON payload 의 `event` 키로 실어 보낸다.
    const line = `id: ${evt.seq}\ndata: ${JSON.stringify(evt)}\n\n`;
    for (const c of clients) {
      try {
        c.write(line);
      } catch {
        clients.delete(c);
      }
    }
  }

  function emit(eventName, payload = {}) {
    seq += 1;
    // 이벤트 이름은 payload.type 같은 도메인 필드와 충돌하지 않도록 payload 마지막에
    // seq/ts/event 를 덮어써 확정한다. 클라이언트는 `event` 로 라우팅하고 payload.type
    // 은 타겟 종류 (jpg/gif/button/number/font) 로 자유롭게 쓴다.
    const evt = { ...payload, seq, ts: Date.now(), event: eventName };
    pushRing(evt);
    broadcast(evt);
    return evt;
  }

  function resetRun() {
    ring.length = 0;
    snapshot = null;
  }

  function saveSnapshot(state) {
    snapshot = state;
  }

  async function handleFile(req, res, url) {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405); res.end('method not allowed'); return;
    }
    const rawRel = url.pathname.slice('/file/'.length);
    let decoded;
    try { decoded = decodeURIComponent(rawRel); }
    catch { res.writeHead(400); res.end('bad encoding'); return; }

    const segments = decoded.split(/[/\\]/);
    if (segments.some(s => s === '..' || s === '')) {
      res.writeHead(403); res.end('forbidden'); return;
    }

    const resolved = path.resolve(repoRoot, decoded);
    // 1) resolved path 가 allowRoots 중 하나로 시작해야 함
    if (!allowRoots.some(root => resolved.startsWith(root))) {
      res.writeHead(403); res.end('forbidden'); return;
    }

    let real;
    try { real = await fs.realpath(resolved); }
    catch { res.writeHead(404); res.end('not found'); return; }

    // 2) realpath 도 allowRoots 로 시작해야 함 (symlink 우회 차단)
    if (!allowRoots.some(root => (real + path.sep).startsWith(root))) {
      res.writeHead(403); res.end('forbidden'); return;
    }

    let stat;
    try { stat = await fs.stat(real); }
    catch { res.writeHead(404); res.end('not found'); return; }
    if (!stat.isFile()) { res.writeHead(404); res.end('not a file'); return; }

    const ext = path.extname(real).toLowerCase();
    const ctype = MIME[ext] || 'application/octet-stream';
    res.writeHead(200, {
      'Content-Type': ctype,
      'Content-Length': stat.size,
      'Cache-Control': 'no-store',
    });
    if (req.method === 'HEAD') { res.end(); return; }
    createReadStream(real).pipe(res);
  }

  function handleEvents(req, res) {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no',
    });
    res.write(':ok\n\n');

    // hello (seq=0 은 항상 hello 예약)
    const hello = {
      seq: 0,
      ts: Date.now(),
      event: 'server:hello',
      sessionId,
      startedAt,
      repoRoot,
      serveAllow,
      snapshot,
    };
    res.write(`id: 0\ndata: ${JSON.stringify(hello)}\n\n`);

    // replay: EventSource sends `Last-Event-ID` header on reconnect
    const lastIdRaw = req.headers['last-event-id'];
    const lastId = lastIdRaw ? parseInt(lastIdRaw, 10) : 0;
    for (const evt of ring) {
      if (evt.seq <= lastId) continue;
      res.write(`id: ${evt.seq}\ndata: ${JSON.stringify(evt)}\n\n`);
    }

    clients.add(res);

    const hb = setInterval(() => {
      try { res.write(`:hb ${Date.now()}\n\n`); }
      catch { /* will be removed on write error */ }
    }, HEARTBEAT_MS);

    req.on('close', () => {
      clearInterval(hb);
      clients.delete(res);
    });
  }

  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, `http://${req.headers.host || '127.0.0.1'}`);

      if (url.pathname === '/' || url.pathname === '/index.html') {
        res.writeHead(200, {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store',
        });
        res.end(clientHtml);
        return;
      }

      if (url.pathname === '/healthz') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true, sessionId, seq, clients: clients.size }));
        return;
      }

      if (url.pathname === '/events') {
        handleEvents(req, res);
        return;
      }

      if (url.pathname.startsWith('/file/')) {
        await handleFile(req, res, url);
        return;
      }

      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('not found');
    } catch (e) {
      try {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end(`error: ${e.message}`);
      } catch { /* noop */ }
    }
  });

  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => {
      server.removeListener('error', reject);
      resolve();
    });
  });

  const actualPort = server.address().port;

  function close() {
    return new Promise((resolve) => {
      for (const c of clients) { try { c.end(); } catch {} }
      clients.clear();
      server.close(() => resolve());
    });
  }

  return {
    url: `http://127.0.0.1:${actualPort}`,
    port: actualPort,
    emit,
    resetRun,
    saveSnapshot,
    close,
  };
}

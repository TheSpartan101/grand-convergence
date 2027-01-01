// A small stand-in for Cloudflare, for the tests: the same board, over the SQLite that comes with Node, and dist/ served beside it.
import { DatabaseSync } from 'node:sqlite';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import worker, { Board } from '../board/worker.js';
/** The little of a Durable Object's storage that the board uses. */
export function storage() { const db = new DatabaseSync(':memory:'); let at = null; return { sql: { exec(q, ...a) { const s = db.prepare(q); return /^SELECT/i.test(q) ? { toArray: () => s.all(...a) } : (s.run(...a), { toArray: () => [] }); } }, async getAlarm() { return at; }, async setAlarm(t) { at = t; }, get at() { return at; }, ring() { at = null; } }; }
/** Settings and bindings as the front door expects them. `clock.now` can be moved by a test. */
export function setting(over = {}, clock = { now: () => Date.now() }) { const ctx = { storage: storage() }, env = { OPEN: 'yes', OWNER: 'Somebody <of> the Tests', CONTACT: 'nobody@example.com', ...over }, board = new Board(ctx, env, () => clock.now()), ns = { idFromName: n => n, get: () => ({ fetch: r => board.fetch(r) }), jurisdiction: () => ns }; return { env: { ...env, BOARD: ns }, board, ctx, get call() { return req => worker.fetch(req, this.env); } }; }
/** Serve dist/ with the board open beside it. */
export async function serve(over, clock) {
  const S = setting(over, clock), D = new URL('../dist/', import.meta.url), TYPE = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8' };
  const s = createServer(async (q, a) => {
    const u = new URL(q.url, `http://${q.headers.host}`);
    if (u.pathname.startsWith('/board/')) { const b = []; for await (const c of q) b.push(c); const r = await S.call(new Request(u, { method: q.method, headers: q.headers, body: q.method === 'POST' ? Buffer.concat(b) : undefined })); a.writeHead(r.status, Object.fromEntries(r.headers)); return a.end(Buffer.from(await r.arrayBuffer())); }
    try { const f = u.pathname === '/' ? 'index.html' : u.pathname.slice(1); if (!/^(index\.html|parts\/[\w-]+\.js)$/.test(f)) throw 0; let t = await readFile(new URL(f, D)); if (f === 'index.html') t = String(t).replace('<head>', '<head>\n<meta name="board" content="/board/">'); a.writeHead(200, { 'content-type': TYPE[f.split('.').pop()] }); a.end(t); } catch { a.writeHead(404); a.end(); }
  });
  await new Promise(r => s.listen(0, '127.0.0.1', r)); return { ...S, url: `http://127.0.0.1:${s.address().port}/`, close: () => s.close() };
}

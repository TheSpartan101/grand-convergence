// Serves the game as a web host would, with each picture a file of its own. `node tools/web-host.mjs [port]` to look at it; the browser suite `web` uses it too.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
const ROOT = new URL('..', import.meta.url).pathname, TYPE = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', webp: 'image/webp' };
/** `lost(path)` may say that a file should fail to arrive. */
export async function web({ port = 0, lost = () => false, build = true } = {}) {
  if (build) execFileSync(process.execPath, [ROOT + 'tools/build.mjs', '--board', '--out=dist-web']); const asked = [];
  const s = createServer(async (q, a) => { const f = new URL(q.url, 'http://x').pathname.slice(1) || 'index.html'; asked.push(f); if (lost(f)) return q.socket.destroy(); try { if (!/^(index\.html|parts\/[\w-]+\.js|pics\/[a-z]+\/[\w.-]+\.webp)$/.test(f)) throw 0; const t = await readFile(ROOT + 'dist-web/' + f); a.writeHead(200, { 'content-type': TYPE[f.split('.').pop()] }); a.end(t); } catch { a.writeHead(404); a.end(); } });
  await new Promise(r => s.listen(port, '127.0.0.1', r)); return { url: `http://127.0.0.1:${s.address().port}/`, asked, close: () => s.close() };
}
if (process.argv[1] === new URL(import.meta.url).pathname) console.log((await web({ port: +process.argv[2] || 8123 })).url);

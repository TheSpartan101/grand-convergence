// The front door, on Cloudflare. The game's own files are served without coming through here; only /board/ does.
// The board is shut until three settings are made on the host: OPEN is "yes", and OWNER and CONTACT say who looks after it. None of them belongs in this public project.
import { Board, say } from './board.js';
import { privacy } from './privacy.js';
export { Board };
const html = t => new Response(t, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=300', 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'", 'referrer-policy': 'no-referrer' } });
export default {
  async fetch(req, env) {
    const u = new URL(req.url), known = env.OWNER && env.CONTACT; if (!u.pathname.startsWith('/board/')) return env.ASSETS.fetch(req);
    if (u.pathname === '/board/privacy') return known ? html(privacy(env)) : say({ no: 'nothing here' }, 404);
    if (env.OPEN !== 'yes' || !known) return say({ shut: true });
    if (req.method === 'POST') { if (req.headers.get('origin') !== u.origin || +(req.headers.get('content-length') ?? 999) > 400) return say({ no: 'bad' }, 400); } else if (req.method !== 'GET') return say({ no: 'bad' }, 405);
    const ip = req.headers.get('cf-connecting-ip') || '', from = ip.includes(':') ? ip.split(':').slice(0, 4).join(':') : ip;
    try { const store = env.LOCAL === 'yes' ? env.BOARD : env.BOARD.jurisdiction('eu'); return await store.get(store.idFromName('world')).fetch(new Request(u, { method: req.method, headers: { 'x-from': from }, body: req.method === 'POST' ? await req.text() : undefined })); } catch { return say({ shut: true }); } // past the free allowance, or a fault: the game carries on without the board. LOCAL is for a copy on one's own computer, which cannot keep to the European Union; without it, a store that cannot either is not used at all
  },
};

// The world's board: one small store, in the European Union, that proves each score before it counts it.
// What it keeps about a score: the day, a ready-made name, the points, and a scrambled copy of a key that can take it down. Nothing else, and none of it after KEEP days.
// It is an ordinary class, so the tests can run it without Cloudflare: see tools/board-host.mjs.
import { dayAt, untilNext, doubt } from '../src/game/day.js';
import { isName } from '../src/game/names.js';
import { follow } from '../src/ui/brain.js';

/** Names listed for a day; how many days anything is kept; scores counted in a day, so that a flood cannot use up the free allowance. */
export const TOP = 100, KEEP = 30, MOST = 20000;
const GRACE = 2 * 36e5, MINUTE = 6e4, GOES = 12; // yesterday's score may come in for two hours after midnight; one address may knock this often in a minute
export const say = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });
const scramble = async key => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key)))].slice(0, 16).map(b => b.toString(16).padStart(2, '0')).join('');
const KEY = /^[\w-]{22}$/;

export class Board {
  constructor(ctx, env, now = () => Date.now()) {
    this.ctx = ctx; this.now = now; this.sql = ctx.storage.sql; this.told = new Map(); this.from = new Map(); this.since = 0;
    this.sql.exec('CREATE TABLE IF NOT EXISTS top (id INTEGER PRIMARY KEY, day INTEGER NOT NULL, points INTEGER NOT NULL, name INTEGER NOT NULL, key TEXT NOT NULL UNIQUE)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS sums (day INTEGER NOT NULL, points INTEGER NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (day, points)) WITHOUT ROWID'); // how many scored what: a count, with nobody in it
  }
  all(q, ...a) { return this.sql.exec(q, ...a).toArray(); }
  today() { return dayAt(this.now()); }
  async fetch(req) {
    const u = new URL(req.url), what = u.pathname.replace(/^\/board\//, '');
    if (req.method === 'POST') {
      if (this.flooded(req.headers.get('x-from') || '')) return say({ no: 'slow' }, 429);
      let c; try { c = JSON.parse((await req.text()).slice(0, 400)); } catch { return say({ no: 'bad' }, 400); } if (!c || typeof c !== 'object') return say({ no: 'bad' }, 400);
      return what === 'score' ? this.score(c) : what === 'remove' ? this.remove(c) : say({ no: 'nothing here' }, 404);
    }
    return what === 'day' ? this.day() : what === 'past' ? this.past() : say({ no: 'nothing here' }, 404);
  }
  /** Too many calls from one address? The addresses are held in memory for a minute at most, and never written down. */
  flooded(ip) { const t = this.now(); if (t - this.since > MINUTE) { this.from.clear(); this.since = t; } const n = (this.from.get(ip) || 0) + 1; this.from.set(ip, n); return n > GOES; }
  count(day) { return this.all('SELECT COALESCE(SUM(n), 0) AS n FROM sums WHERE day = ?', day)[0].n; }
  place(day, points) { return 1 + this.all('SELECT COALESCE(SUM(n), 0) AS n FROM sums WHERE day = ? AND points > ?', day, points)[0].n; }

  async score({ day, moves, points, name, key }) {
    if (!Number.isInteger(day) || !Number.isInteger(points) || typeof moves !== 'string' || !/^([0-4][0-8]){4,5}$/.test(moves) || !isName(name) || !KEY.test(key)) return say({ no: 'bad' }, 400);
    const t = this.today(); if (day !== t && !(day === t - 1 && 864e5 - untilNext(this.now()) < GRACE)) return say({ no: day > t ? 'early' : 'late' });
    const mark = await scramble(key), again = () => { const r = this.told.get(mark); if (r) return r; const [k] = this.all('SELECT day, points FROM top WHERE key = ?', mark); return k && { place: this.place(k.day, k.points), of: this.count(k.day), listed: true }; }; if (again()) return say(again()); // the same score sent twice, because the first answer was lost on the way
    if (this.count(day) >= MOST) return say({ no: 'full' });
    if (await doubt({ day, moves, points }, t, async (...a) => follow(...a))) return say({ no: 'false' }); if (again()) return say(again()); // from here to the answer nothing waits, so nothing can come between
    this.sql.exec('INSERT INTO sums (day, points, n) VALUES (?, ?, 1) ON CONFLICT (day, points) DO UPDATE SET n = n + 1', day, points);
    const [{ n, least }] = this.all('SELECT COUNT(*) AS n, MIN(points) AS least FROM top WHERE day = ?', day), listed = n < TOP || points > least;
    if (listed) { if (n >= TOP) this.sql.exec('DELETE FROM top WHERE id = (SELECT id FROM top WHERE day = ? ORDER BY points, id DESC LIMIT 1)', day); this.sql.exec('INSERT INTO top (day, points, name, key) VALUES (?, ?, ?, ?)', day, points, name, mark); }
    const r = { place: this.place(day, points), of: this.count(day), listed }; if (this.told.size > 2000) this.told.clear(); this.told.set(mark, r);
    if ((await this.ctx.storage.getAlarm()) === null) await this.ctx.storage.setAlarm(this.now() + untilNext(this.now()) + MINUTE); return say(r);
  }
  /** Take a score down: the name, and its place in the count. */
  async remove({ key }) {
    if (!KEY.test(key)) return say({ no: 'bad' }, 400); const mark = await scramble(key), [r] = this.all('SELECT id, day, points FROM top WHERE key = ?', mark); this.told.delete(mark); if (!r) return say({ gone: true });
    this.sql.exec('DELETE FROM top WHERE id = ?', r.id); this.sql.exec('UPDATE sums SET n = n - 1 WHERE day = ? AND points = ?', r.day, r.points); this.sql.exec('DELETE FROM sums WHERE n < 1 AND day = ?', r.day); return say({ gone: true });
  }
  day() { const day = this.today(); return say({ day, of: this.count(day), top: this.all('SELECT name, points FROM top WHERE day = ? ORDER BY points DESC, id', day).map(r => [r.name, r.points]) }); }
  /** The best of each day gone by, and how many played. */
  past() {
    const t = this.today(), best = new Map(); for (const r of this.all('SELECT day, MAX(points) AS points, SUM(n) AS of FROM sums WHERE day < ? GROUP BY day ORDER BY day DESC', t)) best.set(r.day, { ...r, names: [] });
    for (const r of this.all('SELECT day, name, points FROM top WHERE day < ? ORDER BY id', t)) { const b = best.get(r.day); if (b && r.points === b.points && b.names.length < 3) b.names.push(r.name); } return say({ days: [...best.values()].map(b => [b.day, b.points, b.of, b.names]) });
  }
  /** A minute past midnight: whatever is older than KEEP days goes. It sets itself again for as long as there is anything left to go. */
  async alarm() { const old = this.today() - KEEP; for (const t of ['top', 'sums']) this.sql.exec(`DELETE FROM ${t} WHERE day < ?`, old); this.told.clear(); this.from.clear(); if (this.all('SELECT day FROM sums LIMIT 1').length) await this.ctx.storage.setAlarm(this.now() + untilNext(this.now()) + MINUTE); }
}

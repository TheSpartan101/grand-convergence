// Try a running board from outside, as a player would: node tools/board-check.mjs <address>. It takes down whatever it puts up.
// Use it on a local copy (npx wrangler dev --var LOCAL:yes --var OPEN:yes --var OWNER:Test --var CONTACT:test@example.com) and, before opening, on the real one.
import { randomBytes } from 'node:crypto';
import { dayAt, tableOf, points, short } from '../src/game/day.js';
import { follow } from '../src/ui/brain.js';
const home = new URL(process.argv[2]).origin, day = dayAt(Date.now()), T = tableOf(day), key = () => randomBytes(16).toString('base64url'), marks = [];
const call = async (what, body) => { const t = Date.now(), r = await fetch(`${home}/board/${what}`, body ? { method: 'POST', headers: { origin: home, 'content-type': 'application/json' }, body: JSON.stringify(body) } : {}), d = /json/.test(r.headers.get('content-type')) ? await r.json() : await r.text(); return { ...(typeof d === 'string' ? { text: d } : d), status: r.status, ms: Date.now() - t }; };
const ok = (c, t, more = '') => { console.log(`${c ? 'ok   ' : 'FAIL '} ${t} ${more}`); if (!c) process.exitCode = 1; };
const game = seed => { const moves = follow(T.cfg, { level: 2, style: 'balanced', seed, maxNodes: 500 }, T.ai, T.seed); return { day, moves: short({ cfg: T.cfg, moves }), points: points({ cfg: T.cfg, moves }).total }; };
const before = await call('day'); ok(before.day === day && Array.isArray(before.top), 'the board answers', `(${before.of} scores, ${before.ms} ms)`);
for (let i = 1; i <= 4; i++) { const k = key(), g = game(i), r = await call('score', { ...g, name: i * 101, key: k }); marks.push(k); ok(r.place >= 1 && r.of === before.of + i, `an honest score of ${g.points} goes up`, JSON.stringify(r).slice(0, 200)); }
const g = game(1); ok((await call('score', { ...g, points: g.points + 10, name: 1, key: key() })).no === 'false', 'a made-up one is turned away');
ok((await call('day')).of === before.of + 4, 'and is not counted'); for (const k of marks) await call('remove', { key: k }); const after = await call('day'); ok(after.of === before.of && after.top.length === before.top.length, 'all four are taken down again');
ok(Array.isArray((await call('past')).days), 'the days gone by'); const p = await call('privacy'); ok(/is responsible for the board/.test(p.text || ''), 'the privacy page'); const page = await fetch(home + '/'); ok(page.ok && /name="board"/.test(await page.text()), 'and the game itself');

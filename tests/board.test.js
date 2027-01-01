import test from 'node:test';
import assert from 'node:assert/strict';
import { setting } from '../tools/board-host.mjs';
import { TOP, KEEP } from '../board/board.js';
import { privacy } from '../board/privacy.js';
import worker from '../board/worker.js';
import { tableOf, points, short, dayAt } from '../src/game/day.js';
import { NAMES, called, isName } from '../src/game/names.js';
import { CARD } from '../src/data/cards.js';
import { follow } from '../src/ui/brain.js';

const DAY = 864e5, START = Date.UTC(2027, 0, 1), at = (day, h = 12) => START + (day - 1) * DAY + h * 36e5, HOME = 'https://game.test';
const key = n => String(n).padStart(22, 'k');
const post = (S, what, body, o = {}) => { const t = typeof body === 'string' ? body : JSON.stringify(body); return S.call(new Request(`${HOME}/board/${what}`, { method: 'POST', body: t, headers: { origin: HOME, 'content-length': String(t.length), 'cf-connecting-ip': '192.0.2.1', ...o } })).then(async r => ({ status: r.status, ...(await r.json()) })); };
const get = (S, what) => S.call(new Request(`${HOME}/board/${what}`)).then(r => r.json());
/** An honest score for a day, by a player of some skill. */
const games = {}, game = (day, seed = 1, level = 2) => (games[[day, seed, level]] ??= (() => { const T = tableOf(day), moves = follow(T.cfg, { level, style: 'balanced', seed, maxNodes: 300 }, T.ai, T.seed); return { day, moves: short({ cfg: T.cfg, moves }), points: points({ cfg: T.cfg, moves }).total }; })());
const clock = (day, h) => ({ t: at(day, h), now() { return this.t; } });
/** Put a score on the board without playing it, for the tests that need hundreds. */
const lay = (S, day, pts, name, k) => { S.board.sql.exec('INSERT INTO sums (day, points, n) VALUES (?, ?, 1) ON CONFLICT (day, points) DO UPDATE SET n = n + 1', day, pts); S.board.sql.exec('INSERT INTO top (day, points, name, key) VALUES (?, ?, ?, ?)', day, pts, name, 'laid' + k); };

test('ready-made names: every one is different, and wears a card that exists', () => {
  const all = new Set(Array.from({ length: NAMES }, (_, i) => called(i).name)); assert.equal(all.size, NAMES); for (let i = 0; i < NAMES; i += 37) assert.ok(CARD[called(i).card], called(i).card);
  for (const bad of [-1, NAMES, 1.5, '3', null, undefined, NaN]) { assert.ok(!isName(bad)); assert.equal(called(bad).name, 'Somebody'); } assert.ok(Math.max(...[...all].map(n => n.length)) <= 42);
});

test('an honest score goes up, and is found again', async () => {
  const S = setting({}, clock(5)), g = game(5), r = await post(S, 'score', { ...g, name: 77, key: key(1) }); assert.deepEqual(r, { status: 200, place: 1, of: 1, listed: true });
  const other = [2, 3, 4, 5, 6, 7].map(s => game(5, s, 3)).find(o => o.points !== g.points), q = await post(S, 'score', { ...other, name: 78, key: key(2) }); assert.equal(q.of, 2); assert.equal(q.place, other.points > g.points ? 1 : 2);
  assert.deepEqual(await get(S, 'day'), { day: 5, of: 2, top: [[77, g.points], [78, other.points]].sort((a, b) => b[1] - a[1]) });
});

test('a made-up score is turned away, and leaves nothing behind', async () => {
  const S = setting({}, clock(5)), g = game(5), name = 3;
  assert.equal((await post(S, 'score', { ...g, points: g.points + 10, name, key: key(1) })).no, 'false'); assert.equal((await post(S, 'score', { ...g, moves: g.moves.slice(0, -2) + g.moves.slice(0, 2), name, key: key(1) })).no, 'false');
  for (const bad of [{ ...g, moves: '99999999' }, { ...g, name: 'Rude Word' }, { ...g, name: NAMES }, { ...g, points: '840' }, { ...g, day: 5.5 }, { ...g, moves: null }]) assert.equal((await post(S, 'score', { name, key: key(1), ...bad })).no, 'bad', JSON.stringify(bad));
  for (const k of ['', 'short', key(1) + 'x', null, { a: 1 }]) assert.equal((await post(S, 'score', { ...g, name, key: k }, { 'cf-connecting-ip': '192.0.2.9' })).no, 'bad');
  for (const t of ['', 'null', '[]', '7', '{', 'x'.repeat(390)]) assert.equal((await post(S, 'score', t, { 'cf-connecting-ip': '192.0.2.8' })).no, 'bad'); assert.deepEqual(await get(S, 'day'), { day: 5, of: 0, top: [] });
});

test('only today counts, with two hours of grace after midnight', async () => {
  const c = clock(6, 1), S = setting({}, c); assert.equal((await post(S, 'score', { ...game(5), name: 1, key: key(1) })).of, 1); c.t = at(6, 3); assert.equal((await post(S, 'score', { ...game(5), name: 1, key: key(2) })).no, 'late');
  assert.equal((await post(S, 'score', { ...game(7), name: 1, key: key(3) })).no, 'early'); assert.equal((await get(S, 'day')).day, dayAt(c.t));
});

test('the same score sent twice counts once, even at the same moment or after a restart', async () => {
  const S = setting({}, clock(5)), g = { ...game(5), name: 9, key: key(1) }, both = await Promise.all([post(S, 'score', g), post(S, 'score', g)]); assert.deepEqual(both[0], both[1]); assert.equal((await get(S, 'day')).of, 1); S.board.told.clear(); assert.equal((await post(S, 'score', g)).of, 1); assert.equal((await get(S, 'day')).of, 1);
});

test('a score can be taken down by its key, and by nothing else', async () => {
  const S = setting({}, clock(5)), g = game(5); await post(S, 'score', { ...g, name: 9, key: key(1) }); await post(S, 'remove', { key: key(2) }); assert.equal((await get(S, 'day')).of, 1);
  const [{ key: kept }] = S.board.all('SELECT key FROM top'); assert.ok(!kept.includes('k'), 'the key is kept scrambled'); await post(S, 'remove', { key: kept }); assert.equal((await get(S, 'day')).of, 1, 'and the scrambled copy does not open it');
  assert.equal((await post(S, 'remove', { key: key(1) })).gone, true); assert.deepEqual(await get(S, 'day'), { day: 5, of: 0, top: [] }); assert.equal(S.board.all('SELECT COUNT(*) AS n FROM sums')[0].n, 0);
});

test('only the best are listed: a better score takes the place of the last, and the rest are only counted', async () => {
  const S = setting({}, clock(5)), g = game(5), name = 9; for (let i = 0; i < TOP; i++) lay(S, 5, g.points + 10, i, i); const out = await post(S, 'score', { ...g, name, key: key(1) }); assert.deepEqual([out.listed, out.place, out.of], [false, TOP + 1, TOP + 1]); assert.equal(S.board.all('SELECT COUNT(*) AS n FROM top WHERE name = ? AND points = ?', name, g.points)[0].n, 0, 'nothing of it is kept but the count');
  const T = setting({}, clock(5)); for (let i = 0; i < TOP; i++) lay(T, 5, i ? g.points + 10 : g.points - 10, 500 + i, i); const into = await post(T, 'score', { ...g, name, key: key(2) }), d = await get(T, 'day'); assert.ok(into.listed); assert.equal(d.top.length, TOP); assert.deepEqual(d.top.at(-1), [name, g.points]); assert.ok(!d.top.some(r => r[0] === 500), 'the one below it has gone');
});

test('nothing is kept longer than it should be, and the clean-up keeps itself going only while it is needed', async () => {
  const c = clock(40), S = setting({}, c); for (const d of [5, 40 - KEEP - 1, 40 - KEEP, 39]) lay(S, d, 400, d, d); S.ctx.storage.ring(); await S.board.alarm(); assert.deepEqual(S.board.all('SELECT day FROM top ORDER BY day').map(r => r.day), [40 - KEEP, 39]); assert.deepEqual(S.board.all('SELECT day FROM sums ORDER BY day').map(r => r.day), [40 - KEEP, 39]); assert.ok(S.ctx.storage.at > c.t && S.ctx.storage.at < c.t + DAY);
  c.t = at(39 + KEEP + 1); S.ctx.storage.ring(); await S.board.alarm(); assert.equal(S.board.all('SELECT day FROM top').length, 0); assert.equal(S.ctx.storage.at, null);
  const N = setting({}, clock(5)); await post(N, 'score', { ...game(5), name: 1, key: key(1) }); assert.equal(N.ctx.storage.at, at(6, 0) + 6e4, 'the first score sets the clean-up');
});

test('the days gone by show the best score and who had it', async () => {
  const S = setting({}, clock(9)); lay(S, 7, 500, 1, 1); lay(S, 7, 700, 2, 2); lay(S, 7, 700, 3, 3); lay(S, 8, 300, 4, 4); lay(S, 9, 999, 5, 5); assert.deepEqual(await get(S, 'past'), { days: [[8, 300, 1, [4]], [7, 700, 3, [2, 3]]] });
});

test('a flood is slowed, one address at a time, and no address is written down', async () => {
  const c = clock(5), S = setting({}, c), g = game(5); let slow = 0; for (let i = 0; i < 20; i++) slow += (await post(S, 'remove', { key: key(i) })).no === 'slow'; assert.equal(slow, 8); assert.equal((await post(S, 'score', { ...g, name: 1, key: key(1) }, { 'cf-connecting-ip': '198.51.100.7' })).of, 1); c.t += 61e3; assert.equal((await post(S, 'remove', { key: key(99) })).gone, true); assert.equal(S.board.from.size, 1);
  const kept = JSON.stringify([...S.board.all('SELECT * FROM top'), ...S.board.all('SELECT * FROM sums')]); assert.ok(!/198\.51|192\.0/.test(kept)); assert.deepEqual(Object.keys(S.board.all('SELECT * FROM top')[0]).sort(), ['day', 'id', 'key', 'name', 'points']);
});

test('the front door: shut until somebody is named, and only the game’s own page may knock', async () => {
  for (const off of [{ OPEN: '' }, { OWNER: '' }, { CONTACT: undefined }]) { const S = setting(off, clock(5)); assert.deepEqual(await get(S, 'day'), { shut: true }); assert.equal((await post(S, 'score', { ...game(5), name: 1, key: key(1) })).shut, true); assert.equal(S.board.count(5), 0); }
  const S = setting({}, clock(5)), g = { ...game(5), name: 1, key: key(1) }; for (const o of [{ origin: 'https://elsewhere.test' }, { origin: '' }, { 'content-length': '5000' }]) assert.equal((await post(S, 'score', g, o)).no, 'bad'); assert.equal(S.board.count(5), 0);
  assert.equal((await S.call(new Request(HOME + '/board/day', { method: 'DELETE' }))).status, 405); S.board.day = () => { throw new Error('past the allowance'); }; assert.deepEqual(await get(S, 'day'), { shut: true }, 'a fault shuts the board and nothing else');
  const N = setting({}, clock(5)); N.env.BOARD = { jurisdiction() { throw new Error('not here'); }, idFromName: n => n, get: () => { throw new Error('never asked'); } }; assert.deepEqual(await (await worker.fetch(new Request(HOME + '/board/day'), N.env)).json(), { shut: true }, 'a store that cannot stay in the European Union is not used');
});

test('the privacy page names who is responsible, and can say nothing it should not', async () => {
  const S = setting({}, clock(5)), r = await S.call(new Request(HOME + '/board/privacy')), t = await r.text(); assert.match(r.headers.get('content-type'), /text\/html/); assert.match(t, /Somebody &#60;of&#62; the Tests is responsible/); assert.match(t, /mailto:nobody@example\.com/); assert.match(t, new RegExp(`${KEEP} days`)); assert.match(t, /Information Commissioner/); assert.ok(!t.includes('<script'));
  assert.equal((await setting({ OWNER: '' }, clock(5)).call(new Request(HOME + '/board/privacy'))).status, 404); assert.ok(!/undefined/.test(privacy({ OWNER: 'A', CONTACT: 'b@c.d' })));
});

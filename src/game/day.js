// The day's table: one table a day, dealt the same for everyone, a score for how you played it, and a code that proves the score.
// A score can be proved because the host always answers the same way: play the same five cards to the same cells and the same match happens. See ui/brain.js, follow().
import { rng } from '../engine/rng.js';
import { createMatch, play, handWeight } from '../engine/rules.js';
import { ELEMENTS, WEIGHT_LIMIT } from '../engine/constants.js';
import { CARDS, CONCORDS } from '../data/cards.js';
import { PEOPLE } from '../data/world.js';
import { digest } from './progress.js';
import { isName } from './names.js';

const DAY = 864e5, FIRST = Date.UTC(2027, 0, 1) / DAY; // the first table was laid on this day
/** The number of the day's table at a moment in time. It changes at midnight, universal time, everywhere at once. */
export const dayAt = t => Math.floor(t / DAY) - FIRST + 1;
/** How long until the next table is laid, in milliseconds. */
export const untilNext = t => DAY - (((t % DAY) + DAY) % DAY);
/** Monday is 0. */
export const weekday = day => (((day + FIRST - 1 + 3) % 7) + 7) % 7;
export const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
/** The days of the week this one is in, from its Monday up to itself. */
export const weekTo = day => Array.from({ length: weekday(day) + 1 }, (_, i) => day - weekday(day) + i).filter(d => d > 0);
/** A kind of table for each day of the week, a little more on it every day until Sunday has everything. */
export const TABLES = [
  { name: 'The Plain Table', text: 'Numbers, and nothing else.', rules: {}, level: 3 },
  { name: 'The Table of Tens', text: 'Two numbers that make ten.', rules: { converge: true }, level: 3 },
  { name: 'The Long Chain', text: 'One card takes another, and that one takes the next.', rules: { converge: true, chain: true }, level: 3 },
  { name: 'The Talking Table', text: 'Every card does what it says it does.', rules: { converge: true, abilities: true }, level: 3 },
  { name: 'The Painted Table', text: 'Four cells carry an element. Mind what you put on them.', rules: { converge: true, chain: true, resonance: true }, level: 3, ground: 4 },
  { name: 'The Family Table', text: 'Cards that know each other sit better together.', rules: { converge: true, chain: true, kinship: true, concord: 2 }, level: 3, kin: true },
  { name: 'The Whole Table', text: 'Everything at once.', rules: { converge: true, chain: true, abilities: true, resonance: true, kinship: true, concord: 2, fuse: true }, level: 4, ground: 2, kin: true },
];
const HOSTS = ['corvane', 'burr', 'nahla', 'loris', 'osric', 'sorrel', 'adaeze'];
/** People of the Ninefold who play the day's table too. They are not players of the game, and the page says so. */
export const GUESTS = ['pim', 'tamsin', 'wren1', 'imre', 'bly', 'tacet', 'sable', 'jonna', 'rook', 'isaura'];
function deal(R, pool, pair) { for (;;) { const h = [...new Set([...(pair || []), ...R.shuffle(pool).map(c => c.id)])].slice(0, 5), w = handWeight(h); if (w <= WEIGHT_LIMIT && w >= WEIGHT_LIMIT - 1) return R.shuffle(h); } }
/** The table of a day: who you sit across from, both hands, the ground and the laws. */
export function tableOf(day) {
  const R = rng(day * 7919 + 17), T = TABLES[weekday(day)], cells = Array(9).fill(null), near = T.kin ? R.shuffle([...new Set(CARDS.map(c => c.faction))]).slice(0, 4) : null, pool = near ? CARDS.filter(c => near.includes(c.faction)) : CARDS, pair = () => (T.kin ? R.pick(Object.values(CONCORDS)).pair : null);
  const mine = deal(R, pool, pair()); let theirs; do theirs = deal(R, pool, pair()); while (theirs.some(c => mine.includes(c)));
  for (const i of R.shuffle([0, 1, 2, 3, 5, 6, 7, 8]).slice(0, T.ground || 0)) cells[i] = R.pick(Object.keys(ELEMENTS));
  const host = HOSTS[(((day % 7) + 7) % 7 + Math.floor(day / 7) * 3) % 7];
  return { day, name: T.name, text: T.text, host, cfg: { hands: [mine, theirs], rules: { ...T.rules }, board: { cells, walls: [] }, first: day % 2 }, seed: 1 + R.int(9000), ai: { level: T.level, style: PEOPLE[host].style, maxNodes: 12000 } };
}
/** The match a player sits down to. `practice` is any go after the first. */
export const dayMatch = (day, practice) => { const T = tableOf(day); return { cfg: T.cfg, moves: [], kind: 'day', day, practice: !!practice, resume: 'halls', vsName: PEOPLE[T.host].name, face: T.host, vs: 'The day’s table', ai: T.ai, seed: T.seed }; };

/** What a match was worth, as [what for, how many, worth each]. */
export function points({ cfg, moves }) {
  const d = digest({ cfg, moves }); let s = createMatch(cfg), kin = 0; for (const m of moves) { const me = s.turn === 0, was = s.concords.length; s = play(s, m); if (me) kin += s.concords.length - was; }
  const rows = [['The board is yours', d.winner === 0 ? 1 : 0, 400], ['Cards you hold at the end', d.score[0], 40], ['Cards taken', Object.values(d.caps).reduce((a, b) => a + b, 0), 30], ['Taken by a ten', d.tens, 20], ['Taken in a chain', d.chains, 20], ['More than one at a stroke', Math.max(0, d.biggest - 1), 50], ['Concords found', kin, 120]];
  return { rows, total: rows.reduce((a, [, n, w]) => a + n * w, 0), won: d.winner === 0, score: d.score };
}
/** My own moves from a whole match, as digits: which of the five cards, then which cell. */
export const short = ({ cfg, moves }) => { let s = createMatch(cfg), t = ''; for (const m of moves) { if (s.turn === 0) t += cfg.hands[0].indexOf(m.card) + '' + m.cell; s = play(s, m); } return t; };
/** The same digits as moves again. */
export const long = (day, t) => { const hand = tableOf(day).cfg.hands[0]; return (t.match(/../g) || []).map(x => ({ card: hand[+x[0]], cell: +x[1] })); };

// --- Keeping scores
const KEPT = 21, FRIENDS = 40;
/** A name as it is kept and sent: short, on one line, with nothing odd in it. */
export const tidy = n => { const t = Array.from(String(n ?? '').normalize('NFC').replace(/[\p{C}\p{Z}\s]+/gu, ' ').trim()).slice(0, 16).join('').trim(); return t === '__proto__' ? 'proto' : t; }; // the one name an object cannot hold
const trim = o => Object.fromEntries(Object.entries(o).sort((a, b) => b[0] - a[0]).slice(0, KEPT));
/** Write down my first go at a day's table. Returns false if there was one already. An abandoned match counts as a go, for nothing. */
export function record(s, m, gaveUp) {
  const D = s.daily; if (m.practice || D.mine[m.day]) return false; const p = gaveUp ? 0 : points(m).total;
  D.mine[m.day] = [gaveUp ? '' : short(m), p]; D.mine = trim(D.mine); D.n++; D.all += p; if (p > D.best) { D.best = p; D.bestOn = m.day; } D.run = D.last === m.day - 1 ? D.run + 1 : 1; D.long = Math.max(D.long, D.run); D.last = Math.max(D.last, m.day); return true;
}
/** My score for a day as a code to send. */
export function code(s, day) { const g = s.daily.mine[day]; return g?.[0] ? ['GCS1', day.toString(36), g[0], g[1].toString(36), to64(tidy(s.daily.name) || 'A friend')].join('.') : ''; }
const to64 = t => btoa(String.fromCharCode(...new TextEncoder().encode(t))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), un64 = t => { try { return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))); } catch { return ''; } };
/** Every score code in whatever was pasted, a whole conversation if need be. Nothing in them is believed yet. */
export const codes = text => [...new Set(String(text).match(/GCS1\.[0-9a-z]{1,5}\.(?:[0-4][0-8]){4,5}\.[0-9a-z]{1,4}\.[\w-]{2,90}/g) || [])].slice(0, 60).map(c => { const [, d, moves, p, n] = c.split('.'); return { day: parseInt(d, 36), moves, points: parseInt(p, 36), name: tidy(un64(n)) }; }).filter(c => c.name);
/** Does this code say what really happens? `follow` plays the host's side. Returns '' or what is wrong, in words. */
export async function doubt(c, today, follow) {
  if (c.day < 1 || c.day > today + 1) return 'is for a table that has not been laid yet';
  const T = tableOf(c.day), mine = long(c.day, c.moves), need = T.cfg.first === 0 ? 5 : 4; if (mine.length !== need || new Set(mine.map(m => m.card)).size !== need || new Set(mine.map(m => m.cell)).size !== need) return 'does not add up';
  let moves; try { moves = await follow(T.cfg, mine, T.ai, T.seed); } catch { return 'does not add up'; } return moves?.length === 9 && points({ cfg: T.cfg, moves }).total === c.points ? '' : 'does not add up';
}
/** Put a friend's proved score on the board. The first one for a day stands. Returns 'new', 'had' or 'mine'. */
export function befriend(s, got) {
  const c = { ...got, name: tidy(got.name) }, D = s.daily, own = D.mine[c.day]; if (own && own[0] === c.moves && c.name === (tidy(D.name) || 'A friend')) return 'mine'; const f = (Object.hasOwn(D.friends, c.name) ? D.friends[c.name] : {}); if (f[c.day]) return 'had';
  if (!Object.hasOwn(D.friends, c.name) && Object.keys(D.friends).length >= FRIENDS) { const last = n => Math.max(...Object.keys(D.friends[n]).map(Number)); delete D.friends[Object.keys(D.friends).sort((a, b) => last(a) - last(b))[0]]; }
  D.friends[c.name] = trim({ ...f, [c.day]: [c.moves, c.points] }); return 'new';
}
/** The board for some days: everybody with a score on any of them, best first, level scores sharing a place. `guests` is { person: { day: points } }. */
export function standings(s, days, guests = {}) {
  const sum = o => days.reduce((a, d) => (o[d] === undefined ? a : [a[0] + (Array.isArray(o[d]) ? o[d][1] : o[d]), a[1] + 1]), [0, 0]), rows = [];
  const put = (kind, who, name, o) => { const [p, n] = sum(o); if (n) rows.push({ kind, who, name, points: p, days: n }); };
  put('you', 'you', tidy(s.daily.name) || 'You', s.daily.mine); for (const [n, o] of Object.entries(s.daily.friends)) put('friend', n, n, o); for (const [g, o] of Object.entries(guests)) put('guest', g, PEOPLE[g].name, o);
  const rank = { you: 0, friend: 1, guest: 2 }; rows.sort((a, b) => b.points - a.points || rank[a.kind] - rank[b.kind] || a.name.localeCompare(b.name)); let place = 0; rows.forEach((r, i) => { if (!i || r.points !== rows[i - 1].points) place = i + 1; r.place = place; }); return rows;
}
export const blank = () => ({ name: '', mine: {}, friends: {}, n: 0, all: 0, best: 0, bestOn: 0, run: 0, long: 0, last: 0, far: { name: -1, sent: {} } }); // `far`: my name on the world's board, and for each day's score sent there [the key that takes it down, its name, 0 not answered, 1 listed, 2 only counted]
const whole = (x, top = 1e9) => (Number.isFinite(x) ? Math.min(top, Math.max(0, Math.floor(x))) : 0), goes = o => trim(Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([d, g]) => /^\d{1,7}$/.test(d) && +d > 0 && Array.isArray(g) && /^([0-4][0-8]){0,5}$/.test(g[0])).map(([d, g]) => [d, [g[0], whole(g[1], 9999)]])));
/** Bring whatever a save holds into shape. */
export function mendDay(s) { const f = blank(), d = s.daily && typeof s.daily === 'object' ? s.daily : {}; s.daily = { ...f, name: tidy(d.name), mine: goes(d.mine), friends: Object.fromEntries(Object.entries(d.friends && typeof d.friends === 'object' && !Array.isArray(d.friends) ? d.friends : {}).map(([n, o]) => [tidy(n), goes(o)]).filter(([n, o]) => n && Object.keys(o).length).slice(0, FRIENDS)) }; for (const k of ['n', 'all', 'best', 'bestOn', 'run', 'long', 'last']) s.daily[k] = whole(d[k]); const w = d.far && typeof d.far === 'object' ? d.far : {}; s.daily.far = { name: isName(w.name) ? w.name : -1, sent: Object.fromEntries(Object.entries(w.sent && typeof w.sent === 'object' ? w.sent : {}).filter(([day, x]) => /^\d{1,7}$/.test(day) && Array.isArray(x) && /^[\w-]{22}$/.test(x[0]) && isName(x[1]) && [0, 1, 2].includes(x[2])).sort((a, b) => b[0] - a[0]).slice(0, 31)) }; }
/** How many days in a row, as of today: a run is over once a day has been missed. */
export const running = (s, today) => (s.daily.last >= today - 1 ? s.daily.run : 0);

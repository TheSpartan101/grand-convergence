// A card's life: the name you give it and the things it has done. Nothing here changes how a card plays.
// Every deed is read back from the engine's replay of a finished match, so a card never claims what did not happen.
import { hatch } from '../engine/breed.js';
import { createMatch, play, winner, score } from '../engine/rules.js';
import { PEOPLE, HOLDS } from '../data/world.js';
export const NAME_MAX = 16, DEEDS = ['born', 'grew', 'first', 'nine', 'many', 'close', 'pair', 'turn', 'rosette', 'home', 'back', 'called'];
/** Matches against a friend, a puzzle or a letter leave no mark. */
const QUIET = ['local', 'puzzle', 'letter'];

export const tidy = t => [...String(t ?? '').replace(/[\p{C}\s]+/gu, ' ').trim()].slice(0, NAME_MAX).join('').trim();
/** The name you gave it, or ''. */
export const nick = (s, id) => s.names[id] || '';
export const called = (s, id) => nick(s, id) || hatch(id).name;
/** Name a card you own. An empty name gives its own back. */
export function rename(s, id, text) { if (!s.owned.includes(id)) return false; const t = tidy(text); if (t && t !== hatch(id).name) s.names[id] = t; else delete s.names[id]; return true; }
export function forget(s, id) { delete s.names[id]; delete s.deeds[id]; }

/** What the cards you brought did in one match: [card, deed][]. Only what each did as it was put down, not what a guardian, a beam or a keepsake did later. */
export function deedsIn({ cfg, moves, vs = null }) {
  let st = createMatch(cfg), last = null; const mine = cfg.hands[0], took = {}, out = [], nine = new Set();
  for (const mv of moves) {
    const all = [], who = st.turn; st = play(st, mv, all); const again = all.findIndex(e => e.t === 'beam' || e.t === 'flare' || e.t === 'haul' || e.t === 'weld'), log = again < 0 ? all : all.slice(0, again), went = log.filter(e => e.t === 'walk').map(e => e.cell), got = log.filter(e => e.t === 'capture' && e.to === 0 && who === 0 && !went.includes(e.by)); if (!got.length) continue;
    last = mv.card; took[mv.card] = got.length; for (const e of got) if (e.how === 'ten' && e.at === 1 && e.df === 9 && st.cells[e.by]?.from === 0) nine.add(st.cells[e.by].id);
  }
  for (const id of nine) out.push([id, { k: 'nine', vs }]); for (const [id, c] of Object.entries(took)) if (c >= 3) out.push([id, { k: 'many', c, vs }]);
  const sc = score(st); if (winner(st) === 0) {
    if (last && sc[0] - sc[1] <= 2) out.push([last, { k: 'close', sc, vs }]);
    st.cells.forEach((c, i) => { const o = c && c.mate > i && st.cells[c.mate]; if (o && [c, o].every(x => x.owner === 0 && x.from === 0)) out.push([c.id, { k: 'pair', with: o.id, vs }], [o.id, { k: 'pair', with: c.id, vs }]); });
  }
  return out.filter(([id]) => mine.includes(id));
}
/** Which of the cards you brought did best: the one that took the most as it was put down, and if two are level, the later. */
export function bestOf({ cfg, moves }) {
  let st = createMatch(cfg), best = [cfg.hands[0][0], 0]; for (const mv of moves) { const log = [], who = st.turn; st = play(st, mv, log); const n = log.filter(e => e.t === 'capture' && e.to === 0).length; if (who === 0 && n && n >= best[1]) best = [mv.card, n]; } return best;
}
/** Keep one deed of each kind: the first of it, or the greatest; for comings and goings, the latest; rosettes are counted. Returns true if this is news. */
export function add(s, id, d) {
  const l = (s.deeds[id] ??= []), at = l.findIndex(x => x.k === d.k); if (at < 0) { l.push(d); return true; }
  if (d.k === 'rosette') { l[at].c = (l[at].c || 1) + 1; return true; }
  if (d.k === 'home' || d.k === 'back' || (d.k === 'many' && d.c > l[at].c)) { l.splice(at, 1); l.push(d); return true; }
  if (d.k === 'turn' && !l[at].holds.includes(d.holds[0])) { l[at].holds.push(d.holds[0]); return true; } return false;
}
/** After a match: write down what is new. `turned` is the Hold this match turned, if any. */
export function record(s, m, { won, turned }) {
  if (QUIET.includes(m.kind)) return []; const vs = m.npc || m.vs || null, n = s.tally.played, news = [], put = (id, d) => s.owned.includes(id) && add(s, id, { ...d, n }) && news.push([id, { ...d, n }]);
  if (won) for (const id of m.cfg.hands[0]) if (s.stats[id]?.w === 1) put(id, { k: 'first', vs });
  for (const [id, d] of deedsIn({ ...m, vs })) put(id, d); if (turned) for (const id of m.cfg.hands[0]) put(id, { k: 'turn', holds: [turned] });
  return news;
}
/** Older saves kept whole matches but no histories. Read them back, oldest first, and trust only those that replay to the same score. */
export function remember(s) {
  const wins = {}; const past = (s.history || []).filter(h => !QUIET.includes(h.kind)).reverse().filter(h => { try { let st = createMatch(h.cfg); for (const mv of h.moves) st = play(st, mv); return String(score(st)) === String(h.score) && winner(st) === h.won; } catch { return false; } });
  for (const h of past) if (h.won === 0) for (const id of h.cfg.hands[0]) wins[id] = (wins[id] || 0) + 1;
  const first = new Set(); for (const h of past) { if (h.won === 0) for (const id of h.cfg.hands[0]) if (s.owned.includes(id) && !first.has(id)) { first.add(id); if (s.stats[id]?.w === wins[id]) add(s, id, { k: 'first', vs: h.vs }); } for (const [id, d] of deedsIn(h)) if (s.owned.includes(id)) add(s, id, d); }
}
/** Keep only what makes sense in a stored or pasted save. */
export function mend(s) {
  const names = {}, deeds = {}, known = id => { try { return !!hatch(id); } catch { return false; } };
  for (const [id, t] of Object.entries(s.names || {})) if (known(id) && typeof t === 'string' && tidy(t)) names[id] = tidy(t);
  for (const [id, l] of Object.entries(s.deeds || {})) if (known(id) && Array.isArray(l)) { const ok = l.filter((d, i) => DEEDS.includes(d?.k) && l.findIndex(x => x?.k === d.k) === i && (d.k !== 'pair' || known(d.with)) && (d.k !== 'grew' || known(d.from)) && (!['home', 'back'].includes(d.k) || HOLDS[d.hold]) && (d.k !== 'close' || Array.isArray(d.sc)) && (d.k !== 'rosette' || Number.isInteger(d.c) && d.c > 0) && (d.k !== 'turn' || Array.isArray(d.holds) && d.holds.every(h => HOLDS[h]))); if (ok.length) deeds[id] = ok; }
  s.names = names; s.deeds = deeds;
}

const th = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'), and = l => (l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' : '') + l.at(-1);
const PLACES = { 'A stranger': 'against a stranger', 'Your reflection': 'against your own reflection', 'Draft duel': 'in a draft duel', 'The Chimera Show': 'at the Chimera Show', 'Your own table': 'at your own table' };
const by = vs => { if (!vs) return ''; const t = String(vs).slice(0, 40); return ', ' + (PEOPLE[vs] ? 'against ' + PEOPLE[vs].name : PLACES[t] || (t.startsWith('Wild ') ? 'against a wild ' + t.slice(5) : t.startsWith('Survival') ? 'in ' + t : 'against ' + t)); };
/** One deed as a plain sentence. The caller must escape it. */
export function deedText(s, d) {
  const when = d.n === 1 ? ' in your very first match' : d.n ? ` in your ${th(d.n)} match` : '';
  return { called: () => `Called out of the Book of Kin after your ${th(d.n)} match.`, born: () => (d.n ? `Hatched after your ${th(d.n)} match.` : 'Hatched before your first match.'), grew: () => `Grew out of ${called(s, d.from)}${d.n ? `, after your ${th(d.n)} match` : ''}.`,
    first: () => `Won for the first time${when}${by(d.vs)}.`, nine: () => `Took a 9 with a 1${when}${by(d.vs)}.`, many: () => `Took ${['', '', '', 'three', 'four', 'five', 'six', 'seven', 'eight'][d.c] || d.c} cards at a stroke${when}${by(d.vs)}.`,
    close: () => (d.sc[0] === d.sc[1] ? `Made your last capture${when}${by(d.vs)}. It ended level, and the heart was yours.` : `Made your last capture in a ${d.sc[0]} to ${d.sc[1]} win${when}${by(d.vs)}.`),
    rosette: () => `Won best in show${d.c > 1 ? `, ${d.c === 2 ? 'twice' : d.c + ' times'}. The first was` : ''}${when || ' at the Chimera Show'}.`,
    home: () => `Went to live in ${HOLDS[d.hold].name}${d.n ? `, after your ${th(d.n)} match` : ''}.`, back: () => `Came back to you from ${HOLDS[d.hold].name}${d.n ? `, in your ${th(d.n)} match` : ''}.`,
    pair: () => `Fused with ${called(s, d.with)} and held to the end${when}${by(d.vs)}.`, turn: () => `Was in your hand when ${and(d.holds.map(h => HOLDS[h].name))} turned.` }[d.k]();
}
/** How many rosettes it has won. */
export const rosettes = (s, id) => s.deeds[id]?.find(d => d.k === 'rosette')?.c || 0;
export const deedsOf = (s, id) => (s.deeds[id] || []).slice().sort((a, b) => (a.n ?? -1) - (b.n ?? -1)).map(d => deedText(s, d));

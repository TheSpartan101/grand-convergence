// THE RULES ENGINE: the single source of truth.
// Pure and deterministic. The UI, the AI, the simulator, puzzles and replays all go through play().
import { NEIGHBOUR, ELEMENTS, HAND_SIZE, WEIGHT_LIMIT, RARITIES, opposite } from './constants.js';
import { CARD, CONCORD_KEY } from '../data/cards.js';
import { hatch } from './breed.js';
import { LAWS, RING, turnEdge } from './laws.js';

const clamp = v => (v < 1 ? 1 : v > 9 ? 9 : v);
export const EMPTY_BOARD = { cells: Array(9).fill(null), walls: [] };
const NO_KEEP = [null, null];
const has = (s, p, k) => s.keep[p] === k;
const wallKey = (a, b) => (a < b ? a * 9 + b : b * 9 + a);

/**
 * @param {{hands:[string[],string[]], rules?:object, board?:object, first?:0|1, vows?:[number,number]}} cfg
 * State shape: cells[i] = null | { id, def, owner, from, v:[N,E,S,W], shield, silent, age, late }
 */
export function createMatch({ hands, rules = {}, board = EMPTY_BOARD, first = 0, vows = null, keep = null, law = null, grown = null, laid = null }) {
  for (const h of hands) for (const id of h) if (!hatch(id)) throw new Error(`Unknown card: ${id}`);
  const ground = board.cells.slice();
  if (vows) for (const c of vows) if (!vowable(ground, c)) throw new Error('A vow must name an open cell.');
  if (law && !LAWS[law]) throw new Error(`Unknown law: ${law}`);
  const s = {
    rules, ground, walls: new Set((board.walls || []).map(([a, b]) => wallKey(a, b))),
    cells: Array(9).fill(null), hands: [hands[0].slice(), hands[1].slice()],
    turn: first, first, placed: 0, concords: [], vows: rules.vow ? vows : null, keep: keep || NO_KEEP, grown,
    open: ground.filter(g => g !== 'void').length, law,
  };
  for (const [i, id, owner] of laid || []) { const def = hatch(id); s.cells[i] = { id, def, owner, from: owner, v: def.values.slice(), shield: !!rules.abilities && def.ability === 'bulwark', silent: false, age: 0, late: false, lit: 0, ward: false, mate: -1 }; s.placed++; } // a lesson starts with cards already down
  if (law) LAWS[law].setup(s, (id, i, owner) => { const def = CARD[id]; s.cells[i] = { id, def, owner, from: owner, v: def.values.slice(), shield: false, silent: false, age: 0, late: false, lit: 0, ward: false, mate: -1, giant: true }; s.open--; }); // a guardian already stands on the board
  return s;
}

/** A card's numbers as its player brought it to this table: printed, and whatever its ranks have changed. */
export const valuesIn = (s, who, id) => { const v = CARD[id].values, g = s.grown?.[who]?.[id]; return g ? [clamp(v[0] + g[0]), clamp(v[1] + g[1]), clamp(v[2] + g[2]), clamp(v[3] + g[3])] : v.slice(); };
export const vowable = (ground, c) => Number.isInteger(c) && c >= 0 && c < 9 && ground[c] !== 'void';
export const vowKept = (s, p) => !!s.vows && s.cells[s.vows[p]]?.owner === p;

export function clone(s) {
  const cells = new Array(9);
  for (let i = 0; i < 9; i++) {
    const c = s.cells[i];
    cells[i] = c && { id: c.id, def: c.def, owner: c.owner, from: c.from, v: [c.v[0], c.v[1], c.v[2], c.v[3]], shield: c.shield, silent: c.silent, age: c.age, late: c.late, lit: c.lit, ward: c.ward, mate: c.mate, giant: c.giant, seed: c.seed };
  }
  return { rules: s.rules, ground: s.ground, walls: s.walls, cells, hands: [s.hands[0].slice(), s.hands[1].slice()], turn: s.turn, first: s.first, placed: s.placed, concords: s.concords, open: s.open, vows: s.vows, keep: s.keep, law: s.law, grown: s.grown };
}

/** Same faction, where a bred card counts as both of its parents' factions. */
export const kin = (a, b) => a.faction !== 'none' && (a.faction === b.faction || a.faction === b.faction2 || (!!a.faction2 && (a.faction2 === b.faction || a.faction2 === b.faction2)));
const active = (s, c, name) => s.rules.abilities && !c.silent && c.def.ability === name;

/** Whole-card modifier from standing conditions, itemised when `why` is supplied. */
export function modifier(s, i, why) {
  const c = s.cells[i], r = s.rules;
  let m = 0;
  if (r.resonance) {
    const g = s.ground[i];
    if (g && ELEMENTS[g]) {
      if (g === c.def.element) { m++; why?.push(['Resonance', 1]); }
      else if (ELEMENTS[g].opposes === c.def.element) { if (has(s, c.owner, 'glass')) { m++; why?.push(['Tide Glass', 1]); } else { m--; why?.push(['Opposed ground', -1]); } }
    }
  }
  if (c.lit) { m++; why?.push([c.lit === 1 ? 'Trimmed Wick' : 'Dusk Candle', 1]); }
  if (c.late) { m++; why?.push(['Long Dusk', 1]); }
  if (r.kinship || r.abilities) {
    let near = false, dread = 0;
    for (let d = 0; d < 4; d++) {
      const j = NEIGHBOUR[i][d];
      const n = j >= 0 ? s.cells[j] : null;
      if (!n) continue;
      if (n.owner === c.owner) { if (kin(c.def, n.def)) near = true; }
      else if (active(s, n, 'dread')) dread++;
    }
    if (r.kinship && near) { m++; why?.push(['Kinship', 1]); }
    if (dread && !has(s, c.owner, 'glove')) { m -= dread; why?.push(['Dread', -dread]); }
  }
  return m;
}
/** The number shown on a card's side right now. The UI displays exactly this. */
export const sideValue = (s, i, d) => clamp(s.cells[i].v[d] + modifier(s, i));
export function sideValues(s, i) { const m = modifier(s, i), v = s.cells[i].v; return [clamp(v[0] + m), clamp(v[1] + m), clamp(v[2] + m), clamp(v[3] + m)]; }

/** Compare one attack. Returns 'ten' | 'higher' | null. */
export function compare(rules, attack, defend, level = false) {
  if (rules.converge && attack + defend === 10) return 'ten';
  if (rules.eclipse ? attack < defend : attack > defend) return 'higher';
  if (level && attack === defend) return 'level';
  return null;
}

export const isOver = s => s.placed >= s.open || s.hands[s.turn].length === 0;
export function legalMoves(s) {
  const out = [];
  if (isOver(s)) return out;
  const h = s.hands[s.turn];
  for (let i = 0; i < 9; i++) if (!s.cells[i] && s.ground[i] !== 'void') for (let k = 0; k < h.length; k++) out.push({ card: h[k], cell: i });
  return out;
}
export function isLegal(s, m) {
  return !isOver(s) && Number.isInteger(m.cell) && m.cell >= 0 && m.cell < 9 && !s.cells[m.cell] && s.ground[m.cell] !== 'void' && s.hands[s.turn].includes(m.card);
}
/** Cards on the board you own, plus cards still in your hand; once the board is full, plus one for a kept vow. */
export function score(s) {
  const t = [s.hands[0].length, s.hands[1].length];
  for (const c of s.cells) if (c) t[c.owner]++;
  if (s.vows && isOver(s)) for (const p of [0, 1]) if (vowKept(s, p)) t[p]++;
  return t;
}
/** 0 or 1 for the winner, null while play continues. On level scores the match goes to THE HEART: whoever owns
 *  the centre cell. -1 (a draw) is only possible when a custom board voids the centre. See docs/BALANCE.md. */
export function winner(s) {
  if (!isOver(s)) return null;
  const [a, b] = score(s);
  if (a !== b) return a > b ? 0 : 1;
  return s.cells[4] ? s.cells[4].owner : -1;
}

const loose = g => !g || !!ELEMENTS[g]; // elements drift; ice, void and caldera stay put
const bump = (c, n) => { for (let d = 0; d < 4; d++) c.v[d] = clamp(c.v[d] + n); };
const rotate = c => { c.v = [c.v[3], c.v[0], c.v[1], c.v[2]]; };

/** Change ownership of cell j, honouring shields. Returns true if captured. */
function take(s, j, to, info, log) {
  const c = s.cells[j];
  if (c.shield && !c.silent && s.rules.abilities && info.how !== 'ten') { // nothing holds against the Law of Ten
    c.shield = false;
    log?.push({ t: 'shield', cell: j, ...info });
    return false;
  }
  if (c.ward && info.how !== 'ten') { c.ward = false; log?.push({ t: 'ward', cell: j, ...info }); return false; }
  const from = c.owner;
  c.owner = to;
  log?.push({ t: 'capture', cell: j, to, ...info });
  if (c.mate >= 0 && s.cells[c.mate].owner === from) { s.cells[c.mate].owner = to; log?.push({ t: 'capture', cell: c.mate, to, by: info.by, how: 'seam', at: 0, df: 0, depth: info.depth }); } // a fused pair falls together
  if (active(s, c, 'martyr')) {
    for (let d = 0; d < 4; d++) {
      const k = NEIGHBOUR[j][d], n = k >= 0 && s.cells[k];
      if (n && n.owner === from) { bump(n, 1); log?.push({ t: 'boost', cell: k, by: j, why: 'Martyr' }); }
    }
  }
  return true;
}

/** The card on cell i attacks everything it touches. Used by a card as it is placed, and by a guardian as it arrives. */
function strike(s, i, log) {
  // Battle: all four comparisons use the same snapshot, then resolve together.
  const me1 = s.cells[i], me = me1.owner, foe = 1 - me, def = me1.def, R = s.rules, strikers = [], near = []; for (let d = 0; d < 4; d++) { const j = NEIGHBOUR[i][d]; if (j >= 0 && s.cells[j]) near.push([d, j]); }
  if (s.ground[i] !== 'ice' || has(s, me, 'nails')) {
    const surge = active(s, me1, 'surge') ? (R.eclipse ? -1 : 1) : 0;
    const mine = sideValues(s, i), hits = [];
    let answered = null;
    const level = has(s, me, 'lens') && def.rarity === 'common', far = []; // Reach: past one empty cell, in a straight line
    if (active(s, me1, 'reach')) for (let d = 0; d < 4; d++) { const a = NEIGHBOUR[i][d], b = a >= 0 && !s.cells[a] && s.ground[a] !== 'void' ? NEIGHBOUR[a][d] : -1; if (b >= 0 && s.cells[b] && !s.walls.has(wallKey(i, a)) && !s.walls.has(wallKey(a, b))) far.push([d, b]); }
    for (const [d, j] of far.length ? [...near, ...far] : near) {
      const n = s.cells[j];
      if (n.owner !== foe || s.walls.has(wallKey(i, j))) continue;
      const at = clamp(mine[d] + surge), df = sideValue(s, j, opposite(d)), how = compare(R, at, df, level);
      if (how) hits.push([j, how, at, df, d]);
      else if (active(s, n, 'riposte') && (R.eclipse ? df < at : df > at)) NEIGHBOUR[i][d] === j && (answered ??= { j, at: df, df: at });
    }
    let won = 0; for (const [j, how, at, df, d] of hits) if (s.cells[j].owner === foe && take(s, j, me, { by: i, how, at, df, dir: d, depth: 0 }, log)) { won++; if (how === 'ten') strikers.push([j, 1]); }
    if (won && active(s, me1, 'tithe')) { bump(me1, won); log?.push({ t: 'boost', cell: i, by: i, why: 'Tithe', n: won }); }
    if (answered) take(s, i, foe, { by: answered.j, how: 'riposte', at: answered.at, df: answered.df, depth: 0 }, log);
  }

  // Chain: each card taken by the Law of Ten strikes onward once, breadth first.
  if (R.chain) {
    const struck = new Set([i]);
    while (strikers.length) {
      const [k, depth] = strikers.shift();
      if (struck.has(k) || s.cells[k].owner !== me) continue;
      struck.add(k);
      for (let d = 0; d < 4; d++) {
        const j = NEIGHBOUR[k][d], n = j >= 0 && s.cells[j];
        if (!n || n.owner !== foe || s.walls.has(wallKey(k, j))) continue;
        const at = sideValue(s, k, d), df = sideValue(s, j, opposite(d)), how = compare(R, at, df);
        if (how && take(s, j, me, { by: k, how, at, df, dir: d, depth }, log)) strikers.push([j, depth + 1]);
      }
    }
  }
}

/**
 * Resolve one placement. Returns a NEW state; the input is never mutated.
 * Order: place > silence > attune > gyre > rally > concord > fusion > battle > riposte > chain > end of turn > a guardian’s law, if there is one.
 */
export function play(s0, move, log) {
  if (!isLegal(s0, move)) throw new Error(`Illegal move: ${move.card} to cell ${move.cell}`);
  const s = clone(s0), me = s.turn, foe = 1 - me, i = move.cell, R = s.rules;
  s.hands[me].splice(s.hands[me].indexOf(move.card), 1);
  const def = CARD[move.card];
  const me1 = s.cells[i] = { id: def.id, def, owner: me, from: me, v: valuesIn(s, me, def.id), shield: !!R.abilities && def.ability === 'bulwark', silent: false, age: 0, late: !!R.dusk && s.placed >= s.open - 4,
    lit: has(s, me, 'wick') && s.placed < 2 ? 1 : has(s, me, 'candle') && s.placed >= s.open - 2 ? 2 : 0, ward: has(s, me, 'buckle') && s.placed < 2, mate: -1, seed: (has(s, me, 'seed') || has(s, me, 'pilot')) && s.placed < 2 };
  s.placed++;
  log?.push({ t: 'place', cell: i, card: def.id, owner: me });
  const near = [];
  for (let d = 0; d < 4; d++) { const j = NEIGHBOUR[i][d]; if (j >= 0 && s.cells[j]) near.push([d, j]); }

  if (R.abilities) {
    const a = def.ability;
    if (a === 'silence') for (const [, j] of near) { const n = s.cells[j]; if (n.owner === foe && n.def.ability && !n.silent && !has(s, foe, 'nails')) { n.silent = true; log?.push({ t: 'silence', cell: j, by: i }); } }
    if (a === 'attune') { s.ground = s.ground.slice(); s.ground[i] = def.element; log?.push({ t: 'attune', cell: i, element: def.element }); }
    if (a === 'gyre') for (const [, j] of near) if (s.cells[j].owner === foe && !has(s, foe, 'vane')) { rotate(s.cells[j]); log?.push({ t: 'turn', cell: j, by: i }); }
    if (a === 'rally') for (const [, j] of near) if (s.cells[j].owner === me) { bump(s.cells[j], 1); log?.push({ t: 'boost', cell: j, by: i, why: 'Rally' }); }
  }
  if (R.concord) for (const [, j] of near) {
    const n = s.cells[j], key = n.owner === me && CONCORD_KEY[def.id + '+' + n.id];
    if (key && !s.concords.includes(key)) {
      s.concords = [...s.concords, key];
      bump(me1, 1); bump(n, 1);
      log?.push({ t: 'concord', cell: i, by: j, key });
    }
    // A child of such a pair knows both its parents. Matches begun before this was so carry `true` in place of 2, and replay as they were played.
    const kid = R.concord === 2 && n.owner === me && (def.born && def.bred.includes(n.id) ? def : n.def.born && n.def.bred.includes(def.id) ? n.def : null);
    if (kid && !s.concords.includes(kid.born + '~')) { s.concords = [...s.concords, kid.born + '~']; bump(me1, 1); bump(n, 1); log?.push({ t: 'kin', cell: i, by: j, key: kid.born }); }
  }

  // Fusion: touching one of your own at exactly ten makes the two one creature. The first unfused neighbour, clockwise from north.
  if (R.fuse) for (const [d, j] of near) {
    const n = s.cells[j]; if (n.owner !== me || n.mate >= 0 || s.walls.has(wallKey(i, j)) || sideValue(s, i, d) + sideValue(s, j, opposite(d)) !== 10) continue;
    me1.mate = j; n.mate = i; const up = R.eclipse ? -1 : 1; bump(me1, up); bump(n, up); log?.push({ t: 'fuse', cell: i, by: j, dir: d, n: up }); break;
  }

  strike(s, i, log);

  // End of turn.
  for (let k = 0; k < 9; k++) if (s.ground[k] === 'caldera' && s.cells[k] && !has(s, s.cells[k].owner, 'glove')) { bump(s.cells[k], -1); log?.push({ t: 'burn', cell: k }); }
  if (R.storm && (s.placed === 3 || s.placed === 6)) { for (const c of s.cells) if (c && !has(s, c.owner, 'vane')) rotate(c); log?.push({ t: 'storm' }); }
  if (R.drift && s.placed % 2 === 0) {
    const g = s.ground.slice(), ring = RING.filter(c => loose(g[c]));
    ring.forEach((c, k) => { g[ring[(k + 1) % ring.length]] = s.ground[c]; });
    s.ground = g; log?.push({ t: 'drift' });
  }
  if (has(s, me, 'seed') && (s.placed + (me === s.first ? 1 : 0)) >> 1 === 2) { // Grove Seed: as your second card goes down, your first gets up and walks one cell on
    const a = s.cells.findIndex(c => c && c.seed && c.owner === me && c.from === me && c.mate < 0), r = RING.indexOf(a), b = r < 0 ? -1 : RING[(r + 1) % 8];
    if (b >= 0 && !s.cells[b] && s.ground[b] !== 'void' && !s.walls.has(wallKey(a, b))) { s.cells[b] = s.cells[a]; s.cells[a] = null; log?.push({ t: 'walk', cell: b, from: a, owner: me, seed: true }); bump(s.cells[b], 1); log?.push({ t: 'boost', cell: b, by: b, why: 'Grove Seed' }); strike(s, b, log); }
  }
  if (has(s, me, 'pilot') && (s.placed + (me === s.first ? 1 : 0)) >> 1 === 3) { // Pilot Flame: as your third card goes down, your first strikes again, if it is still yours
    const a = s.cells.findIndex(c => c && c.seed && c.owner === me && c.from === me); if (a >= 0) { log?.push({ t: 'flare', cell: a, owner: me }); strike(s, a, log); }
  }
  if (has(s, me, 'ring') && (s.placed + (me === s.first ? 1 : 0)) >> 1 === 2 && turnEdge(s)) log?.push({ t: 'haul', cell: -1, owner: me }); // The Eighth Ring: as your second card goes down, the edge turns once
  if (has(s, me, 'rivet') && (s.placed + (me === s.first ? 1 : 0)) >> 1 === 3 && me1.mate < 0) { // Hot Rivet: as your third card goes down, it is joined to one of your own beside it
    const a = s.cells.indexOf(me1); for (let d = 0; d < 4; d++) { const j = NEIGHBOUR[a][d], n = j >= 0 && s.cells[j]; if (!n || n.owner !== me || me1.owner !== me || n.mate >= 0 || s.walls.has(wallKey(a, j))) continue; me1.mate = j; n.mate = a; bump(me1, 2); bump(n, 2); log?.push({ t: 'fuse', cell: a, by: j, dir: d, n: 2, why: 'rivet' }); break; }
  }
  if (s.law) LAWS[s.law].after(s, log, k => strike(s, k, log), bump, s.cells.indexOf(me1)); // the card just played, wherever it lies by now
  s.turn = foe;
  if (R.abilities) for (let k = 0; k < 9; k++) {
    const c = s.cells[k];
    if (c && c.owner === foe && c.age < 2 && active(s, c, 'ripen')) { c.age++; bump(c, 1); log?.push({ t: 'boost', cell: k, by: k, why: 'Ripen' }); }
  }
  return s;
}

export const handWeight = ids => ids.reduce((n, id) => n + (hatch(id) ? RARITIES[CARD[id].rarity].weight : 0), 0);
/** Returns a list of problems; an empty list means the hand is legal. */
export function validateHand(ids, { owned, limit = WEIGHT_LIMIT, only } = {}) {
  const e = [];
  if (ids.length !== HAND_SIZE) e.push(`A hand is ${HAND_SIZE} cards; this one has ${ids.length}.`);
  if (new Set(ids).size !== ids.length) e.push('Each card can appear only once.');
  const bad = ids.filter(id => !hatch(id));
  if (bad.length) e.push(`Unknown card: ${bad.join(', ')}.`);
  if (owned && ids.some(id => CARD[id] && !owned.includes(id))) e.push('You do not own every card in this hand.');
  const w = handWeight(ids);
  if (w > limit) e.push(`This hand weighs ${w}. The limit is ${limit}.`);
  if (only && ids.some(id => CARD[id] && !only(CARD[id]))) e.push('This contest does not allow every card in this hand.');
  return e;
}

/** Rebuild a match by replaying recorded moves through the rules. Throws if any move is illegal. */
export function replay(cfg, moves) {
  let s = createMatch(cfg);
  for (const m of moves) s = play(s, m);
  return s;
}

// LABORATORY FORK of src/engine/rules.js with the experimental mechanics of Part 2. Never imported by the game.
// Kept so the measurements in docs/MECHANICS.md can be repeated. Winners were rewritten into the real engine.
// THE RULES ENGINE: the single source of truth.
// Pure and deterministic. The UI, the AI, the simulator, puzzles and replays all go through play().
import { NEIGHBOUR, ELEMENTS, HAND_SIZE, WEIGHT_LIMIT, RARITIES, opposite } from '../../src/engine/constants.js';
import { CARD, CONCORD_KEY } from '../../src/data/cards.js';

const clamp = v => (v < 1 ? 1 : v > 9 ? 9 : v);
export const EMPTY_BOARD = { cells: Array(9).fill(null), walls: [] };
const wallKey = (a, b) => (a < b ? a * 9 + b : b * 9 + a);

/**
 * @param {{hands:[string[],string[]], rules?:object, board?:object, first?:0|1}} cfg
 * State shape: cells[i] = null | { id, def, owner, from, v:[N,E,S,W], shield, silent, age, late }
 */
export function createMatch({ hands, rules = {}, board = EMPTY_BOARD, first = 0 }) {
  for (const h of hands) for (const id of h) if (!CARD[id]) throw new Error(`Unknown card: ${id}`);
  const ground = board.cells.slice();
  return {
    rules, ground, walls: new Set((board.walls || []).map(([a, b]) => wallKey(a, b))),
    cells: Array(9).fill(null), hands: [hands[0].slice(), hands[1].slice()],
    turn: first, first, placed: 0, concords: [], once: [true, true], truce: false, vow: null,
    open: ground.filter(g => g !== 'void').length,
  };
}

export function clone(s) {
  const cells = new Array(9);
  for (let i = 0; i < 9; i++) {
    const c = s.cells[i];
    cells[i] = c && { id: c.id, def: c.def, owner: c.owner, from: c.from, v: [c.v[0], c.v[1], c.v[2], c.v[3]], shield: c.shield, silent: c.silent, age: c.age, late: c.late, worn: c.worn, sat: c.sat };
  }
  return { rules: s.rules, ground: s.ground, walls: s.walls, cells, hands: [s.hands[0].slice(), s.hands[1].slice()], turn: s.turn, first: s.first, placed: s.placed, concords: s.concords, open: s.open, once: [s.once[0], s.once[1]], truce: s.truce, vow: s.vow };
}

const active = (s, c, name) => s.rules.abilities && !c.silent && c.def.ability === name;

/** Whole-card modifier from standing conditions, itemised when `why` is supplied. */
export function modifier(s, i, why) {
  const c = s.cells[i], r = s.rules;
  let m = 0;
  if (r.resonance) {
    const g = s.ground[i];
    if (g && ELEMENTS[g]) {
      if (g === c.def.element) { m++; why?.push(['Resonance', 1]); }
      else if (ELEMENTS[g].opposes === c.def.element) { m--; why?.push(['Opposed ground', -1]); }
    }
  }
  if (r.vantage && (i & 1)) m++;
  if (c.late) { m++; why?.push(['Long Dusk', 1]); }
  if (r.kinship || r.abilities) {
    let kin = false, dread = 0;
    for (let d = 0; d < 4; d++) {
      const j = NEIGHBOUR[i][d];
      const n = j >= 0 ? s.cells[j] : null;
      if (!n) continue;
      if (n.owner === c.owner) { if (n.def.faction === c.def.faction && c.def.faction !== 'none') kin = true; }
      else if (active(s, n, 'dread')) dread++;
    }
    if (r.kinship && kin) { m++; why?.push(['Kinship', 1]); }
    if (dread) { m -= dread; why?.push(['Dread', -dread]); }
  }
  return m;
}
/** The number shown on a card's side right now. The UI displays exactly this. */
export const sideValue = (s, i, d) => clamp(s.cells[i].v[d] + modifier(s, i));
export function sideValues(s, i) { const m = modifier(s, i), v = s.cells[i].v; return [clamp(v[0] + m), clamp(v[1] + m), clamp(v[2] + m), clamp(v[3] + m)]; }

/** Compare one attack. Returns 'ten' | 'higher' | null. */
export function compare(rules, attack, defend) {
  if (rules.converge && attack + defend === 10) return 'ten';
  if (rules.eclipse ? attack < defend : attack > defend) return 'higher';
  return null;
}

export const isOver = s => s.placed >= s.open || s.hands[s.turn].length === 0;
export function legalMoves(s) {
  const out = [];
  if (isOver(s)) return out;
  const h = s.hands[s.turn];
  for (let i = 0; i < 9; i++) if (!s.cells[i] && s.ground[i] !== 'void') for (let k = 0; k < h.length; k++) out.push({ card: h[k], cell: i });
  const R = s.rules, power = s.once[s.turn] && s.placed >= 2;
  if (power && R.turn && (R.turn === true || s.placed < R.turn)) for (const m of out.slice()) for (let r = 1; r < 4; r++) out.push({ ...m, rot: r });
  if (power && R.rift && s.open - s.placed > 2) for (const m of out.slice()) for (const j of NEIGHBOUR[m.cell]) if (j >= 0 && !s.cells[j] && s.ground[j] !== 'void') out.push({ ...m, seal: j });
  if (power && R.truce) for (const m of out.slice()) out.push({ ...m, truce: true });
  if (power && R.offering) for (let i = 0; i < 9; i++) if (s.cells[i]?.owner === s.turn) for (const card of h) out.push({ card, cell: i, over: true });
  return out;
}
export function isLegal(s, m) {
  return !isOver(s) && Number.isInteger(m.cell) && m.cell >= 0 && m.cell < 9 && (m.over ? s.cells[m.cell]?.owner === s.turn : !s.cells[m.cell]) && s.ground[m.cell] !== 'void' && s.hands[s.turn].includes(m.card);
}
/** Cards on the board you own, plus cards still in your hand. Always totals both hands. */
export function score(s) {
  const t = [s.hands[0].length, s.hands[1].length];
  for (const c of s.cells) if (c) t[c.owner]++;
  if (s.rules.vow && s.vow && isOver(s)) for (const p of [0, 1]) if (s.cells[s.vow[p]]?.owner === p) t[p]++;
  return t;
}
/** 0 or 1 for the winner, null while play continues. On 5-5 the match goes to THE HEART: whoever owns
 *  the centre cell. -1 (a draw) is only possible when a custom board voids the centre. See docs/BALANCE.md. */
export function winner(s) {
  if (!isOver(s)) return null;
  const [a, b] = score(s);
  if (a !== b) return a > b ? 0 : 1;
  return s.cells[4] ? s.cells[4].owner : -1;
}

const bump = (c, n) => { for (let d = 0; d < 4; d++) c.v[d] = clamp(c.v[d] + n); };
const rotate = c => { c.v = [c.v[3], c.v[0], c.v[1], c.v[2]]; };

/** Change ownership of cell j, honouring shields. Returns true if captured. */
function take(s, j, to, info, log) {
  const c = s.cells[j];
  if (c.shield && !c.silent && s.rules.abilities) {
    c.shield = false;
    log?.push({ t: 'shield', cell: j, ...info });
    return false;
  }
  if (s.rules.siege && info.how !== 'ten' && !c.worn) { c.worn = true; return false; }
  const from = c.owner;
  c.owner = to;
  log?.push({ t: 'capture', cell: j, to, ...info });
  if (active(s, c, 'martyr')) {
    for (let d = 0; d < 4; d++) {
      const k = NEIGHBOUR[j][d], n = k >= 0 && s.cells[k];
      if (n && n.owner === from) { bump(n, 1); log?.push({ t: 'boost', cell: k, by: j, why: 'Martyr' }); }
    }
  }
  return true;
}

/**
 * Resolve one placement. Returns a NEW state; the input is never mutated.
 * Order: place > silence > attune > gyre > rally > concord > battle > riposte > chain > end of turn.
 */
export function play(s0, move, log) {
  if (!isLegal(s0, move)) throw new Error(`Illegal move: ${move.card} to cell ${move.cell}`);
  const s = clone(s0), me = s.turn, foe = 1 - me, i = move.cell, R = s.rules;
  s.hands[me].splice(s.hands[me].indexOf(move.card), 1);
  const def = CARD[move.card];
  const me1 = s.cells[i] = { id: def.id, def, owner: me, from: me, v: def.values.slice(), shield: !!R.abilities && def.ability === 'bulwark', silent: false, age: 0, late: !!R.dusk && s.placed >= s.open - 3 };
  if (move.over) s.placed--;
  if (move.rot || move.seal !== undefined || move.over || move.truce) s.once[me] = false;
  const barred = s.truce; s.truce = !!move.truce;
  if (move.seal !== undefined) { s.ground = s.ground.slice(); s.ground[move.seal] = 'void'; s.open--; }
  for (let q = 0; q < (move.rot || 0); q++) me1.v = [me1.v[3], me1.v[0], me1.v[1], me1.v[2]];
  s.placed++;
  log?.push({ t: 'place', cell: i, card: def.id, owner: me });
  const near = [];
  for (let d = 0; d < 4; d++) { const j = NEIGHBOUR[i][d]; if (j >= 0 && s.cells[j]) near.push([d, j]); }

  if (R.abilities) {
    const a = def.ability;
    if (a === 'silence') for (const [, j] of near) { const n = s.cells[j]; if (n.owner === foe && n.def.ability && !n.silent) { n.silent = true; log?.push({ t: 'silence', cell: j, by: i }); } }
    if (a === 'attune') { s.ground = s.ground.slice(); s.ground[i] = def.element; log?.push({ t: 'attune', cell: i, element: def.element }); }
    if (a === 'gyre') for (const [, j] of near) if (s.cells[j].owner === foe) { rotate(s.cells[j]); log?.push({ t: 'turn', cell: j, by: i }); }
    if (a === 'rally') for (const [, j] of near) if (s.cells[j].owner === me) { bump(s.cells[j], 1); log?.push({ t: 'boost', cell: j, by: i, why: 'Rally' }); }
  }
  if (R.concord) for (const [, j] of near) {
    const n = s.cells[j], key = n.owner === me && CONCORD_KEY[def.id + '+' + n.id];
    if (key && !s.concords.includes(key)) {
      s.concords = [...s.concords, key];
      bump(me1, 1); bump(n, 1);
      log?.push({ t: 'concord', cell: i, by: j, key });
    }
  }

  // Battle: all four comparisons use the same snapshot, then resolve together.
  const strikers = [];
  if (s.ground[i] !== 'ice' && !barred) {
    const surge = active(s, me1, 'surge') ? (R.eclipse ? -1 : 1) : 0;
    const mine = sideValues(s, i), hits = [];
    let answered = null;
    for (const [d, j] of near) {
      const n = s.cells[j];
      if (n.owner !== foe || s.walls.has(wallKey(i, j))) continue;
      const at = clamp(mine[d] + surge), df = sideValue(s, j, opposite(d)), how = compare(R, at, df);
      if (how) hits.push([j, how, at, df, d]);
      else if (active(s, n, 'riposte') && (R.eclipse ? df < at : df > at)) answered ??= { j, at: df, df: at };
    }
    for (const [j, how, at, df, d] of hits) if (take(s, j, me, { by: i, how, at, df, dir: d, depth: 0 }, log) && how === 'ten') strikers.push([j, 1]);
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

  // End of turn.
  for (let k = 0; k < 9; k++) if (s.ground[k] === 'caldera' && s.cells[k]) { bump(s.cells[k], -1); log?.push({ t: 'burn', cell: k }); }
  if (R.storm && (s.placed === 3 || s.placed === 6)) { for (const c of s.cells) if (c) rotate(c); log?.push({ t: 'storm' }); }
  if (R.wander && s.placed % 2 === 0) { const ring = [0, 1, 2, 5, 8, 7, 6, 3], g = s.ground.slice(); ring.forEach((c, k) => { g[ring[(k + 1) % 8]] = s.ground[c]; }); s.ground = g; }
  s.turn = foe;
  if (R.settle) for (const c of s.cells) if (c && c.owner === foe) { c.sat = (c.sat || 0) + 1; if (c.sat === 2) bump(c, 1); }
  if (R.abilities) for (let k = 0; k < 9; k++) {
    const c = s.cells[k];
    if (c && c.owner === foe && c.age < 2 && active(s, c, 'ripen')) { c.age++; bump(c, 1); log?.push({ t: 'boost', cell: k, by: k, why: 'Ripen' }); }
  }
  return s;
}

export const handWeight = ids => ids.reduce((n, id) => n + (CARD[id] ? RARITIES[CARD[id].rarity].weight : 0), 0);
/** Returns a list of problems; an empty list means the hand is legal. */
export function validateHand(ids, { owned, limit = WEIGHT_LIMIT, only } = {}) {
  const e = [];
  if (ids.length !== HAND_SIZE) e.push(`A hand is ${HAND_SIZE} cards; this one has ${ids.length}.`);
  if (new Set(ids).size !== ids.length) e.push('Each card can appear only once.');
  const bad = ids.filter(id => !CARD[id]);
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

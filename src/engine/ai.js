// Opponents. They search by calling the same play() the player uses, and see only what view() allows.
import { play, legalMoves, isOver, score, winner, sideValues, compare, handWeight, clone, vowable, vowKept, valuesIn } from './rules.js';
import { NEIGHBOUR, WEIGHT_LIMIT, opposite, RARITIES, ELEMENTS } from './constants.js';
import { CARDS, CARD } from '../data/cards.js';
import { rng } from './rng.js';

/**
 * Styles change what an opponent values; `depth`, `solve` and `slip` change how well it plays.
 * depth: plies searched. solve: exact search once this many cells remain. It is odd at every level: an even
 * number always falls on the second player's turn and handed them up to 70% of games (docs/AUDIT.md). slip: how loosely it picks among good moves.
 */
export const STYLES = { // keen: read attackers with their ground and abilities. Weights measured in docs/AI.md.
  balanced: { capture: 1, exposure: 1.2, sting: 0.7, keen: 1 },
  aggressive: { capture: 1.2, exposure: 0.5, sting: 1.1, keen: 1 },
  defensive: { capture: 0.85, exposure: 1.6, sting: 0.2, keen: 1 },
  planner: { capture: 1, exposure: 1.3, sting: 0.8, keen: 1, tempo: 0.2 },
  opportunist: { capture: 1.1, exposure: 0.8, sting: 1.2, keen: 1 },
  elemental: { capture: 1, exposure: 1.1, sting: 0.6, keen: 1, ground: 0.4 },
};
/** What each of them likes, over and above winning: [what a watchful player would notice, how much a move pleases them]. It settles which of several good moves they make, and never throws a won game.
 *  Only asked for with `taste`, so that the day's table, whose matches have to come out the same for everybody, is played as it always was. */
export const TASTES = {
  balanced: ['Likes to hold the middle.', (s, m) => (m.cell === 4 ? 1 : 0)],
  aggressive: ['Takes whatever is on offer, and minds the gaps later.', (s, m, took) => 0.5 * took.length],
  defensive: ['Sits in the corners and lets you come.', (s, m) => (m.cell === 4 ? -0.8 : m.cell % 2 ? 0 : 0.8)],
  planner: ['Keeps the best card for last.', (s, m) => 0.3 * (Math.max(...s.hands[s.turn].map(heavy)) - heavy(m.card))],
  opportunist: ['Waits for tens and chains.', (s, m, took) => 0.9 * took.filter(e => e.how === 'ten' || e.depth).length],
  elemental: ['Goes where the ground suits the card.', (s, m) => { const g = s.ground[m.cell], e = CARD[m.card].element; return !g ? 0 : g === e ? 1 : ELEMENTS[g]?.opposes === e ? -1 : 0; }],
};
const heavy = id => RARITIES[CARD[id].rarity].weight;
function savour(s, ranked, style, much) {
  const like = TASTES[style]?.[1]; if (!like) return; const me = s.turn;
  for (const m of ranked) { const log = []; play(s, m, log); const l = Math.max(-1.6, Math.min(1.6, like(s, m, log.filter(e => e.t === 'capture' && e.to === me)))); m.v += Math.abs(m.v) > 500 ? l * 0.2 : l * much; } // a finish already worked out is only ever tidied
  ranked.sort((a, b) => b.v - a.v);
}
export const LEVELS = {
  1: { depth: 1, solve: 1, slip: 1.1 },
  2: { depth: 1, solve: 3, slip: 0.5 },
  3: { depth: 2, solve: 5, slip: 0.5 },
  4: { depth: 3, solve: 5, slip: 0.12 },
  5: { depth: 4, solve: 7, slip: 0 },
};
const WIN = 1000;

/** Hide the rival's hand under veiled rules: only its size survives. */
export function view(state, me) {
  if (!state.rules.veiled) return state;
  const s = clone(state);
  s.hands[1 - me] = s.hands[1 - me].map(() => null);
  return s;
}

/** Heuristic value for `me`: material, how attackable each side is by the actual hands, and ground. */
export function evaluate(s, me, st) {
  const sc = score(s);
  let v = (sc[me] - sc[1 - me]) * st.capture;
  if (s.cells[4]) v += s.cells[4].owner === me ? 0.45 : -0.45; // a 5-5 finish goes to the centre
  if (s.vows) v += (vowKept(s, me) ? 0.9 : 0) - (vowKept(s, 1 - me) ? 0.9 : 0);
  for (let i = 0; i < 9; i++) {
    const c = s.cells[i];
    if (!c) continue;
    const sign = c.owner === me ? 1 : -1, vals = sideValues(s, i);
    let risk = 0, wide = 0;
    for (let d = 0; d < 4; d++) {
      const j = NEIGHBOUR[i][d];
      if (j < 0 || s.cells[j] || s.ground[j] === 'void') continue;
      const h = s.hands[1 - c.owner];
      let k = 0;
      if (st.keen) for (const id of h) { // read the attacker as it would really stand on that cell
        const a = CARD[id]; let x = valuesIn(s, 1 - c.owner, id)[opposite(d)]; const g = s.ground[j];
        if (s.rules.resonance && g) { if (g === a.element) x++; else if (ELEMENTS[g]?.opposes === a.element) x--; }
        if (s.rules.abilities) { if (a.ability === 'surge') x += s.rules.eclipse ? -1 : 1; if (c.def.ability === 'dread' && !c.silent) x--; }
        if (g !== 'ice' && !s.walls.has(i < j ? i * 9 + j : j * 9 + i) && compare(s.rules, x < 1 ? 1 : x > 9 ? 9 : x, vals[d])) k++;
      } else for (const id of h) if (compare(s.rules, (s.grown ? valuesIn(s, 1 - c.owner, id) : HV(id))[opposite(d)], vals[d])) k++;
      if (h.length) { risk = Math.max(risk, k / h.length); wide += k / h.length; }
    }
    risk = risk * 0.7 + wide * 0.2; if (st.keen && c.shield && !c.silent) risk *= 0.4;
    if (c.mate >= 0) risk *= 1.5; // losing one half loses both
    if (st.tempo) risk *= s.turn === c.owner ? 1 - st.tempo : 1 + st.tempo; // danger matters most when its owner cannot move first
    v -= sign * risk * (sign > 0 ? st.exposure : st.exposure * 0.6 + st.sting);
    if (st.ground && s.ground[i] === c.def.element) v += sign * st.ground;
  }
  return v;
}
const HV = id => CARD[id].values;

const budget = { nodes: 0, max: Infinity };
class OutOfTime extends Error {}

function order(s, moves) {
  // Cheap ordering: try placements with more occupied neighbours, then corners.
  return moves.map(m => { let k = 0; for (const j of NEIGHBOUR[m.cell]) { if (j < 0) k += 0.4; else if (s.cells[j]) k += s.cells[j].owner !== s.turn ? 2 : 0.5; } return [k, m]; })
    .sort((a, b) => b[0] - a[0]).map(x => x[1]);
}
function search(s, depth, alpha, beta, me, st) {
  if (++budget.nodes > budget.max) throw new OutOfTime();
  if (isOver(s)) { const w = winner(s), sc = score(s), d = sc[me] - sc[1 - me]; return w < 0 ? 0 : w === me ? WIN + d : -WIN + d; }
  if (depth <= 0) return evaluate(s, me, st);
  const mv = order(s, legalMoves(s));
  if (s.turn === me) {
    let b = -Infinity;
    for (const m of mv) { b = Math.max(b, search(play(s, m), depth - 1, alpha, beta, me, st)); alpha = Math.max(alpha, b); if (alpha >= beta) break; }
    return b;
  }
  let b = Infinity;
  for (const m of mv) { b = Math.min(b, search(play(s, m), depth - 1, alpha, beta, me, st)); beta = Math.min(beta, b); if (alpha >= beta) break; }
  return b;
}

/** Score every legal move exactly (full window per move) so opponents can choose with character. */
export function scoreMoves(s, { depth, style = STYLES.balanced, maxNodes = Infinity, exact = true }) {
  const me = s.turn, out = [];
  budget.nodes = 0; budget.max = maxNodes;
  let best = -Infinity;
  for (const m of order(s, legalMoves(s))) {
    const v = search(play(s, m), depth - 1, exact ? -Infinity : best - 1e-6, Infinity, me, style);
    best = Math.max(best, v);
    out.push({ ...m, v });
  }
  return out.sort((a, b) => b.v - a.v);
}
function deepen(s, depth, style, maxNodes, exact) {
  let last = null;
  for (let d = Math.min(depth, 2); d <= depth; d++) {
    try { last = scoreMoves(s, { depth: d, style, maxNodes: last ? maxNodes : Infinity, exact }); }
    catch (e) { if (!(e instanceof OutOfTime)) throw e; break; }
  }
  return last;
}

/** Imagine a legal hidden hand: cards seen in earlier matches are likelier; cards on the table are impossible. */
export function imagineHand(s, me, n, R, memory = {}) {
  const used = new Set([...s.hands[me], ...s.cells.filter(Boolean).map(c => c.id)]);
  const spent = handWeight(s.cells.filter(c => c && c.from === 1 - me).map(c => c.id));
  const pool = CARDS.filter(c => !used.has(c.id));
  for (let t = 0; t < 30; t++) {
    const hand = [];
    let w = WEIGHT_LIMIT - spent;
    while (hand.length < n) {
      const left = n - hand.length - 1;
      const ok = pool.filter(c => !hand.includes(c.id) && RARITIES[c.rarity].weight <= w - left);
      if (!ok.length) break;
      const wts = ok.map(c => 1 + 12 * (memory[c.id] || 0));
      let x = R() * wts.reduce((a, b) => a + b, 0), k = 0;
      while ((x -= wts[k]) > 0 && k < ok.length - 1) k++;
      hand.push(ok[k].id); w -= RARITIES[ok[k].rarity].weight;
    }
    if (hand.length === n) return hand;
  }
  return R.shuffle(pool.filter(c => c.rarity === 'common')).slice(0, n).map(c => c.id);
}

/**
 * Choose a move. `opts`: { level, style, seed, memory, maxNodes }
 * memory: { cardId: 0..1 } cards this opponent has personally seen the player use.
 */
export function chooseMove(state, opts = {}) {
  const me = state.turn, lv = opts.tune || LEVELS[opts.level || 3], st = typeof opts.style === 'object' ? opts.style : STYLES[opts.style] || STYLES.balanced; // tune and style objects let the arena test variants
  const R = rng((opts.seed ?? 7) * 977 + state.placed * 131);
  const left = state.open - state.placed;
  const seen = view(state, me);
  // Opening move on an empty board: a depth-2 look is enough and keeps play brisk.
  const depth = left <= lv.solve ? left : Math.min(lv.depth, left > 7 ? 2 : lv.depth);
  const maxNodes = opts.maxNodes || 160000;
  let ranked;
  if (state.rules.veiled) {
    const K = [0, 2, 4, 8, 10, 14][opts.level || 3], tally = new Map();
    for (let k = 0; k < K; k++) {
      const s = clone(seen);
      s.hands[1 - me] = imagineHand(s, me, s.hands[1 - me].length, R, opts.memory);
      const dd = left <= 4 ? left : Math.min(depth, left > 6 ? 2 : 3);
      for (const m of deepen(s, dd, st, maxNodes / K, true)) {
        const key = m.card + '@' + m.cell, t = tally.get(key) || { card: m.card, cell: m.cell, v: 0 };
        t.v += Math.max(-12, Math.min(12, m.v > 500 ? 8 + m.v - WIN : m.v < -500 ? -8 + m.v + WIN : m.v)) / K; tally.set(key, t);
      }
    }
    ranked = [...tally.values()].sort((a, b) => b.v - a.v);
  } else ranked = deepen(seen, depth, st, maxNodes, lv.slip > 0);
  // Opening theory, measured in simulation: a corner shows two sides, an edge three, the centre four.
  if (!state.placed) { for (const m of ranked) m.v += (m.cell === 4 ? -1.4 : m.cell % 2 ? -0.7 : 0); ranked.sort((a, b) => b.v - a.v); }
  if (opts.taste) savour(seen, ranked, opts.style, opts.taste === true ? 0.8 : opts.taste);
  const best = ranked[0].v;
  if (lv.slip > 0 && Math.abs(best) < 500) {
    const soft = ranked.map(m => Math.exp((m.v - best) / lv.slip));
    let x = R() * soft.reduce((a, b) => a + b, 0);
    for (let k = 0; k < ranked.length; k++) if ((x -= soft[k]) <= 0) return ranked[k];
  }
  const ties = ranked.filter(m => m.v > best - 1e-6);
  return R.pick(ties);
}

/** Name a cell to vow. `rival` is the other vow if it has already been spoken. Judged from quick sample matches. */
export function chooseVow(state, me, rival, opts = {}) {
  const R = rng((opts.seed ?? 7) * 613 + 5), n = 1 + (opts.level || 3), seen = view(state, me); let best = 4, top = -Infinity;
  for (const c of R.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8])) {
    if (!vowable(state.ground, c)) continue; let v = 0;
    for (let g = 0; g < n; g++) {
      let s = clone(seen); if (state.rules.veiled) s.hands[1 - me] = imagineHand(s, me, s.hands[1 - me].length, R, opts.memory);
      const other = rival ?? R.pick([0, 2, 4, 6, 8].filter(x => vowable(state.ground, x)).concat(c)); s.vows = me ? [other, c] : [c, other]; s.rules = { ...s.rules, veiled: false };
      while (!isOver(s)) s = play(s, chooseMove(s, { level: 1, seed: R.int(1e9) }));
      const sc = score(s); v += (winner(s) === me ? 2 : 0) + (sc[me] - sc[1 - me]) / 10;
    }
    if (v / n > top) { top = v / n; best = c; }
  }
  return best;
}

/** Exact result with best play from here (open hands): positive means the side to move wins. */
export function solve(s, maxNodes = 3e6) {
  try { const r = scoreMoves(s, { depth: s.open - s.placed, maxNodes, exact: false }); return r[0]; } catch (e) { if (e instanceof OutOfTime) return null; throw e; }
}

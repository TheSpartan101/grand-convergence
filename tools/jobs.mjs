// Simulation jobs. Each returns plain counts so chunks can be added together.
import { ORDER } from '../src/game/gentle.js';
import { rng } from '../src/engine/rng.js';
import { randomHand, run } from './simlib.mjs';
import { CARDS, CARD } from '../src/data/cards.js';
import { hatch } from '../src/engine/breed.js';
import { PEOPLE, HOLDS, START_HAND } from '../src/data/world.js';
import * as P from '../src/game/progress.js';
import { TRIALS } from '../src/data/trials.js';
import { KEEPSAKES } from '../src/data/keepsakes.js';
import { WEIGHT_LIMIT } from '../src/engine/constants.js';
import { fresh } from '../src/game/save.js';
export const FULL = { converge: true, chain: true, resonance: true, abilities: true, kinship: true, vow: true };
const EL = ['ember', 'tide', 'stone', 'gale', 'lumen', 'umbra'];
export function board(R) { const cells = Array(9).fill(null); for (const k of R.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 2)) cells[k] = R.pick(EL); return { cells, walls: [] }; }
/** Two AIs, random fair hands, chosen rules. a = side 0. */
export function duel(a, b, rules, brd, games, seed) {
  const R = rng(seed), t = { n: 0, w: 0, first: 0, heart: 0, caps: 0, lastLead: 0 };
  for (let g = 0; g < games; g++) { const first = g % 2, r = run({ hands: [randomHand(R), randomHand(R)], rules, board: brd || (rules.resonance ? board(R) : { cells: Array(9).fill(null), walls: [] }), first }, [a, b], R); t.n++; if (r.w === 0) t.w++; if (r.w === first) t.first++; if (r.sc[0] === r.sc[1]) t.heart++; }
  return t;
}
/** A player of a given level with a given hand, against a story opponent at their own table. */
export function story(npc, hand, level, games, seed) {
  const R = rng(seed), t = { n: 0, w: 0 };
  for (let g = 0; g < games; g++) { const s = fresh(); s.learnt = ORDER.concat("base", "ice", "caldera", "void", "bramble"); s.opener[npc] = g % 2; s.beat[npc] = g % PEOPLE[npc].hands.length; const m = P.storyMatch(s, npc, { hand: hand === 'fair' ? randomHand(R) : hand }); m.ai.level = PEOPLE[npc].level; const r = run(m.cfg, [{ level }, m.ai], R); t.n++; if (r.w === 0) t.w++; }
  return t;
}
/** A player against a guardian. `hand`: five cards, or a weight for random fair hands of that weight. walked counts steps, held how often the player holds the guardian at the end. */
export function trial(id, hand, level, games, seed, over = {}) {
  const R = rng(seed), T = { ...TRIALS[id], ...over }, t = { n: 0, w: 0, f: 0, fw: 0, steps: 0, hits: 0, turned: 0, held: 0 };
  for (let g = 0; g < games; g++) { const first = T.first ?? g % 2, r = run({ hands: [Array.isArray(hand) ? (Array.isArray(hand[0]) ? hand[g % hand.length] : hand) : randomHand(R, undefined, hand), T.hand], rules: T.rules, board: T.board, first, law: T.law }, [{ level }, { level: T.level }], R); t.n++; if (r.w === 0) t.w++; if (!first) { t.f++; if (r.w === 0) t.fw++; }
    let at = T.law === 'walk' ? -1 : 4, lit = -1; if (T.law !== 'walk') for (const l of r.logs) { lit = -1; for (const e of l.log) { if (e.t === 'beam') { t.steps += e.on.length; lit = e.cell; } else if (e.t === 'haul') { t.steps++; lit = 4; } else if (e.t === 'capture' && lit >= 0) t.hits++; if (e.t === 'capture' && e.cell === 4) t.turned++; } } else for (const l of r.logs) for (const e of l.log) { if (e.t === 'walk') { t.steps++; at = e.cell; } else if (e.t === 'capture' && e.by === at && at >= 0) t.hits++; else if (e.t === 'capture' && e.cell === at) t.turned++; } const c = r.s.cells.find(c => c?.giant); if (c.owner === 0) t.held++; }
  return t;
}
/** The same with a few things changed, to compare versions of a trial. */
export const trialOver = (id, hand, level, over, games, seed) => trial(id, hand, level, games, seed, over);
void CARDS; void HOLDS; void START_HAND;
/** What a keepsake is worth: side 0 carries it and gives up its weight; side 1 has the full limit and nothing. */
export function kept(id, where, games, seed) {
  const R = rng(seed), t = { n: 0, w: 0 }, H = where && HOLDS[where];
  for (let g = 0; g < games; g++) { const w = KEEPSAKES[id]?.weight || 0, r = run({ hands: [randomHand(R, undefined, WEIGHT_LIMIT - w), randomHand(R)], rules: H ? H.keeperRules || H.rules : FULL, board: H ? H.board : board(R), first: g % 2, keep: [id === 'none' ? null : id, null] }, [{ level: 3 }, { level: 3 }], R); t.n++; if (r.w === 0) t.w++; }
  return t;
}
/** Bred cards against printed ones at the same weight. `pick`: 0 random children; n: the best-shaped of n candidates, as a careful breeder would choose. */
export function bred(rarity, pick, games, seed) {
  const R = rng(seed), t = { n: 0, w: 0 }, shape = c => { const v = c.values; return Math.max(v[1] + v[2], v[2] + v[3], v[0] + v[1], v[0] + v[3]) + (c.ability ? 1.5 : 0) + v.reduce((a, b) => a + b, 0) * 0.3; };
  const child = () => { let best = null; for (let k = 0; k < Math.max(1, pick);) { const [a, b] = R.shuffle(CARDS).slice(0, 2), c = hatch(`x${1 + R.int(2)}.${a.id}.${b.id}`); if (rarity === 'woken' ? !c.ability : c.rarity !== rarity) continue; k++; if (!best || shape(c) > shape(best)) best = c; } return best; };
  for (let g = 0; g < games; g++) { const base = randomHand(R), k = rarity === 'woken' ? R.int(5) : base.findIndex(id => CARD[id].rarity === rarity); if (k < 0) { g--; continue; } let c = child(); if (rarity === 'woken') { for (let i = 0; i < 60 && c.rarity !== CARD[base[k]].rarity; i++) c = child(); if (c.rarity !== CARD[base[k]].rarity) { g--; continue; } } const mine = base.map((x, i) => (i === k ? c.id : x)); const r = run({ hands: [mine, randomHand(R)], rules: FULL, board: board(R), first: g % 2 }, [{ level: 3 }, { level: 3 }], R); t.n++; if (r.w === 0) t.w++; }
  return t;
}
/** Fusion: how often it happens, who it helps, and how often a fused pair is lost. */
export function fused(level, games, seed) {
  const R = rng(seed), t = { n: 0, first: 0, heart: 0, any: 0, pairs: 0, one: 0, oneWon: 0, lost: 0, blow: 0 };
  for (let g = 0; g < games; g++) {
    const first = g % 2, cfg = { hands: [randomHand(R), randomHand(R)], rules: { ...FULL, fuse: true }, board: board(R), first }, r = run(cfg, [{ level }, { level }], R), by = [0, 0]; t.n++; if (r.w === first) t.first++; if (r.sc[0] === r.sc[1]) t.heart++; if (Math.abs(r.sc[0] - r.sc[1]) >= 6) t.blow++;
    for (const l of r.logs) for (const e of l.log) { if (e.t === 'fuse') { by[l.who]++; t.pairs++; } if (e.how === 'seam') t.lost++; }
    if (by[0] + by[1]) t.any++; if (!!by[0] !== !!by[1]) { t.one++; if (r.w === (by[0] ? 0 : 1)) t.oneWon++; }
  }
  return t;
}

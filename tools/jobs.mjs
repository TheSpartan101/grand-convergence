// Simulation jobs. Each returns plain counts so chunks can be added together.
import { rng } from '../src/engine/rng.js';
import { randomHand, run } from './simlib.mjs';
import { CARDS } from '../src/data/cards.js';
import { PEOPLE, HOLDS, START_HAND } from '../src/data/world.js';
import * as P from '../src/game/progress.js';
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
  for (let g = 0; g < games; g++) { const s = fresh(); s.opener[npc] = g % 2; s.beat[npc] = g % PEOPLE[npc].hands.length; const m = P.storyMatch(s, npc, { hand: hand === 'fair' ? randomHand(R) : hand }); m.ai.level = PEOPLE[npc].level; const r = run(m.cfg, [{ level }, m.ai], R); t.n++; if (r.w === 0) t.w++; }
  return t;
}
void CARDS; void HOLDS; void START_HAND;
/** What a keepsake is worth: side 0 carries it and gives up its weight; side 1 has the full limit and nothing. */
export function kept(id, where, games, seed) {
  const R = rng(seed), t = { n: 0, w: 0 }, H = where && HOLDS[where];
  for (let g = 0; g < games; g++) { const w = KEEPSAKES[id]?.weight || 0, r = run({ hands: [randomHand(R, undefined, WEIGHT_LIMIT - w), randomHand(R)], rules: H ? H.keeperRules || H.rules : FULL, board: H ? H.board : board(R), first: g % 2, keep: [id === 'none' ? null : id, null] }, [{ level: 3 }, { level: 3 }], R); t.n++; if (r.w === 0) t.w++; }
  return t;
}

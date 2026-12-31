import { CARDS } from '../src/data/cards.js';
import { RARITIES, WEIGHT_LIMIT } from '../src/engine/constants.js';
import { createMatch, play, isOver, winner, score } from '../src/engine/rules.js';
import { chooseMove } from '../src/engine/ai.js';
export const PLAYABLE = CARDS;
/** A random legal hand that spends most of its weight, so rarities compete on equal terms. */
export function randomHand(R, pool = PLAYABLE, limit = WEIGHT_LIMIT, minWeight = limit - 1) {
  for (;;) {
    const h = R.shuffle(pool).slice(0, 5), w = h.reduce((n, c) => n + RARITIES[c.rarity].weight, 0);
    if (w <= limit && w >= minWeight) return h.map(c => c.id);
  }
}
export function run(cfg, ai, R) {
  let s = createMatch(cfg); const logs = [];
  while (!isOver(s)) {
    const m = chooseMove(s, { ...ai[s.turn], seed: R.int(1e9) });
    const log = []; const who = s.turn; s = play(s, m, log); logs.push({ who, m, log });
  }
  return { w: winner(s), sc: score(s), logs, s };
}

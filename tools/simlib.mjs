import { CARDS } from '../src/data/cards.js';
import { RARITIES, WEIGHT_LIMIT } from '../src/engine/constants.js';
import { createMatch, play, isOver, winner, score } from '../src/engine/rules.js';
import { chooseMove, chooseVow } from '../src/engine/ai.js';
export const PLAYABLE = CARDS;
/** A random legal hand that spends most of its weight, so rarities compete on equal terms. */
export function randomHand(R, pool = PLAYABLE, limit = WEIGHT_LIMIT, minWeight = limit - 1) {
  for (;;) {
    const h = R.shuffle(pool).slice(0, 5), w = h.reduce((n, c) => n + RARITIES[c.rarity].weight, 0);
    if (w <= limit && w >= minWeight) return h.map(c => c.id);
  }
}
export function run(cfg, ai, R) {
  if (cfg.rules.vow && !cfg.vows) { const s0 = createMatch(cfg), f = cfg.first || 0, v = [null, null]; for (const p of [1 - f, f]) v[p] = chooseVow(s0, p, v[1 - p], { level: Math.min(3, ai[p].level || 3), seed: R.int(1e9), memory: ai[p].memory }); cfg = { ...cfg, vows: v }; }
  let s = createMatch(cfg); const logs = [];
  while (!isOver(s)) {
    const m = chooseMove(s, { ...ai[s.turn], seed: R.int(1e9) });
    const log = []; const who = s.turn; s = play(s, m, log); logs.push({ who, m, log });
  }
  return { w: winner(s), sc: score(s), logs, s };
}

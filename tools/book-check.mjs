// How long does it take to fill the Book of Kin? usage: node tools/book-check.mjs [players=6] [level=3] [deep=3]
// Plays evenings with the book from the first to the last, as the game deals them, and counts.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import * as K from '../src/game/kin.js'; import * as P from '../src/game/progress.js'; import { fresh } from '../src/game/save.js'; import { CARDS } from '../src/data/cards.js'; import { STEPS } from '../src/data/steps.js';
import { createMatch, play, isOver } from '../src/engine/rules.js'; import { chooseMove } from '../src/engine/ai.js'; import { rng } from '../src/engine/rng.js';
/** One player from an empty book to a full one: what was in it after each match. */
function fill(seed, level, known = CARDS.length) {
  const R = rng(seed), s = Object.assign(fresh(), { steps: Object.keys(STEPS) }); s.known = R.shuffle(CARDS.map(c => c.id)).slice(0, known); s.owned = [...s.known]; const log = []; let won = 0;
  while (K.written(s) < K.TOTAL && log.length < 400) { const hands = K.evening(s, R), cfg = { hands, rules: { converge: true, abilities: true, chain: R() < 0.5, fuse: R() < 0.5 }, first: log.length % 2 }, m = { cfg, moves: [], kind: 'book', ai: { level: Math.min(5, 2 + Math.floor(s.seals / 3)) } }; let st = createMatch(cfg); while (!isOver(st)) { const mv = chooseMove(st, { level: st.turn ? m.ai.level : level, seed: R.int(1e6), maxNodes: 3000 }); m.moves.push(mv); st = play(st, mv); } const r = P.settle(s, m); won += r.won; log.push([K.written(s), r.wrote.length]); } return { log, won, shards: s.shards };
}
if (isMainThread) {
  const n = +(process.argv[2] || 6), level = +(process.argv[3] || 3), all = await Promise.all(Array.from({ length: n }, (_, i) => new Promise((ok, no) => { const w = new Worker(new URL(import.meta.url), { workerData: { seed: 11 + i * 97, level } }); w.on('message', ok); w.on('error', no); }))), len = all.map(a => a.log.length).sort((a, b) => a - b);
  console.log(`${n} players of level ${level}. Matches to fill the book: ${len.join(', ')}. Won ${Math.round(100 * all.reduce((t, a) => t + a.won, 0) / len.reduce((a, b) => a + b, 0))}% of them.`); for (const x of K.SEALS) console.log(String(x).padStart(10), 'after', all.map(a => a.log.findIndex(l => l[0] >= x) + 1).join(', '), 'matches'); console.log('shards earned on the way:', all.map(a => a.shards).join(', '));
} else parentPort.postMessage(fill(workerData.seed, workerData.level));

// What fusion does to a match. usage: node tools/fuse-check.mjs [games=600]
import { many, pc, moe } from './pool.mjs';
const n = +(process.argv[2] || 600), r = await many([2, 3, 4].map(l => ({ fn: 'fused', args: [l] })), n, 30);
[2, 3, 4].forEach((l, i) => { const t = r[i]; console.log(`level ${l}: ${t.n} matches (margin ${moe(50, t.n)}). Opener wins ${pc(t.first, t.n)}%. By the heart ${pc(t.heart, t.n)}%. Won by 6 or more ${pc(t.blow, t.n)}%. A pair fuses in ${pc(t.any, t.n)}%, ${(t.pairs / t.n).toFixed(2)} a match. Only one side fuses: it wins ${pc(t.oneWon, t.one)}% of ${t.one}. Pairs taken whole ${pc(t.lost, t.pairs)}%.`); });

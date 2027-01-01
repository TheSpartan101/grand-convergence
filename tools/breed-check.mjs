// Is a bred card fair for its weight? One card in a fair hand is swapped for a child of the same weight. usage: node tools/breed-check.mjs [games=300]
import { many, pc, moe } from './pool.mjs';
const n = +(process.argv[2] || 300), specs = ['common', 'uncommon', 'rare', 'legendary', 'woken'].flatMap(r => [[r, 0], [r, 25]]), r = await many(specs.map(args => ({ fn: 'bred', args })), n, 30);
console.log(`${n} matches each, margin about ${moe(50, n)} points. 50% is fair.`); specs.forEach(([a, p], i) => console.log(a.padEnd(10), (p ? `best of ${p}` : 'any child').padEnd(12), pc(r[i].w, r[i].n) + '%'));

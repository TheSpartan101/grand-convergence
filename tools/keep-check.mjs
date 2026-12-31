// What each keepsake is worth to its owner, who gives up its weight in cards. usage: node tools/keep-check.mjs [games=300]
import { many, pc, moe } from './pool.mjs';
import { KEEPSAKES } from '../src/data/keepsakes.js';
const n = +(process.argv[2] || 300), only = process.env.ONLY?.split(','), specs = [['none', null], ...Object.entries(KEEPSAKES).flatMap(([id, k]) => [[id, null], [id, k.hold]])].filter(s => !only || only.includes(s[0])); // ONLY=lens,candle checks just those
const r = await many(specs.map(args => ({ fn: 'kept', args })), n, 30);
console.log(`${n} matches each, margin about ${moe(50, n)} points. 50% means it is worth exactly the card weight it costs.`);
specs.forEach(([id, h], i) => console.log(id.padEnd(8), (h ? 'at ' + h : 'anywhere').padEnd(16), pc(r[i].w, r[i].n) + '%'));

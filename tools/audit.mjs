// Forensic measurements for docs/AUDIT.md. usage: node tools/audit.mjs [games=200]
import { many, pc, moe } from './pool.mjs';
import { FULL } from './jobs.mjs';
import { PEOPLE, HOLDS, START_HAND } from '../src/data/world.js';
import { writeFileSync } from 'node:fs';
const N = +(process.argv[2] || 200), T = Date.now(), out = {}, L = level => ({ level });
const A = [1, 2, 3, 4].map(l => ({ fn: 'duel', args: [L(l), L(l), FULL, null] })); const lad = [[2, 1], [3, 2], [4, 3], [4, 1]].map(([a, b]) => ({ fn: 'duel', args: [L(a), L(b), FULL, null] }));
const ppl = Object.keys(PEOPLE).filter(p => Object.values(HOLDS).some(h => h.people.includes(p)));
const HB = Object.keys(HOLDS).filter(h => process.argv[3] !== 'story'), hr = HB.map(h => ({ fn: 'duel', args: [L(4), L(4), HOLDS[h].keeperRules || HOLDS[h].rules, HOLDS[h].board] }));
const r = await many([...A, ...lad, ...ppl.map(p => ({ fn: 'story', args: [p, START_HAND, 3] })), ...ppl.map(p => ({ fn: 'story', args: [p, 'fair', 3] })), ...hr], N, 40);
out.firstPlayer = Object.fromEntries(r.slice(0, 4).map((x, i) => ['L' + (i + 1), pc(x.first, x.n)])); out.heart = pc(r[3].heart, r[3].n);
out.ladder = Object.fromEntries(r.slice(4, 8).map((x, i) => [['L2>L1', 'L3>L2', 'L4>L3', 'L4>L1'][i], pc(x.w, x.n)]));
out.story = Object.fromEntries(ppl.map((p, i) => [p, { level: PEOPLE[p].level, starter: pc(r[8 + i].w, r[8 + i].n), fair: pc(r[8 + ppl.length + i].w, r[8 + ppl.length + i].n) }]));
out.boards = Object.fromEntries(HB.map((h, i) => { const x = r[8 + 2 * ppl.length + i]; return [h, { first: pc(x.first, x.n), heart: pc(x.heart, x.n) }]; }));
out.games = r.reduce((a, x) => a + x.n, 0); out.marginAt50 = moe(50, N); out.seconds = Math.round((Date.now() - T) / 1000);
writeFileSync(new URL('../docs/audit.json', import.meta.url), JSON.stringify(out, null, 1)); console.log(JSON.stringify(out.firstPlayer), JSON.stringify(out.ladder), out.heart); console.table(out.story); console.table(out.boards); console.log(out.games, 'games', out.seconds, 's ±', out.marginAt50);

// What can somebody who has only just begun breed, and does it break the first region? usage: node tools/early-check.mjs [games=160]
// Breeds from the seven starting cards alone, takes the best legal hand there is after each generation, and plays it against the first region's people.
import { many, pc, moe } from './pool.mjs'; import { isMainThread } from 'node:worker_threads';
import { hatch, childId, canPair, WORTH } from '../src/engine/breed.js'; import { START_CARDS, START_HAND, HOLDS, PEOPLE } from '../src/data/world.js'; import { RARITIES, WEIGHT_LIMIT } from '../src/engine/constants.js'; import { cost } from '../src/game/nest.js';
const DIRS = ['right', 'below'], W = id => RARITIES[hatch(id).rarity].weight, power = id => { const c = hatch(id), v = c.values; return v.reduce((a, b) => a + b, 0) + (c.ability ? WORTH[c.ability] * 0.6 : 0) + Math.max(v[1] + v[2], v[2] + v[3], v[0] + v[1], v[0] + v[3]) * 0.5; };
/** Every child the cards in `l` can have. */
export const children = l => { const o = new Set(); for (const a of l) for (const b of l) if (canPair(a, b)) for (const d of DIRS) { const c = childId(a, b, d); if (hatch(c)) o.add(c); } return [...o]; };
/** The strongest five of these that weigh no more than the limit. */
export function best(l, limit = WEIGHT_LIMIT) { const by = {}; for (const id of l) (by[W(id)] ??= []).push([power(id), id]); const top = Object.entries(by).flatMap(([w, x]) => x.sort((a, b) => b[0] - a[0]).slice(0, 5).map(([p, id]) => [p, id, +w])); let out = null; const go = (i, h, w, p) => { if (h.length === 5) { if (!out || p > out.p) out = { p, w, hand: h }; return; } for (let k = i; k < top.length; k++) if (w + top[k][2] <= limit) go(k + 1, [...h, top[k][1]], w + top[k][2], p + top[k][0]); }; go(0, [], 0, 0); return out; }
if (isMainThread) {
  const n = +(process.argv[2] || 160), g1 = children(START_CARDS), one = best([...START_CARDS, ...g1]), g2 = children([...START_CARDS, ...one.hand, ...g1.sort((a, b) => power(b) - power(a)).slice(0, 40)]), two = best([...START_CARDS, ...g1, ...g2]);
  const H = [['as dealt', START_HAND], ['children', one.hand], ['grandchildren', two.hand]], foes = HOLDS.lanternquay.people;
  for (const [k, h] of H) console.log(k.padEnd(14), 'weighs', String(h.reduce((a, c) => a + W(c), 0)).padStart(2), '| costs', h.reduce((a, c) => a + (c[0] === 'x' && c[2] === '.' ? cost(c) : 0), 0), '|', h.map(c => hatch(c).name + ' ' + hatch(c).values.join('') + (hatch(c).ability ? '*' : '')).join(', '));
  const r = await many(H.flatMap(([, h]) => foes.map(f => ({ fn: 'story', args: [f, h, 3] }))), n, 20); console.log(`Wins of a middling player against ${foes.map(f => PEOPLE[f].name).join(', ')}, ${n} matches each, margin about ${moe(50, n)} points:`); H.forEach(([k], i) => console.log(k.padEnd(14), foes.map((f, j) => pc(r[i * foes.length + j].w, r[i * foes.length + j].n) + '%').join('  ')));
}

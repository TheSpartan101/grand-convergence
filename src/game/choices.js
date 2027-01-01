// A region's one decision: whether it can be made, making it, and what people say afterwards. Pure functions over the save.
import { CHOICES } from '../data/choices.js';
import { has } from './home.js';
import { add } from './life.js';
export const chosen = (s, hold) => CHOICES[hold]?.ways[s.chose[hold]] || null;
export const canChoose = (s, hold) => !!CHOICES[hold] && !chosen(s, hold) && s.turned.includes(hold);
/** Make it, for good. Returns { way, card } or null. Should you have that creature already, 60 shards come instead. */
export function choose(s, hold, k) {
  const way = canChoose(s, hold) && Object.hasOwn(CHOICES[hold].ways, k) && CHOICES[hold].ways[k]; if (!way) return null; s.chose = { ...s.chose, [hold]: k };
  if (has(s, way.gift)) { s.shards += 60; return { way, card: null }; }
  s.eggs = s.eggs.filter(e => e.id !== way.gift); s.owned.push(way.gift); if (!s.known.includes(way.gift)) s.known.push(way.gift); add(s, way.gift, { k: 'born', n: s.tally.played }); return { way, card: way.gift };
}
/** What this person has to say about it, the first time you speak to them afterwards. */
export function remark(s, hold, who) {
  const t = CHOICES[hold]?.talk[s.chose[hold]]?.[who], f = `said:${hold}:${who}`; if (!t || s.world.flags[f]) return ''; s.world.flags[f] = 1; return t;
}
/** Keep only decisions that exist. */
export function mendChoices(s) { const o = s.chose && typeof s.chose === 'object' ? s.chose : {}; s.chose = Object.fromEntries(Object.entries(o).filter(([h, k]) => typeof k === 'string' && Object.hasOwn(CHOICES, h) && Object.hasOwn(CHOICES[h].ways, k))); }

// Renown, habits, standing, motes and binding. Renown and standing are worked out from what the save already records,
// so they cannot be farmed, cannot drift out of step with the story, and older saves have them at once.
import { PEOPLE, HOLDS, HOLD_ORDER, PRICES } from '../data/world.js';
import { QUESTS } from '../data/folk.js';
import { CARD } from '../data/cards.js';
import { KEEPSAKES } from '../data/keepsakes.js';
import { RENOWN, LEVELS_AT, RANKS, PATHS, RECIPES, GIFTS, LAST_GIFT, MOTE_OF, RESET_COST } from '../data/growth.js';
import { REGIONS, CAVES } from '../world/index.js';
import { isBred } from '../engine/breed.js';
import { handWeight, validateHand } from '../engine/rules.js';
import { WEIGHT_LIMIT } from '../engine/constants.js';
import * as P from './progress.js';
import { has } from './home.js';

const count = o => Object.keys(o).length, REAL = HOLD_ORDER.filter(h => h !== 'unwritten');
/** Every source of renown as [name, how many, worth]. */
export function renownParts(s) {
  const f = Object.keys(s.world.flags), has = p => f.filter(k => k.startsWith(p)).length;
  return [['People beaten', Object.keys(s.beat).filter(n => PEOPLE[n]).reduce((a, n) => a + PEOPLE[n].level, 0), RENOWN.win], ['Crests', s.turned.filter(h => h !== 'unwritten').length, RENOWN.crest], ['Errands', Object.values(s.world.quests).filter(q => q === 'done').length, RENOWN.errand], ['Mysteries', has('myst:'), RENOWN.mystery],
    ['Chests', has('chest:'), RENOWN.chest], ['Things noticed', s.world.clues.length, RENOWN.clue], ['Places', s.world.seen.length, RENOWN.place], ['Caves', has('cave:'), RENOWN.cave], ['Puzzles in the world', has('seq:'), RENOWN.puzzle], ['Feats', s.feats.length, RENOWN.feat], ['Gauntlets', s.gauntlets.length, RENOWN.gauntlet], ['Curiosities', count(s.sites), RENOWN.site],
    ['Concords', s.concords.length, RENOWN.concord], ['Cards grown', count(s.paths), RENOWN.evolve], ['Cards bound', Object.keys(RECIPES).filter(c => s.known.includes(c)).length, RENOWN.bound], ['Cards bred, up to ten', Math.min(10, s.known.filter(isBred).length), RENOWN.bred], ['The Cup', s.cups ? 1 : 0, RENOWN.cup], ['The ending', s.ending ? 1 : 0, RENOWN.ending], ['Signs read', has('sign:'), RENOWN.sign], ['Guardians', has('trial:'), RENOWN.guardian]];
}
export const renown = s => renownParts(s).reduce((a, [, n, w]) => a + n * w, 0);
export const levelOf = r => 1 + LEVELS_AT.filter(x => r >= x).length;
export function traveller(s) { const r = renown(s), level = levelOf(r), from = LEVELS_AT[level - 2] || 0, next = LEVELS_AT[level - 1] || null; return { renown: r, level, rank: RANKS[level - 1], from, next, points: Math.max(0, level - 1 - s.habits.length) }; }
/** The level just reached, once, or 0. */
export function risen(s) { const l = levelOf(renown(s)); if (l <= s.level) return 0; s.level = l; return l; }

export const habit = (s, h) => s.habits.includes(h);
const pathOf = h => Object.values(PATHS).find(p => p.habits.includes(h));
export function canTake(s, h) { const p = pathOf(h), i = p.habits.indexOf(h); return !habit(s, h) && traveller(s).points > 0 && (i === 0 || habit(s, p.habits[i - 1])); }
export function take(s, h) { if (!canTake(s, h)) return false; s.habits.push(h); return true; }
export function unlearn(s) { if (!s.habits.length || s.shards < RESET_COST) return false; s.shards -= RESET_COST; s.habits = []; return true; }
export const price = (s, id) => Math.round(PRICES[CARD[id].rarity] * (habit(s, 'haggle') ? 0.8 : 1));

// --- standing
/** What a region has to be known for: [done, possible]. */
export function standing(s, h) {
  const H = HOLDS[h], r = REGIONS[h], w = s.world, objs = [r, ...Object.values(r.caves || {})].flatMap(a => a.spec.objs), chests = objs.filter(o => o.k === 'chest'), lore = objs.filter(o => o.k === 'lore');
  const L = [...H.people.filter(p => !PEOPLE[p].keeper).map(p => !!s.beat[p]), s.turned.includes(h), s.turned.includes(h), ...Object.keys(QUESTS).filter(q => QUESTS[q].hold === h).map(q => w.quests[q] === 'done'), ...chests.map(o => !!w.flags['chest:' + o.id]), ...lore.map(o => w.clues.includes(o.id)), ...Object.keys(r.caves || {}).map(c => !!w.flags['cave:' + c]), ...(r.puzzle ? [!!w.flags['seq:' + r.puzzle.id]] : []), ...(H.feat ? [s.feats.includes(h)] : []), ...(H.site ? [!!s.sites[H.site.id]] : [])];
  const have = L.filter(Boolean).length, of = L.length, at = [0, 3, Math.ceil(of * 0.5), Math.ceil(of * 0.85)], tier = have >= at[3] ? 3 : have >= at[2] ? 2 : have >= at[1] ? 1 : 0; return { have, of, tier, next: at[tier + 1] ?? null };
}
/** The gift a champion is holding for you, if any. Only someone who holds their crest is given one. */
export function giftFrom(s, h) {
  if (!GIFTS[h] || !s.turned.includes(h)) return null; const t = standing(s, h).tier, got = s.gifts[h] || 1, G = GIFTS[h];
  if (got < 2 && t >= 2) return { hold: h, tier: 2, keep: G.keep, text: G.trusted }; if (got < 3 && t >= 3) return { hold: h, tier: 3, card: G.card, text: G.ours };
  if (REAL.every(x => s.gifts[x] === 3) && !s.gifts.last) return { hold: h, tier: 'last', card: LAST_GIFT.card, text: LAST_GIFT.text }; return null;
}
export function acceptGift(s, g) { if (g.tier === 'last') s.gifts.last = 1; else s.gifts[g.hold] = g.tier; if (g.keep && !s.keeps.includes(g.keep)) s.keeps.push(g.keep); if (g.card && !P.grant(s, g.card)) s.shards += 60; }

// --- keepsakes
export const keepWeight = k => KEEPSAKES[k]?.weight || 0;
export const loadWeight = h => handWeight(h.cards) + keepWeight(h.keep);
/** Problems with a hand as it would be taken onto the road, keepsake included. */
export function handIssues(s, h) { const e = validateHand(h.cards, { owned: s.owned }), w = loadWeight(h); if (h.keep && !s.keeps.includes(h.keep)) e.push('You do not have that keepsake.'); else if (!e.length && w > WEIGHT_LIMIT) e.push(`With the ${KEEPSAKES[h.keep].name} this hand weighs ${w}. The limit is ${WEIGHT_LIMIT}.`); return e; }

// --- motes and binding
export const addMotes = (s, el, n) => { s.motes[el] = (s.motes[el] || 0) + n; };
export function gather(s, o) { const k = 'bloom:' + o.id; if (s.world.flags[k]) return 0; const n = habit(s, 'forage') ? 3 : 2; s.world.flags[k] = 1; addMotes(s, o.el, n); return n; }
/** A mote for a win on the road: the first time, or every time with the habit. */
export function winMote(s, npc) { const h = P.holdOf(npc); if (!h || !(s.beat[npc] === 1 || habit(s, 'thanks'))) return null; addMotes(s, MOTE_OF[h], 1); return MOTE_OF[h]; }
export function recipe(s, id) {
  const r = RECIPES[id], cut = habit(s, 'sparing') ? 1 : 0, motes = Object.entries(r.motes).map(([el, n]) => ({ el, need: n - cut, have: s.motes[el] || 0 })), cards = r.from.map(c => ({ id: c, have: s.owned.includes(c) }));
  return { id, ...r, motes, cards, done: has(s, id), ready: !has(s, id) && cards.every(c => c.have) && motes.every(m => m.have >= m.need) && s.shards >= r.shards };
}
export function bind(s, id) { const r = recipe(s, id); if (!r.ready) return false; for (const m of r.motes) s.motes[m.el] -= m.need; s.shards -= r.shards; return P.grant(s, id); }
export const recipesAt = h => Object.keys(RECIPES).filter(c => RECIPES[c].hold === h);
/** What is left to find in a region, for Keen eye. */
export function missed(s, h) { const r = REGIONS[h], objs = [r, ...Object.values(r.caves || {})].flatMap(a => a.spec.objs), f = s.world.flags; return { chests: objs.filter(o => o.k === 'chest' && !f['chest:' + o.id]).length, blooms: objs.filter(o => o.k === 'bloom' && !f['bloom:' + o.id]).length, lore: objs.filter(o => o.k === 'lore' && !s.world.clues.includes(o.id)).length }; }
void CAVES;

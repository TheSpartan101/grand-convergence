// Homecoming: a card you have played can be sent to live in a region. It leaves your collection, and the place changes round it.
// Pure functions over the save. Nothing here moves with the clock; time is counted in matches played.
import { hatch, isBred } from '../engine/breed.js';
import { handWeight } from '../engine/rules.js';
import { WEIGHT_LIMIT } from '../engine/constants.js';
import { CARDS } from '../data/cards.js';
import { HOLDS } from '../data/world.js';
import { CHOICES } from '../data/choices.js';
import { rng } from '../engine/rng.js';
import { add, called } from './life.js';
export const ROOM = 3, HEARTHS = Object.keys(HOLDS).filter(h => h !== 'unwritten'), GIFT_EVERY = 4, GIFT_MOST = 3;

export const residents = (s, hold) => s.homes.filter(h => h.hold === hold);
export const homeOf = (s, id) => s.homes.find(h => h.id === id);
/** Yours, whether it travels with you or lives somewhere. Nobody else can sell, give or breed you another. */
export const has = (s, id) => s.owned.includes(id) || !!homeOf(s, id);
/** Regions this card's kind comes from. */
export const roots = id => { const c = hatch(id); return HEARTHS.filter(h => HOLDS[h].faction !== 'none' && [c.faction, c.faction2].includes(HOLDS[h].faction)); };

/** Why this card cannot go there now, or ''. Without a region: why it cannot go anywhere. */
export function sendProblem(s, id, hold) {
  if (!s.owned.includes(id)) return 'You do not have this card.'; if (!s.stats[id]?.p) return 'Play a match with it first. It should have something to remember.';
  if (s.owned.length <= 5) return 'You need at least five cards of your own.'; const open = HEARTHS.filter(h => s.visited.includes(h) && residents(s, h).length < ROOM);
  if (hold === undefined) return open.length ? '' : 'Every place you know is full.'; if (!HEARTHS.includes(hold) || !s.visited.includes(hold)) return 'You have not been there.'; return residents(s, hold).length < ROOM ? '' : 'Three of yours live there already.';
}
export function sendHome(s, id, hold) {
  if (sendProblem(s, id, hold)) return false; const n = s.tally.played;
  s.owned = s.owned.filter(c => c !== id); for (const h of s.hands) h.cards = h.cards.filter(c => c !== id); s.homes = [...s.homes, { id, hold, n, gift: n, told: [] }]; add(s, id, { k: 'home', hold, n }); return true;
}
/** It comes back only if you win it. */
export function winBack(s, id) { const h = homeOf(s, id); if (!h) return false; s.homes = s.homes.filter(x => x !== h); s.owned.push(id); if (!s.known.includes(id)) s.known.push(id); add(s, id, { k: 'back', hold: h.hold, n: s.tally.played }); return true; }
export const motesWaiting = (s, h) => Math.max(0, Math.min(GIFT_MOST, Math.floor((s.tally.played - h.gift) / GIFT_EVERY)));
/** What it has gathered for you since you last came by. */
export function collect(s, id) { const h = homeOf(s, id), n = h ? motesWaiting(s, h) : 0, el = h && hatch(id).element; if (n) { s.motes[el] = (s.motes[el] || 0) + n; h.gift = s.tally.played; } return n ? { el, n } : null; }

const hash = t => [...t].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7) >>> 0, AROUND = [0, 2, 8, 6, 1, 5, 7, 3];
/** The ordinary tables of a region, with its brambles as your decision there left them and the element of each creature living there on one cell. It lies there for both players. The heart is never touched. */
export function tableFor(s, hold, rules, board) {
  const way = CHOICES[hold]?.ways[s.chose[hold]]; if (way) board = { ...board, walls: way.walls }; const live = residents(s, hold), cells = board.cells.slice(), lights = [];
  for (const r of live) { const at = hash(r.id) % 8; for (let k = 0; k < 8; k++) { const c = AROUND[(at + k) % 8]; if (!cells[c]) { cells[c] = hatch(r.id).element; lights.push({ id: r.id, cell: c }); break; } } }
  return lights.length ? { rules: { ...rules, resonance: true }, board: { ...board, cells }, lights } : { rules, board, lights };
}
/** A hand led by this creature, filled from its own kind; used in the wild and by those who have settled. */
export function handOf(id, seed) {
  const c = hatch(id), R = rng(seed), near = f => CARDS.filter(x => f.includes(x.faction) && x.id !== id && x.rarity !== 'legendary'); let kin = near([c.faction, c.faction2].filter(Boolean)); if (kin.length < 6) kin = [...new Set([...kin, ...near(['lantern', 'root', 'storm'])])]; let hand, best = null;
  for (let k = 0; k < 400; k++) { hand = [id, ...R.shuffle(kin).slice(0, 4).map(x => x.id)]; const w = handWeight(hand); if (w <= WEIGHT_LIMIT) { best = hand; if (w >= 7) break; } } return best || hand;
}
/** Has this person already mentioned this creature? Marks it if not. */
export function mention(s, hold, who) { const h = residents(s, hold).find(r => !r.told.includes(who)); if (h) h.told.push(who); return h ? { ...h, name: called(s, h.id) } : null; }
/** Keep only what makes sense in a stored or pasted save. */
export function mendHomes(s) {
  const out = []; for (const h of Array.isArray(s.homes) ? s.homes : []) { if (!h || !HEARTHS.includes(h.hold) || typeof h.id !== 'string' || !hatch(h.id) || s.owned.includes(h.id) || out.some(x => x.id === h.id) || out.filter(x => x.hold === h.hold).length >= ROOM) continue; const n = v => Math.max(0, Math.min(s.tally.played, v | 0)); out.push({ id: h.id, hold: h.hold, n: n(h.n), gift: n(h.gift), told: (Array.isArray(h.told) ? h.told : []).filter(t => typeof t === 'string').slice(0, 40) }); if (!s.known.includes(h.id)) s.known.push(h.id); }
  s.homes = out;
}
export const bredAway = s => s.homes.map(h => h.id).filter(isBred);

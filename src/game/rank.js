// Ranks. A card learns by being played: one point for the match, two more for winning it, one for each capture with its own edges.
// Nothing extra is kept for that; it is read from the card's own record. What is kept, in s.grow, is what its owner chose at each rank.
import { hatch } from '../engine/breed.js';
import { RARITIES } from '../engine/constants.js';
export const TOP = 5, EDGES = ['north', 'east', 'south', 'west'], REGROW = 40;
const NEED = [0, 12, 30, 60, 100], SLOW = { 1: 1, 2: 1.25, 3: 1.6, 4: 2 };
/** What each rank above the first brings. */
export const BRINGS = [null, 'move', 'plus', 'move', 'plus'];
export const learnt = (s, id) => { const q = s.stats[id]; return q ? (q.p || 0) + 2 * (q.w || 0) + (q.c || 0) : 0; };
export const needs = (id, rank) => Math.round(NEED[rank - 1] * SLOW[RARITIES[hatch(id).rarity].weight]);
/** The rank a card has earned, and the rank its owner has settled: what has been chosen so far, which is what counts at a table. */
export const earned = (s, id) => { let r = 1; while (r < TOP && learnt(s, id) >= needs(id, r + 1)) r++; return r; };
export const settled = (s, id) => 1 + (s.grow[id]?.length || 0);
export const waiting = (s, id) => (s.owned.includes(id) ? Math.max(0, earned(s, id) - settled(s, id)) : 0);
export const ready = s => s.owned.filter(id => s.stats[id] && waiting(s, id));
// A choice is one small number: 16 + edge raises it, from * 4 + to moves a point.
export const plus = to => 16 + to, move = (from, to) => from * 4 + to;
const fits = (v, kind, n) => (kind === 'plus' ? n >= 16 && n < 20 && v[n - 16] < 9 : n >= 0 && n < 16 && n >> 2 !== (n & 3) && v[n >> 2] > 1 && v[n & 3] < 9);
const put = (v, n) => { v = v.slice(); if (n >= 16) v[n - 16]++; else { v[n >> 2]--; v[n & 3]++; } return v; };
/** A card's numbers as they stand for its owner. */
export const numbers = (s, id) => (s.grow[id] || []).reduce(put, hatch(id).values);
export const next = (s, id) => (waiting(s, id) ? BRINGS[settled(s, id)] : null);
export const allowed = (s, id, n) => !!next(s, id) && fits(numbers(s, id), next(s, id), n);
export function grow(s, id, n) { if (!allowed(s, id, n)) return false; (s.grow[id] ??= []).push(n); return true; }
/** Choose again from the beginning. Nothing it has learnt is lost. */
export function regrow(s, id) { if (!s.grow[id]?.length || s.shards < REGROW) return false; s.shards -= REGROW; delete s.grow[id]; return true; }
/** Keep only what could have been chosen. */
export function mendGrow(s) { const g = s.grow && typeof s.grow === 'object' && !Array.isArray(s.grow) ? s.grow : {}; s.grow = {}; for (const [id, l] of Object.entries(g)) { const c = hatch(id); if (!c || !Array.isArray(l)) continue; let v = c.values, out = []; for (const n of l.slice(0, earned(s, id) - 1)) { if (!Number.isInteger(n) || !fits(v, BRINGS[out.length + 1], n)) break; v = put(v, n); out.push(n); } if (out.length) s.grow[id] = out; } }
const change = (s, id) => { const a = numbers(s, id), b = hatch(id).values; return a.map((x, i) => x - b[i]); };
/**
 * What both hands have grown by, to be kept with a new match: [{ id: [n, e, s, w] }, { ... }], or null if nobody has.
 * Your rivals have been practising too. For every point your hand has gained, the best of them have gained nearly one of their own, and a beginner hardly any.
 */
export function grownFor(s, mine, theirs, level = 1) {
  const A = {}, B = {}; let gained = 0; for (const id of mine) if (s.owned.includes(id) && s.grow[id]?.length) { A[id] = change(s, id); gained += s.grow[id].filter(n => n >= 16).length; }
  const l = (theirs || []).map(hatch).filter(Boolean).sort((a, b) => b.values.reduce((x, y) => x + y) - a.values.reduce((x, y) => x + y)); let k = Math.min(l.length * 2, Math.floor(gained * Math.min(5, level) / 6));
  for (let turn = 0; turn < 2; turn++) for (const c of l) { if (!k) break; const d = (B[c.id] ??= [0, 0, 0, 0]), v = c.values.map((x, i) => x + d[i]), i = v.indexOf(Math.max(...v.filter(x => x < 9))); if (i < 0) continue; d[i]++; k--; }
  return Object.keys(A).length ? [A, B] : null;
}

// Assembles regions into one continuous map and answers questions about it. No drawing, no DOM.
import { buildMap, W, H, solidTile, size, doorOf, route } from './build.js';
import { HOLDS } from '../data/world.js';
import * as P from '../game/progress.js';
import lanternquay from './lanternquay.js';
export const REGIONS = { lanternquay };
export { W, H, size, doorOf, route };
export const CAVES = {};
for (const [id, r] of Object.entries(REGIONS)) { r.id = id; for (const [c, v] of Object.entries(r.caves || {})) CAVES[c] = v; }
const cellOf = id => HOLDS[id].cell, byCell = Object.fromEntries(Object.keys(HOLDS).map(h => [cellOf(h), h]));
export const origin = id => [(cellOf(id) % 3) * W, ((cellOf(id) / 3) | 0) * H];
export const regionAt = (gx, gy) => (gx < 0 || gy < 0 || gx >= W * 3 || gy >= H * 3 ? null : byCell[((gy / H) | 0) * 3 + ((gx / W) | 0)]);
const built = {};
export const area = id => (built[id] ??= REGIONS[id] ? buildMap(REGIONS[id].spec) : CAVES[id] ? buildMap(CAVES[id].spec) : null);
/** Map names: 'over' for the continuous world, otherwise a cave id. Returns { a, x, y, id } in local tiles. */
export function locate(map, gx, gy) { if (map !== 'over') return { a: area(map), x: gx, y: gy, id: map }; const id = regionAt(gx, gy); if (!id) return null; const [ox, oy] = origin(id); return { a: area(id), x: gx - ox, y: gy - oy, id }; }
export const tileAt = (map, gx, gy) => { const l = locate(map, gx, gy); return l && !l.a ? 7 : !l || l.x < 0 || l.y < 0 || l.x >= l.a.w || l.y >= l.a.h ? 3 : l.a.t[l.y * l.a.w + l.x]; };

/** Where an object stands now; wandering creatures move as matches are played. */
export const spotOf = (S, o) => (o.spots ? o.spots[S.tally.played % o.spots.length] : [o.x, o.y]);
/** Is this object part of the world for this player right now? */
export function present(S, o) {
  if (o.k === 'npc') return P.available(S, o.id) && !(o.until && S.beat[o.until]) && !(o.when && !P.met(S, o.when));
  if (o.k === 'wild') return S.turned.length >= (o.holds || 0) && !S.owned.includes(o.card) && !!S.beat.pim;
  if (o.when && !P.met(S, o.when)) return false;
  return true;
}
/** Object under a tile, if any. Footprints of houses and landmarks count. */
export function objectAt(S, map, gx, gy) {
  const l = locate(map, gx, gy); if (!l?.a) return null;
  for (const o of l.a.objs) { const [x, y] = spotOf(S, o), [w, h] = size(o); if (l.x >= x && l.y >= y && l.x < x + w && l.y < y + h && present(S, o)) return { ...o, x, y, area: l.id }; }
  return null;
}
/** Can the player stand here? Closed regions, solid ground and people are walls. */
export function walkable(S, map, gx, gy) {
  const l = locate(map, gx, gy); if (!l?.a || l.x < 0 || l.y < 0 || l.x >= l.a.w || l.y >= l.a.h) return false;
  if (map === 'over' && !P.isOpen(S, l.id)) return false;
  if (solidTile(l.a.t[l.y * l.a.w + l.x])) return false;
  const o = objectAt(S, map, gx, gy); return !o || o.k === 'cave' || (o.k === 'gate' && !!S.world.flags[o.flag]);
}
export const adjacentPairs = Object.entries(HOLDS).flatMap(([a, h]) => (h.near || []).map(b => [b, a]));
/** World tile where the player appears in a region: beside its Hold hall by default. */
export function arrival(id) { const [ox, oy] = origin(id), s = REGIONS[id].start || [12, 22]; return [ox + s[0], oy + s[1]]; }
export const puzzleOf = set => Object.values(REGIONS).map(r => r.puzzle).find(p => p?.id === set);
/** Name of the spot you are standing in: settlement, village, or the road between. */
export function placeName(id, x, y) { const r = REGIONS[id]; if (!r) return HOLDS[id].name; const p = (r.places || []).find(([, a, b, w, h]) => x >= a && y >= b && x < a + w && y < b + h); return p ? p[0] : r.road; }
/** The first tile of the closed side of a crossing, where the barrier stands. */
export function border(a, b, aOpen) { const [ax, ay] = origin(a), [bx, by] = origin(b), closed = aOpen ? [bx, by] : [ax, ay], open = aOpen ? [ax, ay] : [bx, by], dx = Math.sign(closed[0] - open[0]), dy = Math.sign(closed[1] - open[1]); return dx ? [dx > 0 ? closed[0] : closed[0] + W - 1, closed[1] + 16] : [closed[0] + 22, dy > 0 ? closed[1] : closed[1] + H - 1]; }

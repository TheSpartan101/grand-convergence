// Assembles regions into one continuous map and answers questions about it. No drawing, no DOM.
import { buildMap, W, H, T, solidTile, size, doorOf } from './build.js';
import { HOLDS } from '../data/world.js';
import * as P from '../game/progress.js';
import { has, residents } from '../game/home.js';
import lanternquay from './lanternquay.js';
import rootholm from './rootholm.js';
import ossuary from './ossuary.js';
import hollowmere from './hollowmere.js';
import gloamgate from './gloamgate.js';
import cairn from './cairn.js';
import cindermarch from './cindermarch.js';
import skarnspire from './skarnspire.js';
import unwritten from './unwritten.js';
export const REGIONS = { lanternquay, rootholm, ossuary, hollowmere, gloamgate, cairn, cindermarch, skarnspire, unwritten };
export { W, H, size, doorOf };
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
  if (o.k === 'npc') return P.available(S, o.id) && P.met(S, o.when);
  if (o.k === 'wild') return S.turned.length >= (o.holds || 0) && !has(S, o.card) && !!S.beat.pim;
  if (o.when && !P.met(S, o.when)) return false;
  return true;
}
const beds = {}; /** Open ground where a creature can live: nothing within a step of it, so it can never close a path. Nearest the settlement first. */
export function bedsOf(id) {
  if (beds[id]) return beds[id]; const a = area(id), taken = new Uint8Array(W * H), [sx, sy] = REGIONS[id].start || [12, 22], out = [], all = []; const mark = (x, y) => { if (x >= 0 && y >= 0 && x < W && y < H) taken[y * W + x] = 1; };
  for (const o of a.objs) { const [w, h] = size(o); for (const [ox, oy] of o.spots || [[o.x, o.y]]) for (let j = 0; j <= h; j++) for (let i = 0; i < w; i++) mark(ox + i, oy + j); if (o.sight) for (let k = 1; k <= o.sight; k++) mark(o.x + [0, 1, 0, -1][o.dir ?? 2] * k, o.y + [-1, 0, 1, 0][o.dir ?? 2] * k); } mark(sx, sy);
  const free = (x, y) => { const t = a.t[y * W + x]; return !solidTile(t) && t !== T.ice && t !== T.plank && !taken[y * W + x]; };
  for (let y = 3; y < H - 3; y++) for (let x = 3; x < W - 3; x++) { let ok = true; for (let j = -1; j <= 1 && ok; j++) for (let i = -1; i <= 1 && ok; i++) ok = free(x + i, y + j); if (ok) all.push([x, y]); }
  all.sort((p, q) => Math.hypot(p[0] - sx, p[1] - sy) - Math.hypot(q[0] - sx, q[1] - sy) || p[1] - q[1] || p[0] - q[0]); for (const p of all) if (out.length < 9 && out.every(q => Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1])) >= 3)) out.push(p);
  return (beds[id] = out);
}
const lists = {}; /** Everything in an area for this player: what was always there, and whoever has come to live. They move as matches are played. */
export function things(S, id) {
  const a = area(id); if (!REGIONS[id] || id === 'unwritten' || !S.homes.length) return a.objs; const c = lists[id], n = S.tally.played; if (c && c.h === S.homes && c.n === n) return c.l;
  const b = bedsOf(id), l = residents(S, id).map((r, i) => { const [x, y] = b[i + 3 * (((n + i) >> 1) % Math.floor(b.length / 3))]; return { k: 'home', id: r.id, h: id, x, y }; }); return (lists[id] = { h: S.homes, n, l: l.length ? [...a.objs, ...l] : a.objs }).l;
}
/** Object under a tile, if any. Footprints of houses and landmarks count. */
export function objectAt(S, map, gx, gy) {
  const l = locate(map, gx, gy); if (!l?.a) return null;
  for (const o of things(S, l.id)) { const [x, y] = spotOf(S, o), [w, h] = size(o); if (l.x >= x && l.y >= y && l.x < x + w && l.y < y + h && present(S, o)) return { ...o, x, y, area: l.id }; }
  return null;
}
/** Can the player stand here? Closed regions, solid ground and people are walls. */
export function walkable(S, map, gx, gy) {
  const l = locate(map, gx, gy); if (!l?.a || l.x < 0 || l.y < 0 || l.x >= l.a.w || l.y >= l.a.h) return false;
  if (map === 'over' && !P.isOpen(S, l.id)) return false;
  if (solidTile(l.a.t[l.y * l.a.w + l.x])) return false;
  const o = objectAt(S, map, gx, gy); return !o || o.k === 'cave' || (o.k === 'gate' && !!S.world.flags[o.flag]);
}
/** Where one step from here leads: a list of [x, y, direction, tiles passed]. Ice carries you on until something stops you. */
export function steps(S, map, x, y) {
  const out = []; [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([a, b], d) => { let [X, Y] = [x + a, y + b]; if (!walkable(S, map, X, Y)) return; const via = [[X, Y]]; while (tileAt(map, X, Y) === T.ice && walkable(S, map, X + a, Y + b)) { X += a; Y += b; via.push([X, Y]); } out.push([X, Y, d, via]); }); return out;
}
/** Shortest walk to a tile (or beside it, with `near`), as single tiles, sliding on ice where there is ice. */
export function path(S, map, from, to, { near = false, limit = 20000 } = {}) {
  const key = (x, y) => x * 4096 + y, seen = new Map([[key(...from), null]]), q = [from], hit = (x, y) => (near ? Math.abs(x - to[0]) + Math.abs(y - to[1]) === 1 : x === to[0] && y === to[1]);
  for (let i = 0; i < q.length && i < limit; i++) { const [x, y] = q[i]; if (hit(x, y)) { const out = []; let k = key(x, y); while (seen.get(k)) { const [p, via] = seen.get(k); out.unshift(...via); k = p; } return out; } for (const [X, Y, , via] of steps(S, map, x, y)) { const k = key(X, Y); if (!seen.has(k)) { seen.set(k, [key(x, y), via]); q.push([X, Y]); } } }
  return null;
}
export const keeper = id => HOLDS[id].keeper;
export const adjacentPairs = Object.entries(HOLDS).flatMap(([a, h]) => (h.near || []).map(b => [b, a]));
/** World tile where the player appears in a region: beside its Hold hall by default. */
export function arrival(id) { const [ox, oy] = origin(id), s = REGIONS[id].start || [12, 22]; return [ox + s[0], oy + s[1]]; }
export const puzzleOf = set => Object.values(REGIONS).map(r => r.puzzle).find(p => p?.id === set);
/** Name of the spot you are standing in: settlement, village, or the road between. */
export function placeName(id, x, y) { const r = REGIONS[id]; if (!r) return HOLDS[id].name; const p = (r.places || []).find(([, a, b, w, h]) => x >= a && y >= b && x < a + w && y < b + h); return p ? p[0] : r.road; }
/** The first tile of the closed side of a crossing, where the barrier stands. */
export function border(a, b, aOpen) { const [ax, ay] = origin(a), [bx, by] = origin(b), closed = aOpen ? [bx, by] : [ax, ay], open = aOpen ? [ax, ay] : [bx, by], dx = Math.sign(closed[0] - open[0]), dy = Math.sign(closed[1] - open[1]); return dx ? [dx > 0 ? closed[0] : closed[0] + W - 1, closed[1] + 16] : [closed[0] + 22, dy > 0 ? closed[1] : closed[1] + H - 1]; }

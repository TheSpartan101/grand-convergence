// Assembles regions into one continuous map and answers questions about it. No drawing, no DOM.
import { buildMap, W, H, T, solidTile, size, doorOf, underfoot } from './build.js';
import { SIGNS } from '../data/signs.js';
import { shows } from '../game/signs.js';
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
export { W, H, size, doorOf, underfoot };
export const CAVES = {};
for (const [id, r] of Object.entries(REGIONS)) { r.id = id; for (const [c, v] of Object.entries(r.caves || {})) CAVES[c] = v; }
const cellOf = id => HOLDS[id].cell, byCell = Object.fromEntries(Object.keys(HOLDS).map(h => [cellOf(h), h]));
export const origin = id => [(cellOf(id) % 3) * W, ((cellOf(id) / 3) | 0) * H];
export const regionAt = (gx, gy) => (gx < 0 || gy < 0 || gx >= W * 3 || gy >= H * 3 ? null : byCell[((gy / H) | 0) * 3 + ((gx / W) | 0)]);
const built = {};
export const area = id => (built[id] ??= REGIONS[id] ? withSigns(id, buildMap(REGIONS[id].spec)) : CAVES[id] ? buildMap(CAVES[id].spec) : null);
/** Open ground in a region: walkable, with nothing within a step of it, so whatever stands there can never close a path. */
function openGround(id, a) {
  const taken = new Uint8Array(W * H), [sx, sy] = REGIONS[id].start || [12, 22], out = [], mark = (x, y) => { if (x >= 0 && y >= 0 && x < W && y < H) taken[y * W + x] = 1; };
  for (const o of a.objs) { const [w, h] = size(o); for (const [ox, oy] of o.spots || [[o.x, o.y]]) for (let j = o.k === 'root' ? -1 : 0; j <= h; j++) for (let i = 0; i < w; i++) mark(ox + i, oy + j); if (o.sight) for (let k = 1; k <= o.sight; k++) mark(o.x + [0, 1, 0, -1][o.dir ?? 2] * k, o.y + [-1, 0, 1, 0][o.dir ?? 2] * k); } mark(sx, sy);
  const free = (x, y) => { const t = a.t[y * W + x]; return !solidTile(t) && t !== T.ice && t !== T.plank && !taken[y * W + x]; };
  for (let y = 3; y < H - 3; y++) for (let x = 3; x < W - 3; x++) { let ok = true; for (let j = -1; j <= 1 && ok; j++) for (let i = -1; i <= 1 && ok; i++) ok = free(x + i, y + j); if (ok) out.push([x, y]); } return out;
}
/** Can a small thing here be seen? The view is from the south, so nothing tall may stand in front of it. */
function inView(a, [x, y]) {
  for (let j = 1; j <= 4; j++) for (let i = -1; i <= 1; i++) { const t = a.t[(y + j) * W + x + i]; if (y + j < H && (t === T.tree || (t === T.rock && j < 3))) return false; }
  return !a.objs.some(o => { const [w, h] = size(o); return ['house', 'land', 'hill'].includes(o.k) && x >= o.x - 2 && x < o.x + w + 2 && o.y + h - 1 > y && o.y < y + 8; });
}
/** Put each region's signs, and the creatures that left them, on open ground: the sign somewhere out of the way, the creature a few steps from it. */
function withSigns(id, a) {
  const L = Object.entries(SIGNS).filter(([, x]) => x.hold === id); if (!L.length) return a; const start = REGIONS[id].start || [12, 22], walk = new Set([start.join()]), q = [start], solid = new Set(); for (const o of a.objs) { const [w, h] = size(o); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) solid.add(`${o.x + i},${o.y + j}`); }
  for (const [x, y] of q) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + i, Y = y + j, k = `${X},${Y}`; if (X < 0 || Y < 0 || X >= W || Y >= H || walk.has(k) || solid.has(k) || solidTile(a.t[Y * W + X]) || a.t[Y * W + X] === T.ice) continue; walk.add(k); q.push([X, Y]); }
  const spots = openGround(id, a).filter(p => walk.has(p.join()) && inView(a, p)), far = [start, ...a.objs.filter(o => ['wild', 'npc', 'folk', 'chest', 'lore'].includes(o.k)).map(o => [o.x, o.y])], gap = (p, l) => Math.min(...l.map(c => Math.hypot(p[0] - c[0], p[1] - c[1])));
  for (const [card, x] of L) { // the two are chosen together, so that whatever left the sign is always within a short walk of it
    const from = p => spots.filter(q => { const d = gap(q, [p]); return d >= 3 && d <= 8 && gap(q, far) >= 2; }), at = spots.filter(p => from(p).length).reduce((m, p) => (gap(p, far) > gap(m, far) ? p : m)); far.push(at);
    const by = from(at).reduce((m, p) => (Math.abs(gap(p, [at]) - 4) < Math.abs(gap(m, [at]) - 4) ? p : m)); far.push(by);
    a.objs.push({ k: 'trace', card, look: x.look, name: x.name, x: at[0], y: at[1] }, { k: 'wild', h: id, card, sign: card, x: by[0], y: by[1] });
  }
  return a;
}
/** Map names: 'over' for the continuous world, otherwise a cave id. Returns { a, x, y, id } in local tiles. */
export function locate(map, gx, gy) { if (map !== 'over') return { a: area(map), x: gx, y: gy, id: map }; const id = regionAt(gx, gy); if (!id) return null; const [ox, oy] = origin(id); return { a: area(id), x: gx - ox, y: gy - oy, id }; }
export const tileAt = (map, gx, gy) => { const l = locate(map, gx, gy); return l && !l.a ? 7 : !l || l.x < 0 || l.y < 0 || l.x >= l.a.w || l.y >= l.a.h ? 3 : l.a.t[l.y * l.a.w + l.x]; };

/** Where an object stands now; wandering creatures move as matches are played. */
export const spotOf = (S, o) => (o.spots ? o.spots[S.tally.played % o.spots.length] : [o.x, o.y]);
/** Is this object part of the world for this player right now? */
export function present(S, o) {
  if (o.k === 'npc') return P.available(S, o.id) && P.met(S, o.when);
  if (o.k === 'wild' && o.sign) return shows(S, o.sign);
  if (o.k === 'wild') return S.turned.length >= (o.holds || 0) && !has(S, o.card) && !!S.beat.pim;
  if (o.when && !P.met(S, o.when)) return false;
  return true;
}
const beds = {}; /** Open ground where a creature can live: nothing within a step of it, so it can never close a path. Nearest the settlement first. */
export function bedsOf(id) {
  if (beds[id]) return beds[id]; const ground = openGround(id, area(id)), clear = ground.filter(p => inView(area(id), p)), all = clear.length > 40 ? clear : ground, [sx, sy] = REGIONS[id].start || [12, 22], out = [];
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
  for (const o of things(S, l.id)) { if (underfoot(o)) continue; const [x, y] = spotOf(S, o), [w, h] = size(o); if (l.x >= x && l.y >= y && l.x < x + w && l.y < y + h && present(S, o)) return { ...o, x, y, area: l.id }; }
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
export function path(S, map, from, to, { near = false, close = false, limit = 20000, size: [w, h] = [1, 1] } = {}) {
  const key = (x, y) => x * 4096 + y, seen = new Map([[key(...from), null]]), q = [from], hit = (x, y) => (near ? Math.max(to[0] - x, 0, x - to[0] - w + 1) + Math.max(to[1] - y, 0, y - to[1] - h + 1) === 1 : x === to[0] && y === to[1]);
  for (let i = 0; i < q.length && i < limit; i++) { const [x, y] = q[i]; if (hit(x, y)) { const out = []; let k = key(x, y); while (seen.get(k)) { const [p, via] = seen.get(k); out.unshift(...via); k = p; } return out; } for (const [X, Y, , via] of steps(S, map, x, y)) { const k = key(X, Y); if (!seen.has(k)) { seen.set(k, [key(x, y), via]); q.push([X, Y]); } } }
  if (!close) return null; // `close`: as near to it as there is ground to stand on, or nothing if that is no nearer than here
  const off = ([x, y]) => Math.hypot(to[0] - x, to[1] - y), best = q.reduce((a, b) => (off(b) < off(a) - 1e-9 ? b : a), from); return off(best) < off(from) - 0.99 ? path(S, map, from, best, { limit }) : null;
}
export const keeper = id => HOLDS[id].keeper;
export const adjacentPairs = Object.entries(HOLDS).flatMap(([a, h]) => (h.near || []).map(b => [b, a]));
/** World tile where the player appears in a region: beside its Hold hall by default. */
export function arrival(id) { const [ox, oy] = origin(id), s = REGIONS[id].start || [12, 22]; return [ox + s[0], oy + s[1]]; }
/** A save can be older than the sea: if water or a guardian now lies where the player stood, put them on the nearest ground with a way on from it. True if they were moved. */
export function ashore(S) {
  const w = S.world, l = w.map === 'over' && locate('over', w.x, w.y); if (!l?.a || !(solidTile(l.a.t[l.y * l.a.w + l.x]) || objectAt(S, 'over', w.x, w.y)?.k === 'hill')) return false;
  const near = []; for (let y = -12; y <= 12; y++) for (let x = -12; x <= 12; x++) near.push([x * x + y * y, w.x + x, w.y + y]); const on = near.sort((a, b) => a[0] - b[0]).find(([, x, y]) => walkable(S, 'over', x, y) && path(S, 'over', [x, y], arrival(l.id)));
  [w.x, w.y] = on ? on.slice(1) : arrival(l.id); return true;
}
export const puzzleOf = set => Object.values(REGIONS).map(r => r.puzzle).find(p => p?.id === set);
/** Name of the spot you are standing in: settlement, village, or the road between. */
export function placeName(id, x, y) { const r = REGIONS[id]; if (!r) return HOLDS[id].name; const p = (r.places || []).find(([, a, b, w, h]) => x >= a && y >= b && x < a + w && y < b + h); return p ? p[0] : r.road; }
/** The first tile of the closed side of a crossing, where the barrier stands. */
export function border(a, b, aOpen) { const [ax, ay] = origin(a), [bx, by] = origin(b), closed = aOpen ? [bx, by] : [ax, ay], open = aOpen ? [ax, ay] : [bx, by], dx = Math.sign(closed[0] - open[0]), dy = Math.sign(closed[1] - open[1]); return dx ? [dx > 0 ? closed[0] : closed[0] + W - 1, closed[1] + 16] : [closed[0] + 22, dy > 0 ? closed[1] : closed[1] + H - 1]; }

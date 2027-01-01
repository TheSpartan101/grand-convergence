// Turns a compact region description into tiles and objects. Pure and seeded: the same description always gives the same place.
import { rng } from '../engine/rng.js';
export const W = 44, H = 32; // tiles in one region
export const T = { ground: 0, road: 1, water: 2, rock: 3, plank: 4, plaza: 5, tree: 6, paper: 7, floor: 8, ice: 9 };
const SOLID = new Set([T.water, T.rock, T.tree, T.paper]);
export const solidTile = t => SOLID.has(t);
/** Object footprints that block walking: [w, h]. The object's x,y is its top-left tile. */
export const size = o => (o.k === 'house' || o.k === 'land' || o.k === 'hill' ? [o.w, o.h] : [1, 1]);
/** Lies on the ground and is walked over. */
export const underfoot = o => o.k === 'root' && !o.text;
export const doorOf = o => [o.x + (o.w >> 1), o.y + o.h]; // the tile you stand on to use a house

/**
 * spec: { w, h, base, rim: {n,e,s,w: tile}, exits: 'nesw' subset, ops: [[name, ...numbers]], trees: 0..1, objs, seed }
 * ops: road x1,y1,x2,y2.. | trail (same, bare ground) | water cx,cy,rx,ry | rock x,y,w,h | sea x,y,w,h | plank x,y,w,h | plaza x,y,w,h | room x,y,w,h | hall x1,y1,x2,y2.. | tree x,y,w,h
 * Added after release, so that the wood already grown does not move: clear [x,y,w,h].. | flood [x,y,w,h].. | later [objects]
 */
export function buildMap(spec) {
  const w = spec.w || W, h = spec.h || H, t = new Uint8Array(w * h).fill(T[spec.base || 'ground']), keep = new Uint8Array(w * h), R = rng(spec.seed || 1);
  const inn = (x, y) => x >= 0 && y >= 0 && x < w && y < h, set = (x, y, v, k = 1) => { if (inn(x, y)) { t[y * w + x] = v; if (k) keep[y * w + x] = 1; } }, get = (x, y) => (inn(x, y) ? t[y * w + x] : T.rock);
  const rect = (x, y, a, b, v) => { for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) set(x + i, y + j, v); };
  const line = (p, v, thick) => { for (let k = 0; k + 3 < p.length; k += 2) { let [x, y, X, Y] = [p[k], p[k + 1], p[k + 2], p[k + 3]]; const put = () => { for (let j = 0; j < thick; j++) for (let i = 0; i < thick; i++) if (!(v === T.ground && keep[(y + j) * w + x + i]) || solidTile(get(x + i, y + j))) set(x + i, y + j, get(x + i, y + j) === T.plank || get(x + i, y + j) === T.plaza ? get(x + i, y + j) : get(x + i, y + j) === T.water && v === T.road ? T.plank : v); }; put(); while (x !== X) { x += Math.sign(X - x); put(); } while (y !== Y) { y += Math.sign(Y - y); put(); } } };
  if (spec.rim) { // an uneven border, thick enough to read as a natural edge
    for (let x = 0; x < w; x++) { const a = 1 + (R() < 0.5), b = 1 + (R() < 0.5); for (let j = 0; j < a; j++) set(x, j, T[spec.rim.n]); for (let j = 0; j < b; j++) set(x, h - 1 - j, T[spec.rim.s]); }
    for (let y = 0; y < h; y++) { const a = 1 + (R() < 0.5), b = 1 + (R() < 0.5); for (let i = 0; i < a; i++) set(i, y, T[spec.rim.w]); for (let i = 0; i < b; i++) set(w - 1 - i, y, T[spec.rim.e]); }
  }
  for (const [op, ...a] of spec.ops || []) {
    if (op === 'road') line(a, T.road, 2); else if (op === 'lane') line(a, T.road, 1); else if (op === 'trail') line(a, T.ground, 1); else if (op === 'hall') line(a, T.floor, 2); else if (op === 'crawl') line(a, T.floor, 1);
    else if (op === 'water') { const [cx, cy, rx, ry] = a; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2; if (d < 1 + 0.12 * Math.sin(x * 1.7 + y * 2.3)) set(x, y, T.water); } }
    else rect(a[0], a[1], a[2], a[3], T[op === 'room' ? 'floor' : op === 'sea' ? 'water' : op]);
  }
  for (const e of spec.exits || '') { const m = [T.road]; if (e === 'n') rect(21, 0, 3, 3, m[0]); if (e === 's') rect(21, h - 3, 3, 3, m[0]); if (e === 'w') rect(0, 15, 3, 3, m[0]); if (e === 'e') rect(w - 3, 15, 3, 3, m[0]); }
  const objs = (spec.objs || []).map(o => ({ ...o })), blocked = new Uint8Array(w * h);
  for (const o of objs) for (const [sx, sy] of (o.spots || []).slice(1)) { keep[sy * w + sx] = 1; if (t[sy * w + sx] === T.tree) t[sy * w + sx] = T.ground; } // wandering creatures need clear ground everywhere they go
  for (const o of objs) { const [a, b] = size(o); for (let j = -1; j <= b; j++) for (let i = -1; i <= a; i++) if (inn(o.x + i, o.y + j)) { const q = (o.y + j) * w + o.x + i; keep[q] = 1; if (t[q] === T.tree) t[q] = T.ground; } if (!['wild', 'cave', 'plate'].includes(o.k)) for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) if (inn(o.x + i, o.y + j)) blocked[(o.y + j) * w + o.x + i] = o.k === 'npc' || o.k === 'gate' ? 0 : 1; }
  if (spec.trees) { // clumps rather than static: a smooth field decides where woods are thick
    const f = (x, y) => 0.5 + 0.28 * Math.sin(x * 0.45 + spec.seed) * Math.cos(y * 0.52 - spec.seed) + 0.22 * Math.sin((x + y) * 0.31 + spec.seed * 2);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = y * w + x; if (t[q] !== T[spec.base || 'ground'] || keep[q] || R() > spec.trees * f(x, y) * 1.6) continue; let near = false; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = get(x + i, y + j); if (n === T.road || n === T.plaza || n === T.plank) near = R() < 0.75; } if (!near) t[q] = T.tree; }
  }
  // Things added since the region was first drawn come last, so that the wood round everything else stays exactly as people remember it.
  const clear = (x, y, a, b) => { for (let j = y; j < y + b; j++) for (let i = x; i < x + a; i++) if (inn(i, j) && t[j * w + i] === T.tree) t[j * w + i] = T.ground; };
  for (const c of spec.clear || []) clear(...c); for (const c of spec.flood || []) rect(...c, T.water); for (const o of spec.later || []) { for (const [x, y] of o.spots || [[o.x, o.y]]) clear(x, y, ...size(o)); objs.push({ ...o }); }
  return { w, h, t, objs, blocked };
}

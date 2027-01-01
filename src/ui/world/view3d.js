// The world as a lit stage: reads the save and the map, and keeps the renderer supplied. Changes nothing in either.
import { G, asset } from '../core.js';
import { body } from '../chimera.js';
import * as WD from '../../world/index.js';
import { T } from '../../world/build.js';
import { PEOPLE, HOLDS } from '../../data/world.js';
import { LOOKS } from '../../data/folk.js';
import * as P from '../../game/progress.js';
import * as J from '../../game/journal.js';
import { habit } from '../../game/growth.js';
import { stage, rgb, ATLAS, LAYERS } from './gl.js';
import { Px, person, h2, vn, ramp, mix } from './px.js';
import { groundTile, off, tree, tuft, cliff, CH } from './tiles.js';
import { Mesh, house, landmark, wheel } from './build3d.js';
import { prop } from './sprites.js';
import { palette } from './ground.js';
import { lookOf } from './things.js';
import { trace } from './traces.js';
import { strip, sprout, endArt } from './roots.js';
import { canChoose } from '../../game/choices.js';
import { TRIALS } from '../../data/trials.js';
import { dressed, aglow, beam, ripple, LIGHT } from './giants.js';
import { mood as guardianMood } from '../../game/trials.js';
import { isRead } from '../../game/signs.js';
import { hour, light, heading, KEPT } from '../../world/hours.js';

const { W, H, size } = WD, GLOW = { ember: '#f0673a', tide: '#3fb8e0', stone: '#e0b04a', gale: '#8fe0b8', lumen: '#ffe07a', umbra: '#b07ae0' };
const sunAt = (x, y, z) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; };
const M0 = { sunD: sunAt(-0.62, 0.78, 0.5), sunC: [2.1, 1.5, 0.82], ambS: [0.2, 0.25, 0.44], ambG: [0.13, 0.11, 0.16], fogC: rgb('#a9bfb4', 0.9), fog: 0.022, bloom: 0.55, shaft: 0.05, night: 0, lamp: 0.55, wind: 1, tint: [1.02, 1, 0.97], sun: 1, air: 'gull', lava: 0 };
const MOOD = {
  lanternquay: {}, rootholm: { sunC: [1.9, 1.6, 0.72], ambS: [0.15, 0.25, 0.27], ambG: [0.13, 0.16, 0.1], fogC: rgb('#5f7f5a', 0.7), fog: 0.034, shaft: 0.13, lamp: 0.9, air: 'leaf' },
  ossuary: { sunD: sunAt(-0.75, 0.62, 0.42), sunC: [2.3, 1.4, 0.7], ambS: [0.25, 0.22, 0.4], ambG: [0.22, 0.14, 0.12], fogC: rgb('#e6b47c', 0.9), fog: 0.03, bloom: 0.6, lamp: 0.4, air: 'dust', tint: [1.05, 1, 0.93] },
  hollowmere: { sunC: [0.95, 1.15, 1.3], ambS: [0.3, 0.42, 0.52], ambG: [0.12, 0.17, 0.2], fogC: rgb('#5d858e', 0.75), fog: 0.05, shaft: 0.03, night: 0.25, lamp: 1.2, air: 'rain', tint: [0.96, 1.01, 1.03] },
  gloamgate: { sunD: sunAt(-0.5, 0.8, 0.55), sunC: [0.42, 0.42, 0.95], ambS: [0.17, 0.14, 0.34], ambG: [0.11, 0.07, 0.17], fogC: rgb('#2c1c46', 0.7), fog: 0.045, bloom: 0.95, shaft: 0, night: 1, lamp: 2.1, wind: 0.6, air: 'mote', tint: [1, 0.98, 1.06] },
  cairn: { sunC: [1.15, 1.05, 1.0], ambS: [0.2, 0.28, 0.5], ambG: [0.18, 0.21, 0.32], fogC: rgb('#b9cbdc', 0.9), fog: 0.045, bloom: 0.5, lamp: 0.9, wind: 0.7, air: 'snow', tint: [0.98, 1, 1.03] },
  cindermarch: { sunD: sunAt(-0.7, 0.6, 0.5), sunC: [1.75, 0.85, 0.5], ambS: [0.28, 0.18, 0.26], ambG: [0.3, 0.12, 0.08], fogC: rgb('#6a2a22', 0.7), fog: 0.045, bloom: 0.9, night: 0.5, lamp: 1.6, air: 'ash', tint: [1.04, 0.98, 0.95], lava: 1 },
  skarnspire: { sunC: [1.9, 1.5, 0.98], ambS: [0.24, 0.31, 0.58], ambG: [0.15, 0.15, 0.22], fogC: rgb('#b4c6e8', 0.95), wind: 2.2, air: 'wind' }, unwritten: { sunC: [1.7, 1.55, 1.3], ambS: [0.5, 0.48, 0.5], ambG: [0.34, 0.3, 0.25], fogC: rgb('#f2e7cd', 1), fog: 0.05, shaft: 0.04, air: 'paper' },
  dark: { sunC: [0.02, 0.02, 0.04], ambS: [0.16, 0.14, 0.27], ambG: [0.1, 0.08, 0.15], fogC: [0.006, 0.004, 0.012], fog: 0.06, bloom: 0.95, shaft: 0, night: 1, lamp: 2.2, sun: 0, wind: 0.3, air: 'none' }, cave: { sunC: [0.5, 0.45, 0.5], ambS: [0.3, 0.26, 0.4], ambG: [0.18, 0.14, 0.2], fogC: [0.01, 0.007, 0.018], fog: 0.05, bloom: 0.8, shaft: 0.04, night: 0.7, lamp: 1.5, wind: 0.3, air: 'none' },
};
// The same places at other hours. Each is laid over the region's own daylight, and keeps a little of it, so that a mire at night is still a mire.
const GRASSY = new Set(['lanternquay', 'rootholm', 'skarnspire', 'hollowmere']);
const HOURS = {
  dawn: { sunC: [1.34, 0.98, 1.02], ambS: [0.36, 0.38, 0.62], ambG: [0.19, 0.17, 0.25], fogC: rgb('#d9b6c4', 1), fog: 0.085, lamp: 0.8, night: 0.15, bloom: 0.7, shaft: 0.1, tint: [1.01, 1, 1.05], keep: 0.28 },
  dusk: { sunC: [2.1, 0.86, 0.4], ambS: [0.3, 0.2, 0.42], ambG: [0.2, 0.1, 0.16], fogC: rgb('#c97a5c', 0.8), lamp: 1.35, fog: 0.03, night: 0.4, bloom: 0.74, shaft: 0.09, tint: [1.05, 0.98, 1], keep: 0.34 },
  night: { sunC: [0.28, 0.37, 0.84], ambS: [0.1, 0.13, 0.33], ambG: [0.06, 0.07, 0.15], fogC: rgb('#16204a', 0.72), fog: 0.032, lamp: 2.2, night: 1, bloom: 0.95, shaft: 0, tint: [0.97, 1, 1.06], keep: 0.16 },
};
function atHour(M, h) {
  const w = light(h), out = { ...M, sunD: w.day === 1 && Math.abs(h - 14.5) < 2 ? M.sunD : sunAt(...heading(h)) }, lampDay = M.lamp * (1 - 0.45 * w.day);
  for (const k of ['sunC', 'ambS', 'ambG', 'fogC', 'tint', 'lamp', 'night', 'bloom', 'shaft', 'fog']) { const mix3 = i => { const own = i < 0 ? (k === 'lamp' ? lampDay : M[k]) : M[k][i]; let v = own * w.day; for (const q of ['dawn', 'dusk', 'night']) { const o = HOURS[q], x = i < 0 ? o[k] : o[k][i]; v += w[q] * (k === 'lamp' || k === 'night' ? Math.max(x, own) : x * (1 - o.keep) + own * o.keep); } return v; }; out[k] = Array.isArray(M[k]) ? [0, 1, 2].map(mix3) : mix3(-1); }
  return out;
}
const moodFor = (map, id) => ({ ...M0, ...(map === 'over' ? MOOD[id] : { ...(WD.CAVES[map].dark ? MOOD.dark : MOOD.cave), lava: WD.CAVES[map].region === 'cindermarch' ? 1 : 0 }) });
const clampMap = (map, x, y) => (map === 'over' ? [Math.max(0, Math.min(W * 3 - 1, x)), Math.max(0, Math.min(H * 3 - 1, y))] : [x, y]), tileX = (map, x, y) => WD.tileAt(map, ...clampMap(map, x, y)), regX = (x, y) => WD.regionAt(...clampMap('over', x, y));

export function open3d(cv) {
  let V; try { V = stage(cv); } catch (e) { console.warn(e); } if (!V) return null;
  const arts = new Map(), chunks = new Map(), sets = new Map(), free = Array.from({ length: LAYERS }, (_, i) => i), pics = {}; let sx = 1, sy = 1, sh = 0, dyn = V.mesh(new Float32Array(10), true), D = new Mesh(8192), mood = null, cam = null, awe = 0, clock = null, bare = false, hot = [], map = null, openNine = null;
  /** Keep a picture on the shared sheet; its edge pixels are doubled so neighbours never bleed in. */
  const art = (key, make) => { let r = arts.get(key); if (r) return r; const p = make(), w = p.w + 2, h = p.h + 2; if (sx + w > ATLAS) { sx = 1; sy += sh; sh = 0; } if (sy + h > ATLAS) { sy = ATLAS - h; } const b = new Uint8Array(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = Math.max(0, Math.min(p.w - 1, x - 1)), Y = Math.max(0, Math.min(p.h - 1, y - 1)), i = (Y * p.w + X) * 4, o = (y * w + x) * 4; b[o] = p.d[i]; b[o + 1] = p.d[i + 1]; b[o + 2] = p.d[i + 2]; b[o + 3] = p.d[i + 3]; } V.paint(sx, sy, w, h, b); r = [(sx + 1) / ATLAS, (sy + 1) / ATLAS, (sx + 1 + p.w) / ATLAS, (sy + 1 + p.h) / ATLAS]; r.w = p.w; r.h = p.h; sx += w; sh = Math.max(sh, h); arts.set(key, r); return r; };
  const wipe = () => { for (const c of chunks.values()) { V.free(c.m); free.push(c.layer); } chunks.clear(); for (const s of sets.values()) if (s.m) V.free(s.m); sets.clear(); arts.clear(); sx = sy = 1; sh = 0; };
  /** Older drawings, brought down to the same pixels. */
  const shrink = (c, rows = c.height, line = true) => { const d = c.getContext('2d').getImageData(0, 0, c.width, rows).data, p = new Px(c.width + 2, rows + 1); for (let y = 0; y < rows; y++) for (let x = 0; x < c.width; x++) { const i = (y * c.width + x) * 4; if (d[i + 3] < 120) continue; const q = v => Math.round((v + (h2(x, y) - 0.5) * 10) / 12) * 12; p.set(x + 1, y + 1, [q(d[i]), q(d[i + 1]), q(d[i + 2])]); } return line ? p.outline() : p; };
  const propArt = (k, st, c) => art(`prop-${k}-${st}-${c || ''}`, () => { const p = shrink(prop(k, st, 20, c), 33); if (k === 'lamp' && st || k === 'site' || k === 'bloom' && !st || k === 'stone' && st || k === 'bell' && st || k === 'plate' && st) for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const g = p.get(x, y); if (p.a(x, y) > 200 && g[0] + g[1] + g[2] > 430) p.set(x, y, g, 200); } return p; });
  /** A creature in the wild: its own card picture, brought down to pixels. */
  const beast = id => { const k = 'beast-' + id; if (arts.has(k)) return arts.get(k); const q = (pics[id] ??= (body(id).then(c => (q.c = c)), {})), i = q.c; if (!i) return null; return art(k, () => { const c = document.createElement('canvas'); c.width = 40; c.height = 48; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, 40, 48); return shrink(c); }); };
  /** A guardian: its card's creature, as large as a hill. Lying down it is only the part above its knees, with its eye shut or its lamp out. */
  const colossus = (id, up, eye) => { const k = `hill-${id}-${up}-${eye}`; if (arts.has(k)) return arts.get(k); const q = (pics[id] ??= (body(id).then(c => (q.c = c)), {})), i = q.c; if (!i) return null; return art(k, () => { const c = document.createElement('canvas'); c.width = 170; c.height = 204; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(dressed(id, i, eye), 0, 0, 170, 204); const p = shrink(c, up ? 198 : 158); return eye ? aglow(id, p) : p; }); };
  const markArt = k => art('mark-' + k, () => { const C = { play: [[240, 87, 58], [255, 246, 226]], keeper: [[237, 183, 72], [40, 20, 40]], want: [[53, 182, 164], [255, 255, 255]], alert: [[240, 87, 58], [255, 255, 255]], look: [[255, 244, 200]] }[k]; if (k === 'look') return new Px(9, 9).each((x, y) => { const a = Math.abs(x - 4), b = Math.abs(y - 4); return a * b < 1 && a + b < 5 || a + b < 3 ? [...C[0], 200] : null; }); const p = new Px(13, 16); for (let y = 1; y < 15; y++) for (let x = 1; x < 12; x++) if (!((x === 1 || x === 11) && (y === 1 || y === 14))) p.set(x, y, mix(C[0], [255, 255, 255], y < 3 ? 0.35 : 0), 200); const g = k === 'alert' ? ['.##.', '.##.', '.##.', '.##.', '....', '.##.'] : k === 'want' ? ['.###.', '#...#', '...#.', '..#..', '.....', '..#..'] : ['..#..', '.###.', '#####', '#####', '.###.', '..#..']; g.forEach((r, y) => [...r].forEach((c, x) => c === '#' && p.set(x + (k === 'alert' ? 4 : 4), y + 5, C[1], 200))); return p.outline(); });
  const dot = (k, c, w, h, lit) => art('dot-' + k, () => new Px(w, h).each(() => [...c, lit ? 200 : 255]));

  const isOpen = id => id !== 'unwritten' || P.isOpen(G.S, id);
  function makeChunk(i, j) {
    const layer = free.pop(), m = new Mesh(3000), X = i * CH, Z = j * CH, rock = (x, y) => tileX(map, x, y) === T.rock, clos = (x, y) => map === 'over' && !isOpen(regX(x, y)), at = (x, y) => (clos(x, y) || (map === 'over' && off(x, y)) ? T.paper : tileX(map, x, y)); V.ground(layer, groundTile(...(map === 'over' ? [map, i, j, isOpen('unwritten')] : [map, i, j, true])).d);
    const top = (x, y) => (map !== 'over' ? 1.5 + 0.3 * Math.floor(h2(x >> 1, y >> 1) * 2) : 0.7 + 0.28 * Math.floor(vn(x / 2.4, y / 2.4) * 4) + (rock(x + 1, y) && rock(x - 1, y) && rock(x, y + 1) && rock(x, y - 1) ? 0.55 : 0)), up = (x, y) => (at(x, y) === T.rock ? top(x, y) : 0);
    m.quad([X, 0, Z], [X + CH, 0, Z], [X + CH, 0, Z + CH], [X, 0, Z + CH], [0, 0, 1, 1], { l: layer, n: [0, 1, 0] });
    for (let b = 0; b < CH; b++) for (let a = 0; a < CH; a++) {
      const x = X + a, z = Z + b, t = at(x, z); if (t === T.paper) continue; const [cx, cz] = clampMap(map, x, z), p = palette(map, cx, cz), rg = map === 'over' ? regX(x, z) : 'cave', r = h2(x * 3 + 1, z * 5 + 2);
      if (t === T.rock) { const y = top(x, z), sd = (x * 3 + z) & 3, c = art(`cliff${p.rock}${sd}`, () => cliff(p.rock, 60, sd * 4.3)), f = (q0, q1, q2, q3, y0) => m.quad(q0, q1, q2, q3, [c[0], c[1], c[0] + (c[2] - c[0]) * 0.5, c[1] + (c[3] - c[1]) * Math.min(1, (y - y0) / 3)]); m.quad([x, y, z], [x + 1, y, z], [x + 1, y, z + 1], [x, y, z + 1], [a / CH, b / CH, (a + 1) / CH, (b + 1) / CH], { l: layer, n: [0, 1, 0] }); const s = up(x, z + 1), w = up(x - 1, z), e = up(x + 1, z), n = up(x, z - 1); if (s < y) f([x, y, z + 1], [x + 1, y, z + 1], [x + 1, s, z + 1], [x, s, z + 1], s); if (w < y) f([x, y, z], [x, y, z + 1], [x, w, z + 1], [x, w, z], w); if (e < y) f([x + 1, y, z + 1], [x + 1, y, z], [x + 1, e, z], [x + 1, e, z + 1], e); if (n < y) f([x + 1, y, z], [x, y, z], [x, n, z], [x + 1, n, z], n); }
      else if (t === T.tree) { const v = (x * 7 + z * 13 + ((x * z) % 5)) % 3, q = art(`tree-${p.kind}-${v}-${p.tree}`, () => tree(p.kind, v, p)), s = 0.92 + r * 0.3; m.stand(x + 0.5 + (r - 0.5) * 0.4, -0.03, z + 0.62 + (h2(z, x) - 0.5) * 0.3, 2.8 * s, 3.9 * s, q, { flip: r > 0.5, sway: ['flat', 'brick', 'paper'].includes(p.kind) ? 0.004 : 0.045 }); }
      else if (t === T.ground && map === 'over' && r < { ossuary: 0.2, cairn: 0.3, cindermarch: 0.3, unwritten: 0.1 }[rg] + 0 || t === T.ground && map === 'over' && !['ossuary', 'cairn', 'cindermarch', 'unwritten'].includes(rg) && r < 0.66) for (let k = 0; k < (r < 0.3 ? 2 : 1); k++) { const u = h2(x + k * 9, z * 3), v = h2(z + k * 5, x * 7), q = Math.floor(h2(x * 11 + k, z * 7) * 8); m.stand(x + 0.1 + u * 0.8, -0.02, z + 0.15 + v * 0.75, 0.7, 0.66, art(`tuft-${rg}-${q}`, () => tuft(rg, q, p)), { sway: 0.03, flip: u > 0.5 }); }
    }
    return { layer, m: V.mesh(m.done()), i, j };
  }
  /** Houses and landmarks of one region. They never change, so they are built once. */
  function makeSet(id) { const a = WD.area(id), [ox, oz] = map === 'over' ? WD.origin(id) : [0, 0], m = new Mesh(9000), lamps = [], spin = [], smoke = []; a?.objs.forEach((o, n) => { const p = palette(map, ox + o.x, oz + o.y); if (o.k === 'house') { lamps.push(...house(m, art, o, p, n, ox + o.x, oz + o.y)); if (['gable', 'snow', 'brick'].includes(p.kind)) smoke.push([ox + o.x + o.w * (p.kind === 'brick' ? 0.18 : n % 2 ? 0.22 : 0.78), 3.6, oz + o.y + o.h / 2 + 0.3, n]); } if (o.k === 'land') { const q = palette(map, ox + o.x, oz + o.y); lamps.push(...landmark(m, art, o, q, ox + o.x, oz + o.y, art(`tree-${q.kind}-0-${q.tree}`, () => tree(q.kind, 0, q)))); if (o.type === 'wheel') spin.push([ox + o.x + o.w / 2, 4.6, oz + o.y + o.h / 2 + 0.95]); if (o.type === 'furnace') smoke.push([ox + o.x + o.w / 2, 5, oz + o.y + o.h / 2, n]); } }); return { m: m.n ? V.mesh(m.done()) : null, lamps, spin, smoke }; }

  const lens = () => { const a = V.w / V.h, wide = Math.max(8.4, Math.min(17.5, a * 10)), fov = a > 1.15 ? 0.52 : 0.7, tall = wide / a; return { wide, fov, pitch: a > 1.15 ? 0.69 : 0.86, dist: tall / 2 / Math.tan(fov / 2), deep: a > 1.15 ? 4.2 : 6.5, reach: Math.max(13, Math.min(18, wide * 0.95)) }; };
  const self = {
    slow: V.slow,
    fit(w, h, lean) { const dpr = Math.min(lean ? 1 : 2, window.devicePixelRatio || 1) * [1, 0.85, 0.6][lean]; V.size(Math.round(w * dpr), Math.round(h * dpr), lean); self.k = V.w / w; },
    /** What a press at this place on the screen means, as a tile. */
    pick(x, y) { const px = x * self.k, py = y * self.k; let best = null; for (const t of hot) { const [a, b, , s] = V.project(t.x, 0, t.z), h = b - V.project(t.x, t.h, t.z)[1]; if (Math.abs(px - a) < (t.w / 2) * s && py < b + 0.1 * s && py > b - h && (!best || t.z > best.z)) best = t; } if (best) return [best.gx, best.gy]; const [u, v] = V.floor(px, py); return [Math.floor(u), Math.floor(v)]; },
    /** Where a tile is on the screen, in page pixels. */
    place(gx, gy) { const q = V.project(gx + 0.5, 0, gy + 0.5); return [q[0] / self.k, q[1] / self.k]; },
    reset() { wipe(); mood = null; cam = null; },
    draw(R, now, still) {
      const S = G.S, w = S.world, t = Math.min(1, R.t), x = R.from[0] + (w.x - R.from[0]) * t, y = R.from[1] + (w.y - R.from[1]) * t, time = (now / 1000) % 4000, here = w.map === 'over' ? WD.regionAt(w.x, w.y) : w.map, nine = isOpen('unwritten');
      if (map !== w.map || openNine !== nine || sy > ATLAS * 0.86) { wipe(); map = w.map; openNine = nine; mood = null; cam = null; }
      // Near something as large as a guardian the view steps back and turns a little towards it, so that you can see who you are talking to.
      let pull = 0, big = null; if (map === 'over' && !R.shot) for (const o of WD.area(here).objs) if (o.k === 'hill') { const [ox, oy] = WD.origin(here), hx = ox + o.x + o.w / 2, hz = oy + o.y + o.h, d = Math.hypot(Math.max(0, Math.abs(x + 0.5 - hx) - o.w / 2), y + 0.5 - hz), k = Math.max(0, Math.min(1, (8 - d) / 5)); pull = k * k * (3 - 2 * k); big = [hx, hz]; }
      awe = still || !cam ? pull : awe + (pull - awe) * Math.min(1, R.dt / 420); const C = lens(), tallView = V.w < V.h * 1.15, out = 1 + awe * (tallView ? 0.5 : 0.3), side = big ? (big[0] - x - 0.5) * pull * 0.45 : 0, goal = [x + 0.5 + side, 0.75 + pull * 1.5, y + 0.5]; C.wide *= out; C.dist *= out; C.reach = Math.min(21, C.reach * out); cam = cam && !still && Math.hypot(cam[0] - goal[0], cam[2] - goal[2]) < 6 ? cam.map((v, i) => v + (goal[i] - v) * Math.min(1, R.dt / 110)) : goal; Object.assign(C, { at: cam }, R.shot?.lens); // a shot is how tools/scenes.mjs takes its pictures: another lens, and nobody in the middle
      const now24 = hour(S), gap = clock === null || still ? 0 : (((now24 - clock) % 24) + 24) % 24; clock = gap === 0 || gap > 23.9 ? now24 : (clock + Math.min(gap, R.dt * 0.007)) % 24; // after a rest the hours go by while you watch
      const want = map === 'over' && !KEPT[here] ? atHour(moodFor(map, here), clock) : moodFor(map, here); if (!mood || still) mood = { ...want }; else { const k = 1 - Math.exp(-R.dt / 700); for (const q in want) mood[q] = Array.isArray(want[q]) ? want[q].map((v, i) => mood[q][i] + (v - mood[q][i]) * k) : typeof want[q] === 'number' ? mood[q] + (want[q] - mood[q]) * k : want[q]; }
      // Which ground is in view: a wedge that widens into the distance.
      const ht = Math.sin(C.pitch) * C.dist, back = Math.cos(C.pitch) * C.dist, far = Math.min(24, ht / Math.tan(Math.max(0.1, C.pitch - C.fov / 2)) - back), nearZ = back - ht / Math.tan(C.pitch + C.fov / 2) + 1, need = []; for (let j = Math.floor((cam[2] - far) / CH); j <= Math.floor((cam[2] + nearZ + 1.5) / CH); j++) { const dz = Math.max(-far, j * CH - cam[2]), half = (C.wide / 2) * ((C.dist - dz * Math.cos(C.pitch)) / C.dist) + 2; for (let i = Math.floor((cam[0] - half) / CH); i <= Math.floor((cam[0] + half) / CH); i++) { if (map !== 'over') { const a = WD.area(map); if ((i + 1) * CH < -6 || (j + 1) * CH < -6 || i * CH > a.w + 6 || j * CH > a.h + 6) continue; } need.push([Math.hypot((i + 0.5) * CH - cam[0], (j + 0.5) * CH - cam[2]), i, j]); } }
      need.sort((a, b) => a[0] - b[0]); const t0 = performance.now(), budget = R.warm ? 7 : 500; const list = []; for (const [, i, j] of need) { const k = i + ',' + j; let c = chunks.get(k); if (!c && performance.now() - t0 < budget) { if (!free.length) { let worst = null, wd = -1; for (const [q, v] of chunks) { const d = Math.hypot((v.i + 0.5) * CH - cam[0], (v.j + 0.5) * CH - cam[2]); if (d > wd) { wd = d; worst = q; } } const v = chunks.get(worst); V.free(v.m); free.push(v.layer); chunks.delete(worst); } c = makeChunk(i, j); chunks.set(k, c); } if (c) list.push(c.m); } R.warm = true;
      const ids = map === 'over' ? [...new Set([[-C.wide, -far], [C.wide, -far], [-C.wide, nearZ + 6], [C.wide, nearZ + 6], [0, 0]].map(([a, b]) => regX(Math.round(cam[0] + a), Math.round(cam[2] + b))))].filter(isOpen) : [map], lights = [], L = (x, y, z, r, c, k = 1) => lights.push([x, y, z, r, rgb(c, 2.1 * k * mood.lamp)]);
      D.n = 0; hot = []; bare = !!R.shot;
      for (const id of ids) {
        let s = sets.get(id); if (!s) { s = makeSet(id); sets.set(id, s); } if (s.m) list.push(s.m); for (const [a, b, c, r, k = 1, fire] of s.lamps) L(a, b, c, r, fire ? '#ff7a2a' : '#ffb45e', k); for (const q of s.spin) wheel(D, art, ...q, still ? 0.4 : time * 0.35);
        const fast = V.lean < 2 && !still; if (fast) for (const [a, b, c, n] of s.smoke) for (let i = 0; i < 5; i++) { const f = (time * 0.13 + i / 5 + n * 0.37) % 1, z = 0.3 + f * 0.45, k = f < 0.35 ? 0 : f < 0.7 ? 1 : 2; D.stand(a + Math.sin(f * 5 + n) * 0.14 + f * 0.8 * mood.wind, b + f * 2, c, z, z, art('puff' + k, () => new Px(8, 8).each((u, v) => { const e = Math.hypot(u - 3.5, v - 3.5); return e > 3.8 || h2(u + 9, v + k * 20) < k * 0.34 ? null : u + v < 6 ? [236, 230, 228] : [196, 188, 196]; })), { flat: true }); }
        const a = WD.area(id), [ox, oz] = map === 'over' ? WD.origin(id) : [0, 0]; WD.things(S, id).forEach((o, n) => { const [lx, ly] = WD.spotOf(S, o), gx = ox + lx, gy = oz + ly; if (Math.abs(gx - cam[0]) > C.wide * 1.3 + 6 || gy - cam[2] < -far - 3 || gy - cam[2] > nearZ + 5 || !WD.present(S, o)) return; standing(o, gx, gy, n, L, now, still, S, w); });
      }
      if (map === 'over') for (const [a, b] of WD.adjacentPairs) if (P.isOpen(S, a) !== P.isOpen(S, b)) { const [p, q] = WD.border(a, b, P.isOpen(S, a)); D.stand(p + 0.5, 0, q + 0.6, 1.5, 1.95, propArt('gate', 0)); }
      const step = R.t < 1 && !still ? 1 + (R.stepN % 2) : 0, mv = R.t < 0.78 ? step : 0, me = art(`p-you-${w.dir ?? 2}-${mv}`, () => person(LOOKS.you, w.dir ?? 2, mv)); if (!R.shot) D.stand(x + 0.5, 0, y + 0.72, 1.24, 1.92, me, { ghost: true }); if (!R.shot && mood.night > 0.4) lights.unshift([x + 0.5 + [0, 0.5, 0, -0.5][w.dir ?? 2], 1.1, y + 1.25, mood.sun ? 5 : 8.5, rgb('#ffbe6e', mood.sun ? 1.5 : 4.2)]);
      if (R.alert) { const [rx, rz] = map === 'over' ? WD.origin(here) : [0, 0]; D.stand(rx + R.alert.x + 0.5, 2.05, rz + R.alert.y + 0.74, 0.95, 1.15, markArt('alert'), { flat: true }); }
      const late = map === 'over' && !KEPT[here] ? light(clock).night : 0; if (!still && late > 0.5) afterDark(time, C, ids, here); if (!still && mood.air !== 'none') air(time, C, late > 0.5);
      lights.sort((a, b) => Math.hypot(a[0] - cam[0], (a[2] - cam[2]) * 0.8) - a[3] * 0.5 - Math.hypot(b[0] - cam[0], (b[2] - cam[2]) * 0.8) + b[3] * 0.5);
      V.refill(dyn, D.d, D.n); list.push(dyn); V.draw(C, mood, list, lights, bare ? [-99, 0.8, -99] : [x + 0.5, 0.8, y + 0.7], time, still); self.at = cam; self.ready = need.length === list.length - 1 - ids.filter(i => sets.get(i).m).length;
    },
    close() { V.close(); },
  };
  function standing(o, gx, gy, n, L, now, still, S, w) {
    const cx = gx + 0.5, [ow, oh] = size(o), bob = still ? 0 : Math.sin(now / 300 + n) * 0.05, mark = (k, h) => { if (bare) return; const look = k === 'look'; D.stand(cx, h + bob, gy + 0.76, look ? 0.5 : 0.62, look ? 0.5 : 0.78, markArt(k), { flat: true }); }, touch = (ww, h, z = gy + 0.72) => hot.push({ x: cx, z, w: ww, h, gx, gy });
    if (o.k === 'house') return hot.push({ x: gx + ow / 2, z: gy + oh, w: ow, h: 2, gx: gx + (ow >> 1), gy: gy + oh - 1 }); if (o.k === 'land') return;
    if (o.k === 'npc' || o.k === 'folk') { const npc = o.k === 'npc', dx = w.x - gx, dy = w.y - gy, d = Math.abs(dx) + Math.abs(dy) < 3 ? (Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy < 0 ? 0 : 2) : o.dir ?? 2, k = lookOf(o), br = still ? 0 : 0.02 * Math.sin(now / 520 + n * 1.7); D.stand(cx, 0, gy + 0.72, 1.24, 1.92 + br, art(`p-${k.join()}-${d}`, () => person(k, d)), { ghost: true }); touch(0.95, 1.8); if (npc ? !S.beat[o.id] : J.folkWants(S, o.id)) mark(npc ? (PEOPLE[o.id].keeper ? 'keeper' : 'play') : 'want', 2.05); return; }
    if (o.k === 'hill') { const m = guardianMood(S, o.hold), up = m === 'up', q = colossus(TRIALS[o.hold].card, up, m !== 'asleep'), X = gx + ow / 2, br = still ? 0 : 0.07 * Math.sin(now / 1300), tall = up ? 8.9 : 7.1; const wades = LIGHT[TRIALS[o.hold].card]; if (q) D.stand(X, wades && up ? -0.3 : -0.06, gy + oh - 0.1, 7.7, tall + br, q); const lamp = wades, Z = gy + oh - 0.1, px = X + (lamp?.at[0] || 0) * 7.7; if (q && lamp) { // standing in the sea: broken water round its legs, and when it is awake, a beam that goes round
        const a = still ? 2.7 : now / 3800, py = (up ? lamp.at : lamp.low)[1] * tall; lamp.legs[up ? 'up' : 'low'].forEach(([x, s], i) => { const k = still ? 0 : Math.floor(now / 420 + i) % 3, z = Z + 0.12, r = 1.5 * s; D.quad([X + x * 7.7 - r, 0.05, z - r * 0.5], [X + x * 7.7 + r, 0.05, z - r * 0.5], [X + x * 7.7 + r, 0.05, z + r * 0.5], [X + x * 7.7 - r, 0.05, z + r * 0.5], art('ripple' + k, () => ripple(k)), { n: [0, 1, 0], k: -2 }); });
        if (m !== 'asleep') { L(px, py - 1, Z + 1.6, 4.5, '#ffe9a0', 1); for (const t of up ? [a, a + Math.PI] : [a]) { const c = Math.cos(t), s = Math.sin(t), e = 8.5, w = 1.15, at = (l, v) => [px + c * l - s * v, py - l * 0.16, Z + 0.15 + (s * l + c * v) * 0.8]; D.quad(at(0.3, -w), at(e, -w), at(e, w), at(0.3, w), art('beam', beam), { n: [0, 1, 0], k: -2 }); L(px + c * 7, 1, Z + s * 6, 4, '#ffe49a', 1.2); } }
      }
      if (up) { if (!lamp) L(X + 2.4, 3, gy + oh + 1, 5, '#ffe9a0', 1.3); if (!bare) D.stand(lamp ? px : X, tall + (lamp ? -0.55 : 0.4) + bob, gy + oh, 0.9, 1.1, markArt('keeper'), { flat: true }); } return hot.push({ x: X, z: gy + oh, w: ow - 0.6, h: tall - 2, gx: gx + (ow >> 1), gy: gy + oh - 1 }); }
    if (o.k === 'root' || o.decide) {
      const now3 = S.chose[o.hold || o.decide] || '', wait = o.decide && canChoose(S, o.decide), st = wait ? 'shoot' : now3; if (o.decide || o.text) { if (st === 'grow' || wait) L(cx + 0.5, 1.6, gy + 1.2, 3, '#ffe9a0', 1.2); const [key, make] = endArt(!!o.text && !o.decide, st); D.stand(cx + 0.12, -0.08, gy + 0.74, 2.6, 2.8, art('stump-' + key, make), { ghost: true }); touch(1.9, 1.9); if (wait) mark('want', 2.6); else if (o.decide && !w.clues.includes(o.id)) mark('look', 1.9); return; }
      const g = 0.03, z = gy + 0.5; D.quad([gx, g, z - 0.85], [gx + 1, g, z - 0.85], [gx + 1, g, z + 0.85], [gx, g, z + 0.85], art(`strip-${o.i}-${now3}`, () => strip(o.i, now3)), { n: [0, 1, 0] });
      if (now3 === 'grow' && o.i % 3 !== 1) { const q = o.i % 8, up = o.i % 2; D.stand(gx + 0.3 + (q % 3) * 0.2, 0.08, gy + (up ? 0.16 : 0.86), 0.8, 1, art('sprout' + q, () => sprout(q)), { sway: still ? 0 : 0.03 }); if (q % 2 === 0) L(cx, 0.8, gy + 1, 1.8, q % 4 ? '#ffb0d8' : '#a8d0ff', 0.8); } return;
    }
    if (o.k === 'trace') { const g = 0.035, z = gy + 0.5; D.quad([cx - 0.84, g, z - 0.6], [cx + 0.84, g, z - 0.6], [cx + 0.84, g, z + 0.6], [cx - 0.84, g, z + 0.6], art('trace-' + o.look, () => trace(o.look)), { n: [0, 1, 0] }); touch(1.3, 0.5); if (!isRead(S, o.card)) mark('look', 0.75); return; }
    if (o.k === 'home') { const q = beast(o.id), hop = still ? 0 : Math.max(0, Math.sin(now / 620 + n * 2.1)) * 0.09; L(cx, 0.9, gy + 1.3, 2.8, '#ffd98a', 1.1); if (q) D.stand(cx, hop, gy + 0.72, 1.5, 1.84, q, { ghost: true }); touch(1.2, 1.7); return; }
    if (o.k === 'wild') { const q = beast(o.card), f = still ? 0.1 : 0.12 + 0.1 * Math.sin(now / 700); L(cx, 1, gy + 1.4, 3.6, '#ffe9a0', 1.6 / Math.max(0.5, mood.lamp)); if (q) D.stand(cx, f, gy + 0.72, 1.9, 2.35, q, { ghost: true }); touch(1.4, 2); return; }
    let k = o.k, st = 0, c, W1 = 1.3, H1 = 1.8; const glow = (h, r, col = '#ffb45e', g = 1) => L(cx, h, gy + 1.1, r, col, g);
    if (k === 'chest') st = S.world.flags['chest:' + o.id] ? 1 : 0; if (k === 'node') { const z = WD.puzzleOf(o.set); k = z.kind; st = S.world.flags['seq:' + o.set] || (w.seq[o.set] || []).includes(o.i) ? 1 : 0; c = z.colors[o.i]; if (st) glow(1.5, 3.2, c, 1.4); } if (k === 'site') { st = S.sites[HOLDS[o.h].site.id] ? 1 : 0; if (!st) glow(0.8, 2.6, '#ffe39a'); } if (k === 'door') st = S.gate ? 1 : 0; if (k === 'gate' && S.world.flags[o.flag]) return; if (k === 'prop') { k = o.type; if (k === 'lamp') { st = 1; c = '#ffe28a'; glow(1.7, 4.6); } } if (k === 'bloom') { c = GLOW[o.el]; st = S.world.flags['bloom:' + o.id] ? 1 : 0; if (!st) glow(0.6, 1.9, c, 1.2); } if (k === 'chest' && !st && habit(S, 'eye')) mark('look', 1.3); if (k === 'lore' && !w.clues.includes(o.id)) mark('look', 1.5); if (k === 'cave') { W1 = 2.1; H1 = 2.5; }
    D.stand(cx, 0, gy + (k === 'cave' ? 0.35 : 0.72), W1, H1, propArt(k, st, c), { ghost: !['cave', 'door', 'shelf', 'gate'].includes(k) }); if (k !== 'prop' && o.k !== 'prop') touch(1, ['node', 'bloom', 'chest', 'lore'].includes(o.k) ? 0.85 : 1.3);
  }
  /** Rain, snow, sparks, leaves: small things adrift round the player. Worked out from the clock, so nothing is stored. */
  /** What comes out when the sun has gone: fireflies over the grass, and moths at whatever is lit. */
  function afterDark(t, C, ids, here) {
    const X = C.wide * 0.62, m = (a, b) => ((a % b) + b) % b, glow = art('firefly', () => new Px(7, 7).each((x, y) => { const d = Math.hypot(x - 3, y - 3); return d < 1.1 ? [252, 255, 196, 200] : d < 2.3 ? [196, 244, 92, 200] : d < 3.2 && (x + y) % 2 ? [92, 160, 60, 200] : null; }));
    if (GRASSY.has(here)) for (let i = 0; i < (V.lean ? 26 : 44); i++) { const beat = Math.sin(t * (0.7 + h2(i, 5) * 0.8) + i * 2.4); if (beat < -0.25) continue; const x = cam[0] - X + m(h2(i, 3) * 2 * X - cam[0], 2 * X) + Math.sin(t * 0.5 + i) * 0.7, z = cam[2] - 11 + m(h2(i, 9) * 17 - cam[2], 17) + Math.cos(t * 0.37 + i * 1.7) * 0.7, tx = Math.floor(x), tz = Math.floor(z); const on = WD.tileAt(map, tx, tz); if (on !== T.ground && on !== T.tree) continue; const k = 0.1 + 0.16 * Math.min(1, 0.25 + beat); D.stand(x, (on === T.tree ? 1.9 : 0.35) + h2(i, 13) * 1.1 + Math.sin(t * 0.9 + i) * 0.18, z, k, k, glow, { flat: true }); }
    const lamps = ids.flatMap(id => sets.get(id)?.lamps || []).filter(l => Math.abs(l[0] - cam[0]) < C.wide && Math.abs(l[2] - cam[2]) < 11).slice(0, V.lean ? 3 : 8);
    lamps.forEach(([a, b, c], n) => { for (let i = 0; i < 2; i++) { const s = t * (1.5 + i * 0.5) + n * 2.1 + i * 3, f = Math.sin(t * 17 + n + i * 2) > 0 ? 0 : 1, r = 0.5 + 0.2 * Math.sin(t * 0.8 + n + i); D.stand(a + Math.cos(s) * r, b - 0.1 + Math.sin(s * 1.7) * 0.28, c + 0.42 + Math.sin(s) * 0.16, 0.36, 0.25, art('moth' + f, () => new Px(9, 6).art(f ? ['.........', '.aa...aa.', 'aabb.bbaa', '.abbcbba.', '..a.c.a..', '....c....'] : ['.a.....a.', '.aa...aa.', '.abb.bba.', '..abcba..', '...aca...', '....c....'], { a: [246, 232, 196], b: [214, 176, 120], c: [96, 64, 52] })), { flat: true }); } });
  }
  function air(t, C, late) {
    const A = { rain: [70, [0.4, -9, 0], [205, 228, 242], 1, 9], snow: [70, [0.5, -0.8, 0.2], [255, 255, 255], 2, 2], ash: [46, [0.5, 0.7, 0], [255, 160, 80], 2, 2, 1], leaf: [22, [1, -0.6, 0.2], [232, 176, 72], 4, 3], dust: [50, [2.6, 0.05, 0], [255, 236, 190], 2, 1], mote: [34, [0.15, 0.1, 0], [255, 214, 120], 2, 2, 1], wind: [14, [7, 0.1, 0], [255, 255, 255], 18, 1], paper: [20, [0.5, 0.2, 0], [255, 250, 236], 5, 4], gull: [26, [0.3, 0.1, 0], [255, 244, 214], 1, 1, 1] }[mood.air]; if (!A) return; const [N, v, c, w, h, lit] = A, q = dot(mood.air, c, w, h, lit), X = C.wide * 1.25, Zr = 20, Yr = 6.5, m = (a, b) => ((a % b) + b) % b;
    for (let i = 0; i < (V.lean ? N >> 1 : N); i++) { const a = h2(i, 3), b = h2(i, 7), s = h2(i, 11), sp = 0.6 + s * 0.8, x = cam[0] - X + m(a * 2 * X + v[0] * t * sp - cam[0], 2 * X), y = m(b * Yr + v[1] * t * sp, Yr), z = cam[2] - 14 + m(s * Zr * 7 + v[2] * t - cam[2], Zr), k = 1 / 20; D.stand(x + Math.sin(t * (1 + s) + i) * 0.25, y, z, w * k, h * k, q, { flat: true }); }
    if (mood.air === 'gull' && !late) for (let i = 0; i < 3; i++) { const f = Math.sin(t * 6 + i * 2) > 0 ? 0 : 1, x = cam[0] - 14 + m(t * 1.5 + i * 9 - cam[0], 28); D.stand(x, 5.2 + i * 0.5 + Math.sin(t + i) * 0.3, cam[2] - 3 - i * 2.5, 0.8, 0.4, art('gull' + f, () => new Px(16, 8).art(f ? ['................', '................', '.##..........##.', '..####....####..', '....########....', '......####......'] : ['##............##', '.##..........##.', '..###......###..', '...###....###...', '.....######.....', '......####......'], { '#': [250, 250, 246] }))); }
  }
  return self;
}

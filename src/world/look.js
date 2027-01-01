// What can be seen from where you stand, in words: who and what is near, which way, and how many steps. No drawing, no DOM.
import * as WD from './index.js';
import { T } from './build.js';
import { PEOPLE, HOLDS } from '../data/world.js';
import { FOLK } from '../data/folk.js';
import { ELEMENTS } from '../engine/constants.js';
import { called } from '../game/life.js';
import { mood } from '../game/trials.js';
import { TRIALS } from '../data/trials.js';
import { isRead } from '../game/signs.js';

export const SEE = [12, 9]; // as far as the picture shows on a wide screen
const LAND = { lighthouse: 'The lighthouse', wheel: 'The water wheel', ribs: 'The great ribs', monastery: 'The monastery', greattree: 'The great tree', furnace: 'The furnace', eclipsegate: 'The eclipse gate', belltower: 'The bell tower' };
const WAY = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
const UNDER = { [T.water]: 'water', [T.ice]: 'ice', [T.plank]: 'planks' };
/** One of eight directions for an offset, north being up the map. */
export const heading = (dx, dy) => (dx || dy ? WAY[Math.round(Math.atan2(dx, -dy) / (Math.PI / 4) + 8) % 8] : '');

/** What to call something, and a few words on its state where a picture would show it. */
export function nameOf(S, o) {
  const f = S.world.flags;
  switch (o.k) {
    case 'npc': return [PEOPLE[o.id].name, S.beat[o.id] ? 'plays cards. You have won here' : 'plays cards'];
    case 'folk': return [FOLK[o.id].name, ''];
    case 'home': return [called(S, o.id), 'lives here'];
    case 'house': return [o.name, o.act === 'shop' ? 'a shop' : o.act === 'inn' ? 'an inn' : ''];
    case 'sign': return ['A signpost', ''];
    case 'chest': return ['A chest', f['chest:' + o.id] ? 'empty' : 'shut'];
    case 'node': { const z = WD.puzzleOf(o.set); return [`The ${z.names[o.i]} ${z.kind}`, f['seq:' + o.set] || (S.world.seq[o.set] || []).includes(o.i) ? 'touched' : '']; }
    case 'lore': return [o.name, ''];
    case 'site': return [HOLDS[o.h].site.name, ''];
    case 'wild': return ['A wild creature', 'keeping still'];
    case 'trace': return [o.name, isRead(S, o.card) ? 'you have read it' : 'something left it'];
    case 'hill': return [TRIALS[o.hold].look, mood(S, o.hold) === 'asleep' ? 'quiet' : 'awake'];
    case 'bench': return ['A binder’s bench', 'for making cards'];
    case 'bloom': return [`Flowers of ${ELEMENTS[o.el].name.toLowerCase()}`, f['bloom:' + o.id] ? 'picked' : 'ready to pick'];
    case 'cave': return [o.to === 'out' ? 'The way out' : WD.CAVES[o.to].name, o.to === 'out' ? '' : 'a way in'];
    case 'gate': return ['A gate', f[o.flag] ? 'open' : 'shut'];
    case 'door': return ['The door', S.gate ? 'open' : 'shut'];
    case 'table': return ['The table in the middle', ''];
    case 'land': return [LAND[o.type], 'a landmark'];
    default: return null; // small scenery
  }
}

/** Every tile that can be walked to from here and the number of tiles it takes, nearest first. */
function reachOf(S, map, x, y, limit = 9000) {
  const d = new Map([[x * 4096 + y, 0]]), q = [[x, y, 0]];
  for (let i = 0; i < q.length && i < limit; i++) { const [a, b, n] = q[i]; for (const [X, Y, , via] of WD.steps(S, map, a, b)) { const k = X * 4096 + Y; if (!d.has(k)) { d.set(k, n + via.length); q.push([X, Y, n + via.length]); } } }
  return { d, q };
}
/** { place, ground, free, things, ways }. Things and ways are nearest first, each with a name, a note, a direction, the walk in steps (null if there is none) and where to go. */
export function around(S, map, x, y) {
  const l = WD.locate(map, x, y); if (!l?.a) return null; const { d, q } = reachOf(S, map, x, y), at = (X, Y) => d.get(X * 4096 + Y) ?? null, seen = [], best = L => L.filter(n => n !== null).sort((a, b) => a - b)[0] ?? null;
  const ids = map === 'over' ? [...new Set([-1, 0, 1].flatMap(j => [-1, 0, 1].map(i => WD.regionAt(x + i * SEE[0], y + j * SEE[1]))))].filter(Boolean) : [map];
  for (const id of ids) { const a = WD.area(id); if (!a) continue; const [rx, ry] = map === 'over' ? WD.origin(id) : [0, 0];
    for (const o of WD.things(S, id)) {
      const n = nameOf(S, o); if (!n || WD.underfoot(o) || !WD.present(S, o)) continue; const [sx, sy] = WD.spotOf(S, o), [w, h] = WD.size(o), X = rx + sx, Y = ry + sy, cx = Math.max(X, Math.min(X + w - 1, x)), cy = Math.max(Y, Math.min(Y + h - 1, y)); if (Math.abs(cx - x) > SEE[0] || Math.abs(cy - y) > SEE[1]) continue;
      const door = o.k === 'house' ? WD.doorOf({ ...o, x: sx, y: sy }) : null, beside = []; for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) if ((i < 0 || i >= w) !== (j < 0 || j >= h)) beside.push(at(X + i, Y + j));
      const steps = door ? at(rx + door[0], ry + door[1]) : o.k === 'cave' ? at(X, Y) : best(beside), to = [X + (w >> 1), o.k === 'house' || o.k === 'hill' ? Y + h - 1 : Y + (h >> 1)]; seen.push({ k: o.k, name: n[0], note: n[1], way: heading(to[0] - x, to[1] - y), steps, to, far: Math.hypot(cx - x, cy - y) });
    } }
  const ways = []; if (map === 'over') { const done = new Set([l.id]); for (const [a, b] of q) { const r = WD.regionAt(a, b); if (done.has(r)) continue; done.add(r); ways.push({ k: 'way', name: HOLDS[r].name, note: S.visited.includes(r) ? 'you have been there' : 'new to you', way: heading(a - x, b - y), steps: at(a, b), to: [a, b] }); } }
  seen.sort((a, b) => (a.steps ?? 999 + a.far) - (b.steps ?? 999 + b.far) || a.far - b.far); ways.sort((a, b) => a.steps - b.steps);
  return { place: map === 'over' ? WD.placeName(l.id, l.x, l.y) : WD.CAVES[map].name, region: map === 'over' ? HOLDS[l.id].name : '', ground: UNDER[WD.tileAt(map, x, y)] || '', free: [[0, -1, 'north'], [1, 0, 'east'], [0, 1, 'south'], [-1, 0, 'west']].filter(([a, b]) => WD.walkable(S, map, x + a, y + b)).map(a => a[2]), things: seen, ways };
}
/** "5 steps north-east", "right beside you, to the north", or that there is no way there. */
export const where = t => (t.steps === null ? `${t.way || 'here'}, no way there from here` : t.steps <= (t.k === 'way' || t.k === 'cave' ? 1 : 0) ? `right beside you${t.way ? ', ' + t.way : ''}` : `${t.steps} step${t.steps === 1 ? '' : 's'}, ${t.way || 'here'}`);
export const list = L => (L.length < 2 ? L.join('') : `${L.slice(0, -1).join(', ')} and ${L.at(-1)}`);

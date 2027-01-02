// The walkable world on screen: camera, movement, taps, and handing encounters to encounters.js.
import { arrival } from './arrival.js';
import { G, $, $$, on, asset, silk, save, toast, scene, sheet, wait } from '../core.js';
import { have, ahead } from '../pictures.js';
import * as E from '../encounters.js';
import * as snd from '../audio.js'; import { horn } from '../horn.js';
import * as WD from '../../world/index.js';
import { T } from '../../world/build.js';
import { PEOPLE, HOLDS } from '../../data/world.js';
import { FOLK, LOOKS } from '../../data/folk.js';
import * as P from '../../game/progress.js';
import * as J from '../../game/journal.js';
import { tree, house, person, prop, landmark } from './sprites.js';
import { paintChunk, palette, CH } from './ground.js';
import { callOn } from './hearth.js';
import { called } from '../../game/life.js';
import { lookOf, folkTalk, useNode, openChest, readLore, meetWild, lookDown, inn, onArrive, gatherBloom, readSign, knock } from './things.js';
import { TRIALS } from '../../data/trials.js'; import * as Mr from '../../game/mirror.js';
import { dressed } from './giants.js'; import { figure } from '../../game/who.js';
import { mood as guardianMood } from '../../game/trials.js';
import { traceFlat } from './traces.js';
import { strip, endArt, flat } from './roots.js';
import { lookRound, saying } from './around.js'; import { FLAGS } from './fete.js'; import { BEFORE } from './finds.js';
import { canChoose } from '../../game/choices.js';
import { isRead, news } from '../../game/signs.js';
import { habit, traveller } from '../../game/growth.js';
import { ELEMENTS } from '../../engine/constants.js';
import { body } from '../chimera.js'; import { doors } from '../screens.js';
import { hour, light, when, pass, STEP, KEPT } from '../../world/hours.js'; import { weather, sky } from '../../world/weather.js'; import { heading } from '../../world/look.js'; import { nextHint } from '../../game/hints.js';
import { open3d } from './view3d.js';

const { W, H, size, doorOf } = WD, DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]];
let keep = null; // the 3D stage stays up between visits, so coming back from a match is instant
let R = null; // running view: { cv, g, px, chunks, pos, from, t, path, keys, raf, busy, target, bits }
const at = () => G.S.world;

export function openWorld() {
  const S = G.S; WD.ashore(S); ahead(Object.keys(HOLDS).filter(h => S.visited.includes(h) || P.isOpen(S, h)).map(h => 'places/' + h)); snd.music(moodOf()); document.querySelector('#app').innerHTML = `<div class="world"><canvas id="wc" tabindex="0" aria-label="The Ninefold. Move with the arrow keys or tap where you want to go. Press L to hear what is around you."></canvas><div class="wkit"><span class="wdial" id="wh" role="img"><span class="wsky"><img src="${asset('table', 'hud-sky')}" alt=""></span><img class="wrim" src="${asset('table', 'hud-dial')}" alt=""><span class="wpoint" hidden><img src="${asset('table', 'hud-needle')}" alt=""></span></span><div class="where"><div class="wplace" id="wp" role="status"></div></div><div class="wgoal" id="wg" style="border-image-source:url(${asset('table', 'hud-note')})"></div></div><div class="wbelt" style="--strap:url(${asset('table', 'hud-strap')})">${[['journal', 'go:journal', 'Journal'], ['map', 'go:map', 'Map'], ['cards', 'go:cards', 'Cards'], ['hands', 'go:hands', 'Hands'], ['nest', 'go:nest', 'Breed'], ['more', 'wmenu', 'More']].map(([p, d, t]) => `<button class="boss" ${p === 'journal' ? 'id="wj"' : ''} data-do="${d}"><img src="${asset('table', 'hud-' + p)}" alt=""><span>${t}</span></button>`).join('')}</div><button class="btn hot wact" id="wa" data-do="wact" hidden></button><div class="wrail" style="border-image-source:url(${asset('table', 'hud-rail')})"><div class="wzoom" role="group" aria-label="How much of the land you see"><button data-do="zoom:-1" aria-label="Zoom in" title="Zoom in (+)"><img src="${asset('table', 'hud-near')}" alt=""></button><button data-do="zoom:1" aria-label="Zoom out" title="Zoom out (-)"><img src="${asset('table', 'hud-far')}" alt=""></button></div>${horn('boss whorn', 'Sound')}<button class="boss wlook" id="wl" data-do="look" aria-label="Look around" title="Look around (L)"><img src="${asset('table', 'hud-look')}" alt=""><span>Look</span></button></div><div class="hear" id="ws" role="status"></div></div>`;
  if (keep && (G.S.settings.flat || G.flat)) { keep.lit.close(); keep = null; } if (keep) $('#wc').replaceWith(keep.cv); const cv = $('#wc'), k = {}, lit = keep ? keep.lit : G.S.settings.flat || G.flat ? null : open3d(cv); if (lit?.slow && !G.lean && !G.fine) G.lean = 2; R = { cv, lit, g: lit ? null : cv.getContext('2d'), chunks: new Map(), path: [], keys: k, t: 1, from: [at().x, at().y], busy: false, bits: [], far: 1, last: performance.now(), stepN: 0, cam: null, calm: G.calm, fete }; G.walk = R;
  fit(); zoomTo(S.settings.zoom || usual(), 1); place(true); G.dial = dial; dial(); hint(); goal(); R.raf = requestAnimationFrame(frame); cv.focus({ preventScroll: true });
  if (!keep) { cv.addEventListener('pointerdown', tap); leading(cv); pinchable(cv); if (lit) { keep = { cv, lit }; cv.addEventListener('webglcontextlost', () => { if (keep?.cv !== cv) return; keep = null; G.flat = 1; if (R) redraw(); }); } } const out = news(S)[0]; if (out) { save(); setTimeout(() => R && toast(`In ${HOLDS[out.hold].name}, whoever left this has come out: ${out.name.toLowerCase()}`), 900); } E.setBack(() => G.go('world')); G.refresh = () => { goal(); hint(); };
}
/** The table in the centre court: three finals in order, then the door. */
function championship() { const S = G.S, c = P.champ(S); if (c >= 3) return scene([[null, S.beat.redactor ? 'The table is yours. Nobody sits down at it now without asking you first.' : S.gate ? 'Someone has laid out two cups by the door.' : 'You won here. Everyone is looking at the door.']]); return E.talk(['ansel4', 'magpie4', 'wren5'][c]); }
export function closeWorld() { if (R) { cancelAnimationFrame(R.raf); R = null; G.walk = null; } }
function fit() { const dpr = Math.min([2, 1.5, 1][G.lean || 0], window.devicePixelRatio || 1), w = R.cv.clientWidth, h = R.cv.clientHeight; R.w = w; R.h = h; R.ts = Math.round(Math.max(34, Math.min(62, Math.max(w / 24, Math.min(h / 15, w / 8.5)))) / R.far); R.px = Math.round(R.ts * dpr); R.dpr = R.px / R.ts; if (R.lit) return R.lit.fit(w, h, G.lean || 0); R.cv.width = Math.round(w * R.dpr); R.cv.height = Math.round(h * R.dpr); R.chunks.clear(); }
addEventListener('resize', () => R && fit());
/** How far back the view stands: 1 is where it always stood, more shows more of the land. Kept with the save. */
const STEPS = [0.7, 1, 1.35, 1.8], usual = () => (innerWidth < innerHeight * 1.15 ? 1.35 : 1); let keepZoom = 0; // a tall screen stands further back, or the signs along its top hide whoever is just ahead
function zoomTo(z, quiet) {
  const S = G.S.settings; R.far = Math.max(STEPS[0], Math.min(STEPS.at(-1), z)); const b = $$('.wzoom button'); if (b.length) { b[0].disabled = R.far <= STEPS[0] + 0.01; b[1].disabled = R.far >= STEPS.at(-1) - 0.01; }
  if (!R.lit) fit(); if (quiet || Math.abs((S.zoom || 0) - R.far) < 0.005) return; S.zoom = Math.round(R.far * 100) / 100; clearTimeout(keepZoom); keepZoom = setTimeout(save, 400);
}
const zoomBy = d => zoomTo(d > 0 ? STEPS.find(s => s > R.far + 0.02) ?? 9 : STEPS.findLast(s => s < R.far - 0.02) ?? 0);
on({ zoom: d => R && zoomBy(+d) });
/** Two fingers, or the wheel of a mouse. A first finger may already have sent you walking, so a second one stops you. */
function pinchable(cv) {
  const on2 = new Map(); let gap = 0, from = 1; const apart = () => { const [a, b] = [...on2.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; };
  cv.addEventListener('pointerdown', e => { if (e.pointerType !== 'touch') return; on2.set(e.pointerId, [e.clientX, e.clientY]); if (on2.size === 2 && R) { gap = apart(); from = R.far; R.path = []; R.goto = null; R.lead = null; } });
  cv.addEventListener('pointermove', e => { if (!on2.has(e.pointerId)) return; on2.set(e.pointerId, [e.clientX, e.clientY]); if (on2.size === 2 && R && gap) zoomTo(from * gap / apart()); });
  for (const k of ['pointerup', 'pointercancel', 'pointerleave']) cv.addEventListener(k, e => { on2.delete(e.pointerId); if (on2.size < 2) gap = 0; });
  cv.addEventListener('wheel', e => { if (!holding()) return; e.preventDefault(); zoomTo(R.far * Math.exp(Math.max(-60, Math.min(60, e.deltaMode ? e.deltaY * 20 : e.deltaY)) / 420)); }, { passive: false });
}
const moodOf = () => (at().map === 'over' ? WD.regionAt(at().x, at().y) : WD.CAVES[at().map].region);
/** The flags go up in a Hold you have won, once; the save remembers that you have seen it. */
function fete(id, begins) { if (begins) { snd.play('concord'); toast(FLAGS[id]); } else { G.S.world.flags['fete:' + id] = 1; save(); } }
const holding = () => R && !R.busy && !$('.ov,.scene,.veil');

// --- movement
const KEY = { ArrowUp: 0, w: 0, W: 0, ArrowRight: 1, d: 1, D: 1, ArrowDown: 2, s: 2, S: 2, ArrowLeft: 3, a: 3, A: 3 };
document.addEventListener('keydown', e => { if (!R || !holding()) return; if (e.key in KEY) { if (e.target.closest?.('button,select,input')) R.cv.focus({ preventScroll: true }); e.preventDefault(); R.keys[KEY[e.key]] = 1; if (!e.repeat) R.tap = KEY[e.key]; R.path = []; R.goto = null; } else if ((e.key === 'e' || e.key === 'E' || e.key === ' ' || e.key === 'Enter') && !e.target.closest?.('button') && !e.repeat) { e.preventDefault(); act(); } else if (e.key === 'l' || e.key === 'L') { e.preventDefault(); lookRound(); } else if (e.key === '-' || e.key === '_' || e.key === '+' || e.key === '=') { e.preventDefault(); zoomBy('-_'.includes(e.key) ? 1 : -1); } else if (e.key === 'j' || e.key === 'J') G.go('journal'); else if (e.key === 'm' || e.key === 'M') G.go('map'); });
document.addEventListener('keyup', e => { if (R && e.key in KEY) delete R.keys[KEY[e.key]]; });
addEventListener('blur', () => { if (R) { R.keys = {}; R.lead = null; } });
function tap(e) {
  if (!holding() || !(R.cam || R.lit?.at) || !e.isPrimary) return; R.cv.focus({ preventScroll: true }); const b = R.cv.getBoundingClientRect(); if (R.lit) return goTo(...R.lit.pick(e.clientX - b.left, e.clientY - b.top)); const gx = Math.floor((e.clientX - b.left) / R.ts + R.cam[0]), gy = Math.floor((e.clientY - b.top) / R.ts + R.cam[1]); goTo(gx, gy);
}
/** Walk to a tile; if something stands there, walk up to it and use it. Tall things are also picked by their upper half. */
export function goTo(gx, gy) {
  const S = G.S, w = at(), from = [w.x, w.y], free = (x, y) => WD.walkable(S, w.map, x, y), way = (to, o) => WD.path(S, w.map, from, to, o); let o = WD.objectAt(S, w.map, gx, gy); if (!o) { const u = WD.objectAt(S, w.map, gx, gy + 1); if (u && ['npc', 'folk', 'sign', 'house', 'land', 'node', 'wild', 'home', 'trace'].includes(u.k)) { o = u; } }
  R.keys = {}; if (o && !['cave', 'land', 'prop'].includes(o.k)) { const [ox, oy] = w.map === 'over' ? WD.origin(o.area) : [0, 0], spot = o.k === 'house' ? doorOf(o) : [o.x, o.y], p = way([ox + spot[0], oy + spot[1]], { near: o.k !== 'house', size: o.k === 'hill' ? [o.w, o.h] : undefined }); if (p) { R.path = p; R.goto = o; if (!p.length) arrive(); return; } }
  if (!free(gx, gy)) { let best = null; for (let r = 1; r < 3 && !best; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (!best && free(gx + i, gy + j)) best = [gx + i, gy + j]; if (!best) return bump(gx, gy); [gx, gy] = best; }
  const p = way([gx, gy]); if (p) { R.path = p; R.goto = null; } else if (WD.tileAt(w.map, gx, gy) === T.ice) { const dx = gx - w.x, dy = gy - w.y; R.goto = null; R.path = []; R.t >= 1 && tryStep(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy < 0 ? 0 : 2); } else if ((R.path = way([gx, gy], { close: true }) || []).length) R.goto = null; else toast('No way there from here.');
}
/** A finger, or the mouse, held down leads you: you keep walking towards wherever it is until it lifts. */
const HELD = 350;
function leading(cv) {
  cv.addEventListener('pointerdown', e => { if (R) R.lead = e.isPrimary && holding() ? { id: e.pointerId, x: e.clientX, y: e.clientY, from: [e.clientX, e.clientY], at: performance.now() } : null; });
  cv.addEventListener('pointermove', e => { const L = R?.lead; if (L?.id === e.pointerId) { L.x = e.clientX; L.y = e.clientY; if (Math.hypot(L.x - L.from[0], L.y - L.from[1]) > 26) L.moved = 1; } });
  for (const k of ['pointerup', 'pointercancel', 'pointerleave']) cv.addEventListener(k, e => { if (R?.lead?.id !== e.pointerId) return; if (R.lead.on) R.path = []; R.lead = null; });
}
/** Once for every step: where the finger is now, and the next tile on the way there. */
function follow(now) {
  const L = R.lead; if (!L || now - L.at < HELD || (!L.moved && (R.goto || R.path.length))) return; L.on = 1; R.goto = null; const S = G.S, w = at(), b = R.cv.getBoundingClientRect(), x = L.x - b.left, y = L.y - b.top;
  const [gx, gy] = R.lit ? (R.lit.at ? R.lit.pick(x, y) : [w.x, w.y]) : [Math.floor(x / R.ts + R.cam[0]), Math.floor(y / R.ts + R.cam[1])], dx = gx - w.x, dy = gy - w.y; R.path = []; if (!dx && !dy) return;
  const p = WD.path(S, w.map, [w.x, w.y], [gx, gy], { close: true, limit: 500 }); if (p?.length) { R.path = p; return; }
  const across = dx > 0 ? 1 : 3, along = dy > 0 ? 2 : 0, ok = d => WD.walkable(S, w.map, w.x + DIR[d][0], w.y + DIR[d][1]), d = (Math.abs(dx) > Math.abs(dy) ? [across, along] : [along, across]).find((d, i) => (i ? (d === across ? dx : dy) : 1) && ok(d)); if (d !== undefined) R.path = [[w.x + DIR[d][0], w.y + DIR[d][1]]];
}
function bump(gx, gy) { const l = at().map === 'over' && WD.regionAt(gx, gy); if (l && !P.isOpen(G.S, l)) toast(l === 'unwritten' ? 'The paper goes quiet here. There is nothing to stand on.' : `The road to ${HOLDS[l].name} opens when a Hold beside it turns.`); }
/** What is underfoot: planks knock, stone taps, snow and sand give. */
function footing(w, x, y) { const t = WD.tileAt(w.map, x, y), h = moodOf(); return t === T.plank || (t === T.road && h === 'skarnspire') ? 'wood' : t === T.ice || h === 'cairn' ? 'snow' : [T.plaza, T.floor, T.rock].includes(t) || w.map !== 'over' ? 'stone' : h === 'ossuary' ? 'sand' : 'grass'; }
function tryStep(d) {
  const w = at(), [a, b] = DIR[d], x = w.x + a, y = w.y + b; w.dir = d; if (!WD.walkable(G.S, w.map, x, y)) { if (!R.bumped) { R.bumped = 1; if (w.map === 'over') bump(x, y); } R.path = []; R.moved = 0; return false; }
  R.bumped = 0; R.moved = 1; R.from = [w.x, w.y]; w.x = x; w.y = y; R.t = 0; R.idle = 0; R.puddle = 0; R.stepN++; if (R.stepN % 2) snd.play('step', footing(w, x, y)); return true;
}
function arrive() { const o = R.goto; R.goto = null; if (o) { const w = at(), [ox, oy] = w.map === 'over' ? WD.origin(o.area) : [0, 0]; if (o.k !== 'house') face(ox + o.x, oy + o.y); else w.dir = 0; act(o); } }
const face = (gx, gy) => { const w = at(), dx = gx - w.x, dy = gy - w.y; w.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy < 0 ? 0 : 2; };
/** A small sky over the place's name: the sun or the moon, as far across as the day has gone. */
export function dial() {
  const e = $('#wh'); if (!e) return; const w = at(), id = w.map === 'over' ? WD.regionAt(w.x, w.y) : WD.CAVES[w.map].region, h = hour(G.S, id), over = w.map === 'over', out = over && sky(G.S, id), said = when(G.S, id) + (out ? '. ' + out : ''), W = $('.wsky img', e), f = over ? weather(G.S, id) : null;
  e.dataset.sky = f && f.fall > 0.15 ? f.kind : ''; e.setAttribute('aria-label', 'It is ' + said); e.title = said[0].toUpperCase() + said.slice(1); R.sky = near(R.sky, (h - 12) * 15); W.style.rotate = R.sky + 'deg';
}
/** The same bearing, reached by turning the short way round from where it is now. */
const near = (from, to) => (from === undefined ? to : from + ((((to - from) % 360) + 540) % 360) - 180);
/** Where the goal is from here: { dx, dy, text }, or null when there is nowhere in particular to go. Underground it is the way out, unless whoever it is about is down here too. */
function bound() {
  const w = at(), h = nextHint(G.S), to = h.at; if (h.id === 'next:done') return null;
  if (w.map !== 'over') { if (to?.cave === w.map) return null; const out = WD.things(G.S, w.map).find(o => o.k === 'cave' && o.to === 'out'); return out && { dx: out.x - w.x, dy: out.y - w.y, text: 'The way out is ' + heading(out.x - w.x, out.y - w.y) }; }
  const k = to?.hold || h.hold, who = h.id.startsWith('next:wins') ? 'Someone to play is a' : 'A', [ox, oy] = WD.origin(k), dx = ox + (to ? to.x : W >> 1) - w.x, dy = oy + (to ? to.y : H >> 1) - w.y, far = Math.round(Math.hypot(dx, dy)), here = WD.regionAt(w.x, w.y) === k; if (here && (!to || far < 3)) return { dx: 0, dy: 0, text: 'Right here' };
  return { dx, dy, text: here ? `${who}bout ${far} steps ${heading(dx, dy)}` : `${HOLDS[k].name} is ${heading(dx, dy)} of here` };
}
/** Turn the needle, and say the same in words. */
function point() {
  const e = $('#wh .wpoint'), f = $('#wg .wfar'); if (!e) return; const b = bound(); e.hidden = !b || !(b.dx || b.dy); if (f) { f.textContent = b?.text || ''; f.hidden = !b; } if (e.hidden) return; R.turn = near(R.turn, Math.atan2(b.dx, -b.dy) * 180 / Math.PI); e.style.rotate = R.turn + 'deg';
}
/** After every step: doorways, sights, new places. */
function landed() {
  const S = G.S, w = at(), o = WD.objectAt(S, w.map, w.x, w.y);
  if (o?.k === 'cave') return enter(o);
  pass(S, STEP); place(); dial(); hint(); if (R.stepN % 6 === 0) save();
  const l = WD.locate(w.map, w.x, w.y); if (!l?.a) return; onArrive(S, l);
  for (const n of l.a.objs) if (n.k === 'npc' && n.sight && !S.met.includes(n.id) && WD.present(S, n)) { const [dx, dy] = [l.x - n.x, l.y - n.y], [a, b] = DIR[n.dir ?? 2], far = dx * a + dy * b; if (far > 0 && far <= n.sight && dx === a * far && dy === b * far) return spotted(n); }
}
async function spotted(n) { R.busy = true; R.path = []; R.goto = null; R.keys = {}; R.alert = n; snd.play('ten'); const l = WD.locate(at().map, at().x, at().y); face(at().x + n.x - l.x, at().y + n.y - l.y); await new Promise(r => setTimeout(r, G.S.settings.motion ? 700 : 60)); if (!R) return; R.alert = null; R.busy = false; save(); E.talk(n.id); }
function enter(o) {
  const S = G.S, w = at(); snd.play('hush'); if (o.to === 'out') { [w.x, w.y] = w.exit || WD.arrival('lanternquay'); w.map = 'over'; w.exit = null; w.dir = 2; }
  else { w.exit = [R.from[0], R.from[1]]; w.map = o.to; const c = WD.area(o.to).objs.find(q => q.to === 'out'); w.x = c.x; w.y = c.y - 1; w.dir = 0; const k = 'cave:' + o.to; if (!w.flags[k]) w.flags[k] = 1; }
  R.chunks.clear(); R.path = []; R.goto = null; R.from = [w.x, w.y]; R.t = 1; R.bits = []; save(); snd.music(moodOf()); place(true); dial(); hint(); void S;
}
/** Move the player elsewhere at once, for travel by coach. */
export function moveTo(gx, gy) { const w = at(); w.map = 'over'; w.x = gx; w.y = gy; w.exit = null; w.dir = 2; save(); }

// --- what is in reach
function reach() {
  const S = G.S, w = at(), l = WD.locate(w.map, w.x, w.y); if (!l?.a) return null;
  for (const o of l.a.objs) if (o.k === 'house' && w.dir === 0) { const [x, y] = doorOf(o); if (x === l.x && y === l.y) return { ...o, area: l.id }; }
  const [a, b] = DIR[w.dir ?? 2], f = WD.objectAt(S, w.map, w.x + a, w.y + b); if (f && !['cave', 'land', 'prop'].includes(f.k)) return f;
  for (const [i, j] of DIR) { const o = WD.objectAt(S, w.map, w.x + i, w.y + j); if (o && !['cave', 'land', 'house', 'prop'].includes(o.k)) return o; } return R.puddle ? { k: 'puddle' } : null;
}
const VERB = { puddle: () => (Mr.won(G.S) || Mr.lost(G.S) ? 'Play your reflection' : 'Look down'), hill: o => (guardianMood(G.S, o.hold) === 'asleep' ? 'Look at ' : TRIALS[o.hold].verb || 'Knock on ') + TRIALS[o.hold].near, npc: o => `Talk to ${PEOPLE[o.id].name}`, folk: o => `Talk to ${FOLK[o.id].name}`, sign: () => 'Read the sign', root: () => 'Look at the root', house: o => (o.act === 'shop' ? 'Go in: ' : o.act === 'inn' ? 'Rest at ' : 'Look in: ') + o.name, chest: () => 'Open the chest', node: o => nodeVerb(o), lore: o => `Look at: ${o.name}`, site: o => `Look at: ${HOLDS[o.h].site.name}`, wild: () => 'Approach it slowly', trace: o => (isRead(G.S, o.card) ? 'Look again: ' : 'Look closer: ') + o.name.toLowerCase(), home: o => `Sit with ${called(G.S, o.id)}`, table: () => 'Sit at the table', door: () => 'Look at the door', gate: () => 'Look at the gate', bench: () => 'Use the binder’s bench', bloom: o => (at().flags['bloom:' + o.id] ? 'Look at the stems' : `Gather ${ELEMENTS[o.el].name.toLowerCase()} motes`) };
const nodeVerb = o => { const z = WD.puzzleOf(o.set); return `Touch the ${z.names[o.i]} ${z.kind}`; };
function hint() { const b = $('#wa'); if (!b || !R) return; const o = reach(); R.near = o; b.hidden = !o; if (o) b.textContent = VERB[o.k]?.(o) || 'Look'; saying(o ? b.textContent : ''); }
const BLOOM = { ember: '#ff8a3a', tide: '#4ac8e8', gale: '#b8d4ff', stone: '#e0b060', lumen: '#fff0a0', umbra: '#b07aff' };
/** Sends up what something was holding, where it stands. Resolves when it is time for whatever comes next: at once, if nothing here is to move. */
const spill = o => async (k, c = '#ffc24a') => { const r = R; if (!r?.lit || !G.S.settings.motion) return; const [ox, oy] = at().map === 'over' ? WD.origin(o.area) : [0, 0]; r.lit.spill({ k, c, x: ox + o.x + 0.5, z: oy + o.y + 0.5, to: [at().x + 0.5, at().y + 0.6] }); if (!BEFORE[k]) return; r.busy = true; await wait(BEFORE[k]); r.busy = false; };
function act(o = reach()) {
  if (!o || !R) return; const S = G.S; snd.play('tap'); if (o.k === 'puddle') return lookDown(moodOf()).then(hint); if (!['house'].includes(o.k)) { const [ox, oy] = at().map === 'over' ? WD.origin(o.area) : [0, 0]; face(ox + o.x, oy + o.y); }
  const then = () => { goal(); hint(); save(); };
  if (o.k === 'npc') return E.talk(o.id); if (o.k === 'folk') return folkTalk(o.id).then(then); if (o.k === 'sign' || o.k === 'gate' || o.k === 'root') return scene([[null, J.words(S, o)]]); if (o.k === 'prop') return;
  if (o.k === 'bench') return E.bench(o.h); if (o.k === 'bloom') { if (S.world.flags['bloom:' + o.id]) return scene([[null, 'You left the roots. They will be a while.']]); spill(o)('bloom', BLOOM[o.el]); gatherBloom(o); return then(); }
  if (o.k === 'house') return o.act === 'shop' ? E.shop(o.shop) : o.act === 'inn' ? inn(o) : scene([[null, J.words(S, o)]]);
  if (o.k === 'chest') return openChest(o, spill(o)).then(then); if (o.k === 'node') return useNode(o, spill(o)).then(then); if (o.k === 'lore') return readLore(o).then(then); if (o.k === 'site') return E.site(o.h).then?.(then); if (o.k === 'wild') return meetWild(o); if (o.k === 'home') return callOn(o).then(then); if (o.k === 'trace') return readSign(o).then(then); if (o.k === 'hill') return knock(o).then(then);
  if (o.k === 'table') return championship(); if (o.k === 'door') return E.gate().then(ok => { then(); if (ok) toast('The door stands open.'); }); void S;
}
on({ wact: () => holding() && act(), wmenu() { sheet(`<h2>The Ninefold</h2>${doors(['you', 'hints', 'halls', 'codex', 'settings', 'title'], 'go')}<p class="row" style="margin-top:14px"><button class="btn alt" data-do="close">Keep walking</button></p>`, { label: 'Menu' }); } });

// --- signs on the glass
function place(force) { const w = at(), id = moodOf(), l = WD.locate(w.map, w.x, w.y); if (!l) return; const name = w.map !== 'over' ? WD.CAVES[w.map].name : WD.placeName(id, l.x, l.y); if (!force && name === R.place) return; if (id !== R.region) { R.region = id; if (!force) { snd.music(id); } if (id !== 'unwritten' || P.isOpen(G.S, id)) { if (!G.S.visited.includes(id)) { G.S.visited.push(id); arrival(id, force); } } } R.place = name; const e = $('#wp'); if (e) { e.parentNode.style.borderImageSource = `url(${silk(id)})`; e.parentNode.classList.toggle('pale', id === 'unwritten'); e.textContent = name; e.classList.remove('in'); void e.offsetWidth; e.classList.add('in'); } if (w.map === 'over' && !w.seen.includes(name)) { w.seen.push(name); save(); } }
function goal() { const e = $('#wg'); if (e) { const text = J.nextGoal(G.S), shut = G.S.settings.folded === text; e.classList.toggle('shut', shut); e.innerHTML = `<button class="to" data-do="fold" aria-expanded="${!shut}" title="${shut ? 'Unfold the note' : 'Fold the note away'}"><span class="wsay"></span><span class="wfar"></span></button><button class="nudge" data-do="go:hints"><img src="${asset('table', 'hud-hints')}" alt=""><span>Stuck?</span></button>`; e.querySelector('.wsay').textContent = text; if (!G.S.tally.played) e.firstChild.insertAdjacentHTML('beforeend', `<span class="how">${matchMedia('(hover:none)').matches ? 'Tap the ground to walk there. Tap someone to talk.' : 'Click the ground to walk there, or use the arrow keys. Click someone to talk.'}</span>`); point(); } E.announce(); const b = $('#wj'); if (b) b.classList.toggle('new', traveller(G.S).points > 0); }

/** The note folds down to one line at a press, and stays so until it has something new to say. */
on({ fold() { if (!R) return; const s = G.S.settings, t = J.nextGoal(G.S); s.folded = s.folded === t ? '' : t; save(); goal(); $('#wg .to')?.focus({ preventScroll: true }); } });

// --- drawing
const still = () => !G.S.settings.motion;
/** Slow devices: if frames keep arriving late, give up the reflections, then draw fewer pixels, then drop the soft light. Decided once per visit, never back and forth. */
function pace(dt) { if ((G.lean || 0) >= 2) return; R.lag = (R.lag || 0) * 0.94 + dt * 0.06; R.seen = (R.seen || 0) + 1; if (R.seen > 45 && R.lag > 27) { R.seen = 0; R.lag = 0; if (R.lit && !G.calm) { R.calm = G.calm = true; return; } G.lean = (G.lean || 0) + 1; fit(); } }
/** No picture from the 3D view, or only a crawl: go back to the flat drawing for the rest of this visit. */
function crawl(dt) { if (!R.lit || G.keepLit || (G.lean || 0) < 2) return; R.slowFor = (R.slowFor || 0) * 0.95 + dt * 0.05; R.slowN = (R.slowN || 0) + 1; if (R.slowN > 60 && R.slowFor > 90) { const old = keep; keep = null; G.flat = 1; old?.lit.close(); redraw(); return true; } }
/** Draw the same place again from nothing. Whatever lies over it, a window or someone talking, stays open and keeps the keyboard. */
function redraw() { const had = document.activeElement, { busy, path, goto } = R; closeWorld(); openWorld(); Object.assign(R, { busy, path, goto }); if ($('.ov,.scene') && had?.isConnected) had.focus({ preventScroll: true }); }
const soft = {}; /** A round falloff drawn once and stamped, instead of a new gradient for every lamp on every frame. */
function blob(c, a) { const k = c + a; if (soft[k]) return soft[k]; const cv = (soft[k] = document.createElement('canvas')), g = ((cv.width = cv.height = 128), cv.getContext('2d')), gr = g.createRadialGradient(64, 64, 9, 64, 64, 64); gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return cv; }
function frame(now) {
  if (!R) return; if (!R.cv.isConnected) return closeWorld(); const dt = Math.min(R.lit ? 110 : 60, now - R.last); R.last = now; R.dt = dt; const w = at();
  if (R.cv.clientWidth !== R.w || R.cv.clientHeight !== R.h) fit();
  pace(now - R.was || 16); if (crawl(now - R.was || 16)) return; R.was = now;
  const fast = R.path.length > 7 || G.fastWalk; if (R.t < 1) { R.t += dt / ((still() ? 24 : fast ? 95 : 150) / (habit(G.S, 'stride') ? 1.5 : 1)); if (R.t >= 1) { R.t = 1; landed(); if (!R) return; } }
  ponder(now, dt, w); if (!holding()) R.tap = undefined; if (R.t >= 1 && holding()) { const [ia, ib] = DIR[w.dir ?? 2], slide = R.moved && WD.tileAt(w.map, w.x, w.y) === T.ice && WD.walkable(G.S, w.map, w.x + ia, w.y + ib), d = slide ? w.dir : Object.keys(R.keys)[0] ?? R.tap; if (!slide) R.tap = undefined; if (slide && R.path.length) R.path.shift(); else follow(now); if (d !== undefined) tryStep(+d); else if (R.path.length) { const [x, y] = R.path.shift(), k = DIR.findIndex(([a, b]) => a === x - w.x && b === y - w.y); if (k < 0 || !tryStep(k)) R.path = []; } else if (R.goto) arrive(); if (R.t >= 1) R.bumped && !Object.keys(R.keys).length && (R.bumped = 0); }
  R.lit ? R.lit.draw(R, now, still()) : draw(now); R.raf = requestAnimationFrame(frame);
}
/** Stand still for a moment where the ground is wet, with nothing else to do there and nothing in front of you, and your reflection has time for you. */
function ponder(now, dt, w) {
  if (R.t < 1 || R.path.length || R.goto || Object.keys(R.keys).length) { R.idle = 0; if (R.puddle) { R.puddle = 0; hint(); } return; }
  if (!holding() || R.puddle) return; R.idle = (R.idle || 0) + dt; if (R.idle > (still() ? 300 : 1000) && !R.near && Mr.comes(G.S, w.map, moodOf()) && [1, 2].every(j => WD.walkable(G.S, w.map, w.x, w.y + j))) { R.puddle = now; if (!still()) snd.play('hush'); hint(); }
}
function draw(now) {
  const { g, px, dpr } = R, S = G.S, w = at(), t = Math.min(1, R.t), x = R.from[0] + (w.x - R.from[0]) * t, y = R.from[1] + (w.y - R.from[1]) * t, vw = R.w / R.ts, vh = R.h / R.ts, lim = w.map === 'over' ? [W * 3, H * 3] : [WD.area(w.map).w, WD.area(w.map).h];
  let cx = x + 0.5 - vw / 2, cy = y + 0.2 - vh / 2; const cl = (v, m, s) => (m < s ? (m - s) / 2 : Math.max(0, Math.min(m - s, v))); cx = cl(cx, lim[0], vw); cy = cl(cy, lim[1], vh); R.cam = [cx, cy]; const ox = Math.round(cx * px), oy = Math.round(cy * px);
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = w.map === 'over' ? '#efe4cb' : '#1b121f'; g.fillRect(0, 0, R.cv.width, R.cv.height); g.imageSmoothingEnabled = true;
  const X0 = Math.floor(cx), Y0 = Math.floor(cy), X1 = Math.ceil(cx + vw), Y1 = Math.ceil(cy + vh); let made = 0;
  for (let j = Math.floor(Y0 / CH); j <= Math.floor(Y1 / CH); j++) for (let i = Math.floor(X0 / CH); i <= Math.floor(X1 / CH); i++) { if (i < 0 || j < 0 || i * CH >= lim[0] || j * CH >= lim[1]) continue; const k = i + ',' + j; let c = R.chunks.get(k); if (!c) { c = paintChunk(w.map, i, j, px, P.isOpen(S, 'unwritten')); R.chunks.set(k, c); made++; } g.drawImage(c, i * CH * px - ox, j * CH * px - oy); }
  if (made && R.chunks.size > 60) for (const k of R.chunks.keys()) { if (R.chunks.size <= 40) break; const [i, j] = k.split(','); if (Math.abs(i * CH - x) > vw + 8 || Math.abs(j * CH - y) > vh + 8) R.chunks.delete(k); }
  // Everything that stands up, sorted by its feet.
  const items = [], put = (c, fx, fy, ax, ay, z = fy) => items.push([z, c, fx * px - ox - ax * c.width, fy * px - oy - ay * c.height]);
  for (let j = Y0 - 1; j < Y1 + 3; j++) for (let i = X0 - 1; i < X1 + 1; i++) if (WD.tileAt(w.map, i, j) === T.tree && (w.map !== 'over' || WD.regionAt(i, j) !== 'unwritten' || P.isOpen(S, 'unwritten'))) { const p = palette(w.map, i, j), v = (i * 7 + j * 13 + ((i * j) % 5)) % 3; put(tree(p.kind, v, p, px), i + 0.5 + (((i * 31 + j * 17) % 7) - 3) * 0.05, j + 0.92, 0.5, 200 / 220); }
  const areas = w.map === 'over' ? [...new Set([[X0, Y0], [X1, Y0], [X0, Y1 + 4], [X1, Y1 + 4]].map(([a, b]) => WD.regionAt(Math.max(0, Math.min(W * 3 - 1, a)), Math.max(0, Math.min(H * 3 - 1, b)))))] : [w.map];
  const marks = [], glows = []; for (const id of areas) { const a = WD.area(id); if (!a || (id === 'unwritten' && !P.isOpen(S, id))) continue; const [rx, ry] = w.map === 'over' ? WD.origin(id) : [0, 0]; WD.things(S, id).forEach((o, n) => { const [lx, ly] = WD.spotOf(S, o), gx = rx + lx, gy = ry + ly, [ow, oh] = size(o); if (gx > X1 + 2 || gy > Y1 + 7 || gx + ow < X0 - 2 || gy + oh < Y0 - 2 || !WD.present(S, o)) return; standing(o, gx, gy, n, id, put, marks, glows, now); }); }
  for (const [a, b] of WD.adjacentPairs) if (w.map === 'over' && P.isOpen(S, a) !== P.isOpen(S, b)) { const [p, q] = WD.border(a, b, P.isOpen(S, a)); put(prop('gate', 0, px), p + 0.5, q + 0.9, 0.5, 162 / 180); }
  const step = R.t < 1 && !still() ? 1 + (R.stepN % 2) : 0; put(person(figure(G.S), w.dir ?? 2, R.t < 0.75 ? step : 0, px), x + 0.5, y + 0.88, 0.5, 164 / 180);
  if (R.puddle) { // the one in the water, waving
    const X = (x + 0.5) * px - ox, Y = (y + 0.9) * px - oy, c = person(figure(G.S), 2, still() || now % 1400 < 700 ? 6 : 7, px); g.save(); g.beginPath(); g.ellipse(X, Y + 0.66 * px, px * 0.98, px * 0.86, 0, 0, 7); g.fillStyle = '#2b5f8a'; g.fill(); g.lineWidth = px * 0.05; g.strokeStyle = '#a9dcea'; g.stroke(); g.clip(); g.globalAlpha = 0.86; g.translate(X, Y); g.scale(1, -1); g.drawImage(c, -c.width / 2, -c.height * 164 / 180); g.restore();
  }
  items.sort((a, b) => a[0] - b[0]); for (const [, c, a, b] of items) g.drawImage(c, Math.round(a), Math.round(b));
  mood(g, now, x, y, cx, cy, glows, w); for (const [kind, gx, gy] of marks) if (kind.startsWith('hill') || kind.startsWith('wild') || kind.startsWith('home') || kind.startsWith('trace') || kind.startsWith('st') || Math.abs(gx - x - 0.5) + Math.abs(gy + 1.4 - y) > 1.6 && !(w.map !== 'over' && WD.CAVES[w.map].dark && Math.hypot(gx - x, gy - y) > 5)) mark(g, kind, gx * px - ox, gy * px - oy, now);
  if (R.alert) { const [rx, ry] = w.map === 'over' ? WD.origin(moodOf()) : [0, 0]; mark(g, 'alert', (rx + R.alert.x + 0.5) * px - ox, (ry + R.alert.y - 0.9) * px - oy, now); } void dpr;
}
function standing(o, gx, gy, n, id, put, marks, glows, now) {
  const S = G.S, px = R.px, w = at(), p = palette(w.map, gx, gy), [ow, oh] = size(o);
  if (o.k === 'house') { const c = house(o, p, n, px); put(c, gx + ow / 2, gy + oh + 0.12, 0.5, 1, gy + oh - 0.05); glows.push([gx + ow / 2, gy + oh - 0.6, 2.2]); return; }
  if (o.k === 'land') { const c = landmark(o, p, px); put(c, gx + ow / 2, gy + oh + 0.1, 0.5, 1 - 0.3 / (oh + 5), gy + oh - 0.1); if (o.type === 'lighthouse' || o.type === 'furnace' || o.type === 'eclipsegate') glows.push([gx + ow / 2, gy + oh - 5.2, 4]); return; }
  if (o.k === 'npc' || o.k === 'folk') { const npc = o.k === 'npc', dx = w.x - gx, dy = w.y - gy, near = Math.abs(dx) + Math.abs(dy) < 3, d = near ? (Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy < 0 ? 0 : 2) : o.dir ?? 2; put(person(lookOf(o), d, 0, px), gx + 0.5, gy + 0.88 + (still() ? 0 : 0.012 * Math.sin(now / 420 + n)), 0.5, 164 / 180, gy + 0.88); if (npc ? !S.beat[o.id] : J.folkWants(S, o.id)) marks.push([npc ? (PEOPLE[o.id].keeper ? 'keeper' : 'play') : 'want', gx + 0.5, gy - 0.95]); return; }
  if (o.k === 'hill') { marks.push(['hill:' + o.hold, gx + ow / 2, gy + oh - 0.3]); return; }
  if (o.k === 'root') { marks.push([o.text ? `stump:far:${S.chose[o.hold] || ''}` : `strip:${o.i}:${S.chose[o.hold] || ''}`, gx + 0.5, gy + 0.5]); return; }
  if (o.id === 'rh_stump') { marks.push([`stump::${S.chose.rootholm || (canChoose(S, 'rootholm') ? 'shoot' : '')}`, gx + 0.5, gy + 0.5]); if (canChoose(S, 'rootholm')) marks.push(['want', gx + 0.5, gy - 1.3]); else if (!w.clues.includes(o.id)) marks.push(['look', gx + 0.5, gy - 0.9]); return; }
  if (o.k === 'trace') { marks.push(['trace:' + o.look, gx + 0.5, gy + 0.55]); if (!isRead(S, o.card)) marks.push(['look', gx + 0.5, gy - 0.1]); return; }
  if (o.k === 'home') { marks.push(['home:' + o.id, gx + 0.5, gy + 0.4]); return; }
  if (o.k === 'wild') { marks.push(['wild:' + o.card, gx + 0.5, gy + 0.4]); glows.push([gx + 0.5, gy + 0.4, 1.8]); return; }
  let k = o.k, st = 0, c; if (k === 'chest') st = S.world.flags['chest:' + o.id] ? 1 : 0; if (k === 'node') { const z = WD.puzzleOf(o.set); k = z.kind; st = S.world.flags['seq:' + o.set] || (w.seq[o.set] || []).includes(o.i) ? 1 : 0; c = z.colors[o.i]; if (st) glows.push([gx + 0.5, gy, 1.6]); } if (k === 'site') st = S.sites[HOLDS[o.h].site.id] ? 1 : 0; if (k === 'door') { st = S.gate ? 1 : 0; } if (k === 'gate' && S.world.flags[o.flag]) return; if (k === 'prop') { k = o.type; if (k === 'lamp') { st = 1; c = '#ffe28a'; glows.push([gx + 0.5, gy - 0.4, 2.4]); } } if (k === 'bloom') { c = GLOW[o.el]; st = S.world.flags['bloom:' + o.id] ? 1 : 0; if (!st) glows.push([gx + 0.5, gy + 0.3, 1.3]); } if (k === 'chest' && !st && habit(S, 'eye')) marks.push(['look', gx + 0.5, gy - 0.4]); if (k === 'lore' && !w.clues.includes(o.id)) marks.push(['look', gx + 0.5, gy - 0.5]);
  put(prop(k, st, px, c), gx + 0.5, gy + 0.9, 0.5, 162 / 180, k === 'cave' ? gy + 0.1 : gy + 0.88); void id;
}
const pics = {}, GLOW = { ember: '#f0673a', tide: '#3fb8e0', stone: '#c9a24a', gale: '#8fe0b8', lumen: '#ffe07a', umbra: '#a06ad0' };
function mark(g, kind, x, y, now) {
  const u = R.px / 100, b = still() ? 0 : Math.sin(now / 260) * 5 * u; g.save(); g.translate(x, y + b); g.scale(u, u);
  if (kind.startsWith('strip:')) { const [, i, st] = kind.split(':'); g.imageSmoothingEnabled = false; g.translate(0, -b / u); g.drawImage(flat(kind, () => strip(+i, st)), -50, -85, 101, 170); return g.restore(); }
  if (kind.startsWith('stump:')) { const [, far, st] = kind.split(':'), [key, make] = endArt(!!far, st); g.imageSmoothingEnabled = false; g.translate(0, -b / u); g.drawImage(flat('stump-' + key, make), -118, -224, 260, 280); return g.restore(); }
  if (kind.startsWith('trace:')) { g.imageSmoothingEnabled = false; g.translate(0, -b / u); g.drawImage(traceFlat(kind.slice(6)), -84, -60, 168, 120); return g.restore(); }
  if (kind.startsWith('hill:')) { const T = TRIALS[kind.slice(5)], m = guardianMood(G.S, kind.slice(5)), up = m === 'up', q = (pics[kind + m] ??= (body(T.card).then(c => (q.c = dressed(T.card, c, m !== 'asleep', up))), {})), r = up ? 1 : 0.77; if (q.c) { g.translate(0, -b / u); g.drawImage(q.c, 0, 0, 300, 360 * r, -350, 20 - 840 * r, 700, 840 * r); } return g.restore(); }
  if (kind.startsWith('home:')) { const id = kind.slice(5), q = (pics[kind] ??= (body(id).then(c => (q.c = c)), {})); if (q.c) g.drawImage(q.c, -60, -92, 120, 144); return g.restore(); }
  if (kind.startsWith('wild:')) { const id = kind.slice(5), i = (pics[id] ??= (q => (have('cards', id).then(src => (q.src = src)), q))(new Image())), r = 46; g.shadowColor = '#fff3b0'; g.shadowBlur = 26 * u; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = '#ffe9a0'; g.fill(); g.shadowBlur = 0; g.beginPath(); g.arc(0, 0, r - 5, 0, 7); g.clip(); if (i.complete && i.naturalWidth) g.drawImage(i, -r, -r * 1.3, r * 2, r * 2.4); }
  else { const C = { play: '#f0573a', keeper: '#edb748', want: '#35b6a4', look: '#f3e7cf', alert: '#f0573a' }[kind]; if (kind === 'look') { g.fillStyle = C; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 5 : 15; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); } else { const s = kind === 'alert' ? 1.7 : 1; g.scale(s, s); g.fillStyle = '#160b1c'; g.beginPath(); g.roundRect(-15, -19, 30, 38, 5); g.fill(); g.fillStyle = C; g.beginPath(); g.roundRect(-11.5, -15.5, 23, 31, 3); g.fill(); g.fillStyle = kind === 'keeper' ? '#160b1c' : '#fff'; g.font = '700 27px "Alegreya Sans",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; if (kind === 'alert') g.fillText('!', 0, 2); else if (kind === 'want') g.fillText('?', 0, 2); else { g.beginPath(); g.moveTo(0, -8); g.lineTo(6, 0); g.lineTo(0, 8); g.lineTo(-6, 0); g.fill(); } } }
  g.restore();
}
const AIR = { lanternquay: ['gull', 0], rootholm: ['leaf', 0.1], ossuary: ['dust', 0], hollowmere: ['rain', 0.14], gloamgate: ['mote', 0.5], cairn: ['snow', 0.04], cindermarch: ['ash', 0.16], skarnspire: ['wind', 0], unwritten: ['paper', 0] }, DARK = { rootholm: '20,48,40', hollowmere: '24,48,66', gloamgate: '26,14,46', cairn: '60,80,110', cindermarch: '58,18,20' };
/** Weather, dusk and lamplight. */
function mood(g, now, x, y, cx, cy, glows, w) {
  const id = moodOf(), px = R.px, CW = R.cv.width, HH = R.cv.height, cave = w.map !== 'over', eve = cave || KEPT[id] ? 0 : light(hour(G.S)).night * 0.88, blue = eve > AIR[id][1], dark = cave ? (WD.CAVES[w.map].dark ? 0.78 : 0.34) : Math.max(eve, AIR[id][1]);
  if (dark > 0) { const L = (R.shade ??= document.createElement('canvas')), q = 4; if (L.width !== Math.ceil(CW / q) || L.height !== Math.ceil(HH / q)) { L.width = Math.ceil(CW / q); L.height = Math.ceil(HH / q); } const l = L.getContext('2d'); l.globalCompositeOperation = 'source-over'; l.clearRect(0, 0, L.width, L.height); l.fillStyle = `rgba(${cave ? '14,8,20' : blue ? '62,80,178' : DARK[id]},${dark})`; l.fillRect(0, 0, L.width, L.height); l.globalCompositeOperation = 'destination-out'; const hole = (gx, gy, r) => { const a = (gx - cx) * px / q, b = (gy - cy) * px / q, rr = r * px / q; if (a + rr > 0 && b + rr > 0 && a - rr < L.width && b - rr < L.height) l.drawImage(blob('0,0,0', 0.95), a - rr, b - rr, rr * 2, rr * 2); }; if (cave || id === 'gloamgate' || eve > 0.3) hole(x + 0.5, y, cave ? 5.4 : 3.6); for (const [a, b, r] of glows) hole(a, b, r); if (blue) g.globalCompositeOperation = 'multiply'; g.drawImage(L, 0, 0, CW, HH); g.globalCompositeOperation = 'source-over';
    if (dark > 0.3 && !G.lean) { g.globalCompositeOperation = 'lighter'; for (const [a, b, r] of glows) { const X = (a - cx) * px, Y = (b - cy) * px, rr = r * px; g.drawImage(blob('255,170,75', 0.2), X - rr, Y - rr, rr * 2, rr * 2); } g.globalCompositeOperation = 'source-over'; } }
  const pour = cave ? null : weather(G.S, id), down = pour?.kind === 'rain' && pour.fall > 0.15; if (down && pour.more > 0) { g.fillStyle = `rgba(40,52,74,${0.3 * pour.more})`; g.fillRect(0, 0, CW, HH); }
  if (cave || still()) return; const kind = down ? 'rain' : AIR[id][0] === 'gull' && eve > 0.3 ? 'mote' : AIR[id][0], N = (kind === 'rain' ? 46 : kind === 'gull' ? 3 : 30) >> (G.lean ? 1 : 0); while (R.bits.length < N) R.bits.push([Math.random(), Math.random(), Math.random()]); R.bits.length = N; const tt = now / 1000, u = px / 100;
  for (const [a, b, s] of R.bits) { const v = { rain: [0.1, 1.5], snow: [0.05, 0.12], ash: [0.04, -0.07], leaf: [0.07, 0.08], dust: [0.2, 0.01], mote: [0.01, -0.02], wind: [0.42, 0.03], paper: [0.02, -0.03], gull: [0.05, 0.004] }[kind], X = ((((a + v[0] * tt * (0.6 + s) - cx * 0.02) % 1) + 1) % 1) * (CW + 80) - 40, Y = ((((b + v[1] * tt * (0.6 + s) - cy * 0.03) % 1) + 1) % 1) * (HH + 80) - 40; g.globalAlpha = 0.35 + s * 0.4; g.strokeStyle = g.fillStyle = { rain: '#cfe6f2', snow: '#ffffff', ash: '#ffb27a', leaf: '#d9a441', dust: '#f6e3b4', mote: '#ffd27a', wind: '#ffffff', paper: '#fffaf0', gull: '#ffffff' }[kind]; g.lineWidth = 2.4 * u; g.lineCap = 'round'; g.beginPath();
    if (kind === 'rain') { g.moveTo(X, Y); g.lineTo(X + 3 * u, Y + 26 * u); g.stroke(); } else if (kind === 'wind') { g.moveTo(X, Y); g.lineTo(X + 70 * u * s, Y + 5 * u); g.stroke(); } else if (kind === 'gull') { const f = Math.sin(tt * 5 + s * 9) * 9 * u; g.lineWidth = 5 * u; g.globalAlpha = 0.95; g.moveTo(X - 26 * u, Y - f); g.quadraticCurveTo(X - 10 * u, Y - 12 * u, X, Y); g.quadraticCurveTo(X + 10 * u, Y - 12 * u, X + 26 * u, Y - f); g.stroke(); } else if (kind === 'leaf' || kind === 'paper') { g.save(); g.translate(X, Y); g.rotate(tt * (1 + s) + s * 6); g.fillRect(-6 * u, -4 * u, 12 * u, 8 * u); g.restore(); } else { g.arc(X, Y, (2 + 3.6 * s) * u, 0, 7); g.fill(); } }
  g.globalAlpha = 1;
}
G.world = WD; // lets the browser tests ask where things are

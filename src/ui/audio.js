// Plays the music, the places and the effects. What is played is in `sound/score.js`; what it is played on, in `sound/voices.js`. No recordings.
import { RATE, HELD, voice, near, hiss } from '../sound/voices.js';
import { PLACES, MANNERS, bar, length, pitch, tune, loudness, MISSING } from '../sound/score.js';

let ctx, rig, vol = { sfx: 0.7, music: 0.35, air: 0.5 }, mood = null, stage = null, air = null, pour = null, timer = 0, hears = () => ({}), heat = 2, trouble = 0, keep = { piece: null, manner: 'written' };
const piece = () => keep.piece || mood; // what is played: the place's own music, unless the player has chosen some
const bank = new Map(), todo = []; let busy = 0; // notes already worked out, and those still to do

/** The desk: music and effects share one room, and nothing may come out louder than full. `c` is the real thing, or one that only writes the result down. */
function build(c) {
  const g = (v, to) => { const n = c.createGain(); n.gain.value = v; if (to) n.connect(to); return n; }, out = c.createDynamicsCompressor(); out.threshold.value = -9; out.knee.value = 8; out.ratio.value = 10; out.attack.value = 0.004; out.release.value = 0.22; out.connect(c.destination);
  const room = c.createConvolver(), L = Math.floor(c.sampleRate * 1.7), b = c.createBuffer(2, L, c.sampleRate); for (let k = 0; k < 2; k++) { const x = b.getChannelData(k); let low = 0; for (let i = 0; i < L; i++) { const t = i / L; low += (Math.random() * 2 - 1 - low) * (0.5 - 0.38 * t); x[i] = low * (1 - t) ** 3.2; } } room.buffer = b; room.connect(out);
  const wet = g(0.34, room), few = g(0.16, room), sfx = g(0, out), mus = g(0, out), air2 = c.createBiquadFilter(), duck = g(1, air2), weather = g(0, out); air2.type = 'highshelf'; air2.frequency.value = 2200; air2.gain.value = 5; air2.connect(mus); mus.connect(wet); sfx.connect(few); const sway = c.createOscillator(), by = g(0.0045); sway.frequency.value = 5.1; sway.connect(by); sway.start();
  return { c, out, sfx, mus, duck, weather, sway: by };
}
function boot() {
  if (ctx) return true; try { ctx = new (window.AudioContext || window.webkitAudioContext)(); rig = build(ctx); } catch { ctx = null; return false; }
  setVolume(vol.sfx, vol.music, vol.air); return true;
}
export function setVolume(s, m, a = vol.air) { vol = { sfx: s, music: m, air: a }; if (rig) for (const [g, v] of [[rig.sfx, s * 1.15], [rig.mus, m * 1.3], [rig.weather, a * 0.5]]) { g.gain.cancelScheduledValues(ctx.currentTime); g.gain.setTargetAtTime(v, ctx.currentTime, 0.04); } } // eased, so that it never clicks
/** Who to ask which notes of the tune are awake, and whether it is night. */
export const listen = f => { hears = f; };

// --- notes
const key = (v, m) => v + near(v, m);
function note(v, m) { const k = key(v, m); let b = bank.get(k); if (!b) { const x = voice(v, near(v, m)); b = (rig || { c: ctx }).c.createBuffer(1, x.length, RATE); b.getChannelData(0).set(x); bank.set(k, b); } return b; }
/** Work notes out ahead of time, one at a time, so that walking about never stutters. */
function prepare(list) { for (const [v, m] of list) if (!bank.has(key(v, m)) && !todo.some(t => key(...t) === key(v, m))) todo.push([v, m]); if (!busy && todo.length) busy = setTimeout(work, 15); }
function work() { busy = 0; const t = todo.shift(); if (!t) return; note(...t); if (todo.length) busy = setTimeout(work, 15); }
/** Put one note into the air at time `t`. */
function sound(r, to, { voice: v, midi, g, len = 1, pan = 0 }, t) {
  const c = r.c, s = c.createBufferSource(), a = c.createGain(), held = HELD.has(v), rate = 2 ** ((midi - near(v, midi)) / 12), wide = len > 1.4; s.buffer = note(v, midi); s.playbackRate.value = v === 'shaker' || v === 'crackle' ? 1 : rate; let last = a;
  if (pan && c.createStereoPanner) { last = c.createStereoPanner(); last.pan.value = pan; a.connect(last); } last.connect(to); s.connect(a);
  if (held) { const up = wide ? 0.16 : 0.045, off = wide ? 0.5 : 0.14; s.loop = true; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + up); a.gain.setValueAtTime(g, Math.max(t + up, t + len)); a.gain.linearRampToValueAtTime(0, Math.max(t + up, t + len) + off); if (!wide) r.sway.connect(s.playbackRate); s.start(t, (midi * 0.37) % 1.9); s.stop(Math.max(t + up, t + len) + off + 0.03); s.onended = () => { try { r.sway.disconnect(s.playbackRate); } catch { /* it was never joined */ } }; }
  else { a.gain.setValueAtTime(g, t); s.start(t); if (v === 'bass') { a.gain.setValueAtTime(g, t + len); a.gain.linearRampToValueAtTime(0, t + len + 0.12); s.stop(t + len + 0.14); } }
}

// --- music
const now = () => { try { return hears() || {}; } catch { return {}; } };
function enter(name) { const g = ctx.createGain(), manner = keep.manner; g.gain.value = loudness(name, manner); g.connect(rig.duck); stage = { name, manner, g, n: 0, next: 0 }; const o = { ...now(), manner }; for (let b = 0; b < 16; b++) prepare(bar(name, b, o).map(e => [e.voice, e.midi])); prepare(warm()); }
function exit(st, secs = 1.3) { if (!st) return; const t = ctx.currentTime; st.g.gain.cancelScheduledValues(t); st.g.gain.setTargetAtTime(0, t, secs / 3); setTimeout(() => st.g.disconnect(), 9000); }
function tick() {
  timer = setTimeout(tick, 110); if (!ctx || ctx.state !== 'running' || document.hidden) return; const t = ctx.currentTime;
  try {
    if (mood && vol.music > 0) {
      if (!stage) enter(piece()); const o = { ...now(), heat: stage.name === mood ? heat : 2, manner: stage.manner }, first = stage.next === 0; if (first && bar(stage.name, 0, o).some(e => !bank.has(key(e.voice, e.midi)))) return weather(t); // the first bar waits until its notes are ready
      if (stage.next < t) stage.next = t + (first ? 0.12 : 0.06); if (stage.next < t + 0.4) { for (const e of bar(stage.name, stage.n, o)) sound(rig, stage.g, e, Math.max(t, stage.next + e.at)); stage.next += length(stage.name, stage.manner); stage.n++; }
    }
    weather(t); shower(t);
  } catch (e) { if (!trouble++) console.warn('The music stopped: ' + e.message); stage = null; if (trouble > 3) mood = null; } // never let sound break play
}
const restart = () => { exit(stage); stage = null; todo.length = 0; if (bank.size > 220) bank.clear(); };
/** Where we are. The music changes with it, unless one piece has been chosen to play everywhere: then only the waves and the wind do. */
export function music(m) { if (m === mood) return; const was = mood && piece(); mood = m; if (ctx) { if (piece() !== was) restart(); settle(); } }
/** What the player would like to hear: a piece to keep wherever they go (null: each place's own), and how to play it. */
export function prefer(name, manner) { const p = PLACES[name] ? name : null, m = MANNERS[manner] ? manner : 'written'; if (p === keep.piece && m === keep.manner) return; const was = piece() + keep.manner; keep = { piece: p, manner: m }; if (ctx && piece() + m !== was) restart(); }
/** How full the board is, from 0 to 2: the music at the table grows with it. */
export const warmth = n => { heat = n; };
export function unlock() { if (!boot()) return; if (ctx.state !== 'running' && !document.hidden) ctx.resume?.()?.catch?.(() => {}); if (!timer) { settle(); tick(); } }
export const sleep = () => { if (ctx?.state === 'running') ctx.suspend?.()?.catch?.(() => {}); }; // a phone in a pocket should be silent

// --- the sound of a place: [length, darkness, loudness, how often it swells, how much, cut above], then what is heard now and then: [voice, from, to, loudness, about every n seconds]
const AIR = {
  sea: [[6, 0.16, 0.5, 0.11, 0.75, 1100], ['drip', 74, 79, 0.05, 9], ['bell', 67, 67, 0.045, 17], ['drum', 38, 40, 0.07, 7]], wood: [[5, 0.5, 0.13, 0.07, 0.6, 2600], ['bird', 88, 98, 0.1, 5], ['tick', 70, 76, 0.05, 11]],
  sand: [[7, 0.3, 0.3, 0.06, 0.85, 1500], ['bell', 49, 49, 0.06, 26], ['shaker', 60, 60, 0.05, 6]], cave: [[6, 0.1, 0.3, 0.05, 0.5, 600], ['drip', 76, 91, 0.13, 2.6], ['drip', 69, 74, 0.1, 5]],
  evening: [[6, 0.12, 0.22, 0.05, 0.4, 500], ['tick', 74, 74, 0.03, 4], ['bird', 62, 64, 0.035, 15]], peak: [[7, 0.4, 0.34, 0.08, 0.9, 1300], ['bell', 64, 64, 0.05, 21]], forge: [[5, 0.05, 0.75, 0.3, 0.35, 320], ['crackle', 60, 60, 0.3, 1.9], ['anvil', 76, 79, 0.05, 6.5], ['puff', 50, 55, 0.14, 4.5]],
  gale: [[5, 0.45, 0.42, 0.16, 0.9, 1900], ['rumble', 40, 46, 0.5, 14], ['anvil', 91, 94, 0.02, 7]], paper: [[6, 0.7, 0.05, 0.04, 0.8, 4000], ['tick', 90, 96, 0.03, 8]], rain: [[7, 0.75, 0.2, 0.07, 0.3, 4200], ['drip', 79, 96, 0.05, 0.8], ['drip', 67, 74, 0.05, 2.2]],
};
const BIRD = (r, to, m, g, t) => { const n = 2 + Math.floor(Math.random() * 4); for (let i = 0; i < n; i++) sound(r, to, { voice: 'flute', midi: m + [0, 3, -2, 5][(i * 3 + n) % 4], g: g * (1 - i * 0.12), len: 0.045, pan: 0.5 }, t + i * 0.13); };
function breeze(r, kind, t) {
  const [bed, ...now] = AIR[kind], [secs, dark, loud, often, much, cut] = bed, c = r.c, g = c.createGain(), v = c.createGain(), f = c.createBiquadFilter(), s = c.createBufferSource(), o = c.createOscillator(), d = c.createGain(), x = hiss(secs, dark, secs * 7), b = c.createBuffer(1, x.length, RATE); b.getChannelData(0).set(x);
  s.buffer = b; s.loop = true; f.type = 'lowpass'; f.frequency.value = cut; o.frequency.value = often; d.gain.value = loud * much * 0.5; v.gain.value = loud * (1 - much * 0.5); o.connect(d); d.connect(v.gain); s.connect(f); f.connect(v); v.connect(g); g.connect(r.weather); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 1.6); s.start(t); o.start(t);
  return { kind, g, now, at: now.map(e => t + e[4] * (0.3 + Math.random())), end() { const q = c.currentTime; g.gain.cancelScheduledValues(q); g.gain.setTargetAtTime(0, q, 0.5); s.stop(q + 3); o.stop(q + 3); setTimeout(() => g.disconnect(), 4000); } };
}
function settle() { const k = PLACES[mood]?.air; if (!rig || air?.kind === k) return; air?.end(); air = k ? breeze(rig, k, ctx.currentTime + 0.02) : null; if (air) prepare(air.now.flatMap(([v, a, b]) => (v === 'bird' ? [] : [[v, a], [v, b]]))); }
/** Rain falls over whatever else is to be heard in a place, as hard as it is raining. */
function shower(t) { const k = rig ? now().rain || 0 : 0; if (k < 0.1) { pour?.end(); pour = null; return; } if (!pour) { pour = breeze(rig, 'rain', t + 0.02); prepare(pour.now.flatMap(([v, a, b]) => [[v, a], [v, b]])); } if (Math.abs((pour.k || 0) - k) > 0.02) { pour.k = k; pour.g.gain.cancelScheduledValues(t); pour.g.gain.setTargetAtTime(0.35 + 0.65 * k, t, 1.2); } weather(t, rig, pour); }
function weather(t, r = rig, a = air) { if (!a) return; a.now.forEach(([v, lo, hi, g, every], i) => { if (a.at[i] > t + 0.4) return; if (a.at[i] > t) { const m = lo + Math.floor(Math.random() * (hi - lo + 1)); if (v === 'bird') BIRD(r, a.g, m, g, a.at[i]); else sound(r, a.g, { voice: v, midi: m, g: g * (0.6 + 0.6 * Math.random()), pan: Math.random() * 1.4 - 0.7 }, a.at[i]); } a.at[i] = Math.max(t, a.at[i]) + every * (0.5 + Math.random()); }); }

// --- effects: played on the same instruments, and in the key of whatever music is playing
let trim = 1, hit = (v, g, midi, at = 0, len = 0.3, pan = 0) => sound(rig, rig.sfx, { voice: v, midi, g: g * trim, len, pan }, ctx.currentTime + 0.005 + at);
const P = () => PLACES[mood] || PLACES.title, up = (d, o = 0) => { const p = P(), lift = p.root < 48 ? 12 : 0; return pitch(p, d, o) + lift; };
const CHAIN = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16];
const LAND = { // each element comes down in its own way
  ember: () => { hit('crackle', 0.5, 60); hit('puff', 0.3, 62); }, tide: () => { hit('drip', 0.3, 69, 0.02); hit('drip', 0.2, 76, 0.09); hit('puff', 0.16, 74); }, gale: () => { hit('puff', 0.34, 92); hit('puff', 0.2, 99, 0.08); }, stone: () => { hit('drum', 0.3, 36); hit('tick', 0.35, 55, 0.03); hit('tick', 0.2, 50, 0.08); }, lumen: () => { hit('glass', 0.16, up(9, 1)); hit('glass', 0.1, up(11, 1), 0.06); }, umbra: () => { hit('vibe', 0.24, up(0, -1)); hit('puff', 0.18, 50); },
};
const MANNER = [['lute', 0.16], ['vibe', 0.16], ['reed', 0.075], ['tick', 0.16], ['flute', 0.09], ['box', 0.1], ['horn', 0.08], ['harp', 0.15]]; // how people talk: everyone has an instrument and a pitch of their own
const GRAND = { win: 0.62, legend: 0.68, ten: 0.72, fuse: 0.72, lose: 0.75, concord: 0.8, storm: 0.7, tap: 1.7, shield: 1.5, talk: 1.5, step: 1.6, pick: 1.3 };
const sum = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const FX = {
  riffle: () => { for (let i = 0; i < 9; i++) hit('shaker', 0.1 + i * 0.008, 64 + (i % 3) * 3, i * 0.036); hit('puff', 0.3, 66, 0.3); hit('drum', 0.3, 47, 0.42); },
  spin: (s = 0.8) => { for (let i = 0; i < 11; i++) { const k = i / 11; hit('tick', 0.2 - k * 0.06, 86 - i, s * (1 - (1 - k) ** 0.42)); } hit('shaker', 0.14, 60); }, chosen: p => { hit('drum', 0.4, 45); hit('lute', 0.34, up(p ? 3 : 4, 0)); hit('lute', 0.26, up(p ? 5 : 7, 0), 0.07); },
  tap: () => hit('tick', 0.16, 82), pick: () => { hit('shaker', 0.16, 60); hit('lute', 0.2, up(4, 1)); },
  place: e => { hit('drum', 0.62, 43); hit('tick', 0.3, 64); LAND[e]?.(); },
  capture: (k = 0) => { const d = CHAIN[Math.min(k, 9)]; hit('box', 0.34, up(d, 1)); hit('harp', 0.34, up(d)); hit('puff', 0.2, 84); if (k > 2) hit('glass', 0.12, up(d + 2, 1), 0.05); },
  ten: (k = 0) => { [0, 2, 4, 7, 9].forEach((d, i) => hit('box', 0.26, up(d + (k % 3), 1), i * 0.05)); hit('bell', 0.3, up(0)); hit('drum', 0.5, 38); hit('puff', 0.3, 96); },
  shield: () => { hit('anvil', 0.24, 79); hit('glass', 0.14, up(4, 1), 0.02); }, boost: () => { hit('harp', 0.34, up(2, 1)); hit('harp', 0.34, up(4, 1), 0.08); }, hush: () => { hit('vibe', 0.28, up(2)); hit('vibe', 0.24, up(0), 0.11); },
  haul: () => { hit('rumble', 0.5, 48); hit('lute', 0.36, up(0, -1)); hit('lute', 0.3, up(2, -1), 0.16); hit('tick', 0.24, 58, 0.34); }, beam: () => { [0, 4, 9].forEach((d, i) => hit('choir', 0.11, up(d), i * 0.05, 0.5)); hit('glass', 0.14, up(11, 1), 0.12); },
  legend: () => { duck(2.6); hit('drum', 0.9, 33); hit('rumble', 0.5, 42); [0, 4, 7].forEach((d, i) => hit('horn', 0.34, up(d), i * 0.17, i === 2 ? 1.1 : 0.17)); [0, 2, 4].forEach(d => hit('strings', 0.13, up(d), 0.34, 1)); hit('bell', 0.3, up(0, -1), 0.34); },
  opens: () => { hit('glass', 0.2, up(4, 1)); hit('glass', 0.16, up(7, 1), 0.05); hit('tick', 0.3, 70); hit('puff', 0.3, 78, 0.04); hit('harp', 0.3, up(0, 1), 0.06); },
  concord: () => { [0, 2, 4, 7, 9, 11].forEach((d, i) => hit('harp', 0.32, up(d), i * 0.075)); hit('glass', 0.2, up(9, 1), 0.45); hit('glass', 0.14, up(11, 1), 0.52); },
  fuse: () => { duck(2); [0, 2, 4].forEach(d => hit('strings', 0.14, up(d, -1), 0, 1.5)); [0, 1, 2, 4, 5, 7, 9, 11].forEach((d, i) => hit('harp', 0.28, up(d), 0.1 + i * 0.06)); hit('bell', 0.4, up(0), 0.62); hit('glass', 0.2, up(7, 1), 0.64); },
  storm: () => { hit('rumble', 0.9, 44); hit('rumble', 0.5, 38, 0.22); hit('puff', 0.4, 70, 0.04); }, coin: () => { hit('box', 0.26, 91); hit('box', 0.28, 96, 0.07); hit('anvil', 0.05, 98, 0.07); },
  win: () => { duck(3.2); [[8, 0, 0.3], [6, 0.32, 0.15], [4, 0.48, 0.15], [7, 0.64, 1.3]].forEach(([d, t, l]) => { hit('horn', 0.3, up(d), t, l); hit('harp', 0.4, up(d, 1), t); }); [0, 2, 4].forEach(d => hit('strings', 0.13, up(d), 0.64, 1.4)); [0, 0.32, 0.64].forEach(t => hit('drum', 0.5, 41, t)); hit('bell', 0.34, up(0), 0.64); [7, 9, 11, 14].forEach((d, i) => hit('box', 0.2, up(d, 1), 0.72 + i * 0.07)); },
  lose: () => { duck(3); [5, 4, 2, 0].forEach((d, i) => hit('vibe', 0.34, up(d, -1) + 12, i * 0.26)); [-2, 0, 3].forEach(d => hit('choir', 0.1, up(d, -1), 0.5, 1.2)); },
  talk: who => { const h = sum(who), [v, g] = MANNER[h % MANNER.length]; hit(v, g, up([0, 2, 4, 1, 5][Math.floor(Math.random() * 5)], v === 'tick' ? 2 : 0) + ((h >> 4) % 9) - 4, 0, 0.05); },
  alert: () => { hit('horn', 0.2, up(4), 0, 0.09); hit('horn', 0.24, up(7), 0.1, 0.24); }, step: k => hit(k === 'wood' ? 'tick' : 'puff', { wood: 0.1, stone: 0.09, snow: 0.12 }[k] || 0.08, { wood: 46, stone: 88, snow: 96, sand: 90 }[k] || 72, 0, 0.1, Math.random() * 0.3 - 0.15),
  note: i => { const [, d] = tune(P())[i - 1]; hit(i === MISSING ? 'bell' : 'box', 0.4, up(d, 1)); hit('harp', 0.4, up(d)); },
};
/** Let an important moment be heard over the music. */
function duck(secs) { const g = rig.duck.gain, t = ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(0.3, t, 0.06); g.setTargetAtTime(1, t + secs, 0.6); }
/** The notes the effects of this place will want, found by playing them all to nobody. */
function warm() { const real = hit, L = [], was = rig.duck; hit = (v, g, m) => L.push([v, m]); try { rig.duck = ctx.createGain(); for (const k of Object.keys(LAND)) FX.place(k); for (const n of ['tap', 'pick', 'shield', 'boost', 'hush', 'win', 'lose', 'concord', 'opens']) FX[n](); for (let k = 0; k < 5; k++) FX.capture(k); FX.ten(0); } finally { hit = real; rig.duck = was; } return L; }
export function play(name, k) { if (!ctx || ctx.state !== 'running' || !vol.sfx) return; try { trim = GRAND[name] || 1; FX[name](k); } catch { /* never let sound break play */ } }
/** The tune as far as someone knows it: the sleeping notes are left out. */
export function hum(known, onNote = () => {}) { if (!ctx || ctx.state !== 'running') return; duck(5.5); const p = PLACES.title, s = 0.17; for (const [i, d, t, l] of tune(p)) setTimeout(() => { onNote(i, known.includes(i)); if (known.includes(i)) try { hit('harp', 0.6, pitch(p, d)); hit(i === MISSING ? 'bell' : 'box', 0.34, pitch(p, d, 1)); } catch { /* as above */ } void l; }, t * s * 1000); }
/** What is going on, for the tests. */
export const state = () => ({ on: ctx?.state || 'off', mood, playing: stage?.name || null, manner: stage?.manner || null, keep: { ...keep }, bars: stage?.n || 0, air: air?.kind || null, heat, bank: bank.size, todo: todo.length, trouble, vol });
/** Play a place, or an effect, into a file instead of a speaker. Used by tools/listen.mjs. */
export async function rehearse({ place, effect, arg, secs = 20, rate = 44100, music: m = 0.35, sfx = 0.7, air: w = 0, rain = 0, ...o }) {
  const c = new OfflineAudioContext(2, Math.floor(secs * rate), rate), r = build(c), old = [ctx, rig, mood]; bank.clear(); r.mus.gain.value = m * 1.3; r.sfx.gain.value = sfx * 1.15; r.weather.gain.value = w * 0.5; ctx = c; rig = r; mood = place || 'match';
  try {
    trim = GRAND[effect] || 1; if (effect) FX[effect](arg); else { const g = c.createGain(); g.gain.value = loudness(place, o.manner); g.connect(r.duck); if (m) for (let n = o.from || 0, t = 0.05; t < secs; n++, t += length(place, o.manner)) for (const e of bar(place, n, o)) sound(r, g, e, t + e.at); if (w) for (const k of [PLACES[place].air, rain && 'rain']) if (k) { const a = breeze(r, k, 0); for (let t = 0; t < secs; t += 0.2) weather(t, r, a); } }
    const b = await c.startRendering(); return [b.getChannelData(0), b.getChannelData(1)];
  } finally { [ctx, rig, mood] = old; bank.clear(); }
}

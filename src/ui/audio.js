// All sound is synthesised here at run time; there are no recordings and nothing to license.
let ctx, sfx, mus, vol = { sfx: 0.7, music: 0.35 }, mood = null, timer = 0;
const SCALES = { // each place has a root, a mode and a tempo
  title: [146.8, [0, 2, 3, 7, 9, 12, 14], 0.62], lanternquay: [146.8, [0, 2, 4, 7, 9, 12, 16], 0.56], rootholm: [130.8, [0, 2, 4, 7, 9, 12, 14], 0.7], ossuary: [138.6, [0, 1, 4, 5, 7, 8, 12], 0.72], hollowmere: [155.6, [0, 2, 3, 7, 8, 12, 15], 0.8], gloamgate: [123.5, [0, 1, 3, 7, 8, 12, 13], 0.74], cairn: [164.8, [0, 2, 7, 9, 12, 14, 19], 0.95], cindermarch: [110, [0, 3, 5, 7, 10, 12, 15], 0.42], skarnspire: [174.6, [0, 2, 5, 7, 10, 12, 14], 0.4], unwritten: [146.8, [0, 4, 7, 11, 12, 14, 18], 1.1], match: [130.8, [0, 2, 3, 5, 7, 10, 12], 0.38], cup: [146.8, [0, 2, 4, 5, 7, 9, 12], 0.3],
};
function boot() {
  if (ctx) return true;
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return false; }
  sfx = ctx.createGain(); mus = ctx.createGain(); const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400;
  const echo = ctx.createDelay(1), fb = ctx.createGain(); echo.delayTime.value = 0.38; fb.gain.value = 0.34;
  mus.connect(lp); lp.connect(ctx.destination); lp.connect(echo); echo.connect(fb); fb.connect(echo); fb.connect(ctx.destination); sfx.connect(ctx.destination);
  setVolume(vol.sfx, vol.music); return true;
}
export function setVolume(s, m) { vol = { sfx: s, music: m }; if (ctx) { sfx.gain.value = s; mus.gain.value = m * 0.5; } }
export function unlock() { if (!boot()) return; if (ctx.state === 'suspended') ctx.resume().catch(() => {}); if (mood && !timer) loop(); }
function tone(f, t, d, { type = 'triangle', g = 0.2, to, bus = sfx, a = 0.006 } = {}) { const o = ctx.createOscillator(), v = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + a); v.gain.exponentialRampToValueAtTime(0.0008, t + d); o.connect(v); v.connect(bus); o.start(t); o.stop(t + d + 0.03); }
function noise(t, d, f, g, q = 1, to) { const n = Math.floor(ctx.sampleRate * d), b = ctx.createBuffer(1, n, ctx.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = ctx.createBufferSource(), l = ctx.createBiquadFilter(), v = ctx.createGain(); s.buffer = b; l.type = 'bandpass'; l.frequency.setValueAtTime(f, t); if (to) l.frequency.exponentialRampToValueAtTime(to, t + d); l.Q.value = q; v.gain.value = g; s.connect(l); l.connect(v); v.connect(sfx); s.start(t); }
const FX = {
  tap: t => { noise(t, 0.04, 2600, 0.25, 2); tone(420, t, 0.05, { g: 0.05 }); },
  pick: t => { noise(t, 0.09, 1800, 0.3, 1.5, 3600); tone(523, t, 0.08, { g: 0.07 }); },
  place: t => { noise(t, 0.07, 700, 0.9, 0.8); tone(150, t, 0.16, { type: 'sine', g: 0.5, to: 70 }); },
  capture: (t, k = 0) => { const f = 392 * 2 ** (Math.min(k, 9) * 2 / 12); noise(t, 0.12, 1400, 0.4, 1, 3200); tone(f, t, 0.24, { g: 0.2 }); tone(f * 1.5, t + 0.05, 0.26, { g: 0.12 }); },
  ten: (t, k = 0) => { const f = 440 * 2 ** (k * 2 / 12); [1, 1.25, 1.5, 2].forEach((m, i) => tone(f * m, t + i * 0.045, 0.6, { type: 'sine', g: 0.17 })); noise(t, 0.3, 5200, 0.12, 3); },
  shield: t => { tone(880, t, 0.35, { type: 'square', g: 0.05 }); tone(1320, t, 0.4, { g: 0.12 }); noise(t, 0.1, 3800, 0.3, 4); },
  boost: t => { tone(523, t, 0.12, { g: 0.1 }); tone(784, t + 0.07, 0.16, { g: 0.1 }); }, haul: t => { tone(82, t, 0.62, { type: 'sine', g: 0.26, to: 124 }); tone(164, t + 0.07, 0.46, { type: 'triangle', g: 0.07, to: 247 }); tone(1318, t + 0.42, 0.18, { type: 'sine', g: 0.03 }); }, beam: t => { tone(98, t, 0.55, { type: 'triangle', g: 0.2 }); tone(147, t + 0.05, 0.5, { type: 'sine', g: 0.14 }); tone(1175, t + 0.12, 0.34, { type: 'sine', g: 0.035 }); }, hush: t => tone(300, t, 0.3, { type: 'sine', g: 0.16, to: 120 }),
  legend: t => { tone(98, t, 1.5, { type: 'triangle', g: 0.3, to: 49 }); [0, 7, 12, 16, 19, 24].forEach((n, i) => tone(196 * 2 ** (n / 12), t + 0.12 + i * 0.045, 1.5, { type: 'sine', g: 0.11 })); },
  concord: t => [0, 4, 7, 11, 14].forEach((n, i) => tone(392 * 2 ** (n / 12), t + i * 0.09, 1.1, { type: 'sine', g: 0.14 })),
  fuse: t => { tone(110, t, 0.5, { type: 'sine', g: 0.35, to: 440 }); [0, 7, 12, 16, 19].forEach((n, i) => tone(329.6 * 2 ** (n / 12), t + 0.42 + i * 0.05, 1.2, { type: 'sine', g: 0.15 })); noise(t + 0.4, 0.4, 4200, 0.3, 2, 900); },
  storm: t => { noise(t, 0.7, 260, 1.2, 0.6, 90); tone(70, t, 0.6, { type: 'sawtooth', g: 0.12, to: 40 }); }, step: t => noise(t, 0.03, 500, 0.18, 1),
  win: t => [0, 4, 7, 12, 16, 19].forEach((n, i) => { tone(293.7 * 2 ** (n / 12), t + i * 0.11, 0.9, { g: 0.17 }); tone(146.8 * 2 ** (n / 12), t + i * 0.11, 0.9, { type: 'sine', g: 0.12 }); }),
  lose: t => [7, 3, 0, -5].forEach((n, i) => tone(220 * 2 ** (n / 12), t + i * 0.19, 0.9, { type: 'sine', g: 0.2 })), coin: t => { tone(988, t, 0.08, { g: 0.12 }); tone(1319, t + 0.07, 0.25, { g: 0.12 }); },
  talk: t => tone(300 + Math.random() * 90, t, 0.035, { type: 'triangle', g: 0.045 }), alert: t => { tone(660, t, 0.1, { type: 'square', g: 0.06 }); tone(990, t + 0.09, 0.2, { type: 'square', g: 0.06 }); },
};
export function play(name, k) { if (!ctx || ctx.state !== 'running' || !vol.sfx) return; try { FX[name](ctx.currentTime + 0.005, k); } catch { /* never let sound break play */ } }
let beat = 0, last = 3;
function loop() {
  timer = setTimeout(() => {
    timer = 0; if (!mood) return;
    if (ctx && ctx.state === 'running' && vol.music > 0 && !document.hidden) {
      const [root, sc, len] = SCALES[mood] || SCALES.title, t = ctx.currentTime + 0.05;
      if (beat % 8 === 0) { const c = [0, 3, 4, 2][(beat / 8) % 4 | 0]; [0, 2, 4].forEach(i => tone(root * 2 ** (sc[(c + i) % 5] / 12), t, len * 8.500, { type: 'sine', g: 0.11, bus: mus, a: len * 2 })); tone(root / 2 * 2 ** (sc[c % 5] / 12), t, len * 7, { type: 'triangle', g: 0.14, bus: mus, a: 0.05 }); }
      if (Math.random() < (beat % 2 ? 0.42 : 0.78)) { last = Math.max(0, Math.min(6, last + Math.floor(Math.random() * 5) - 2)); tone(root * 2 * 2 ** (sc[last] / 12), t, 1.4, { type: mood === 'cindermarch' ? 'sawtooth' : 'triangle', g: mood === 'cindermarch' ? 0.035 : 0.12, bus: mus, a: 0.012 }); }
      if ((mood === 'cindermarch' || mood === 'cup' || mood === 'match') && beat % 4 === 0) tone(root / 2, t, 0.18, { type: 'sine', g: 0.22, to: root / 4, bus: mus });
      beat++;
    }
    loop();
  }, (SCALES[mood] || SCALES.title)[2] * 1000);
}
export function music(m) { if (m === mood) return; mood = m; beat = 0; if (ctx && !timer && m) loop(); }

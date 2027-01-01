// How a guardian looks when it is standing in the world: its card's creature, cleaned of the glow it is painted in, with its eye or its lamp out while it sleeps.
import { Px } from './px.js';
const W = 300, H = 360, canvas = () => Object.assign(document.createElement('canvas'), { width: W, height: H });
const P = s => s.split(' ').map(q => q.split(',').map(Number)), path = (g, p) => { g.beginPath(); p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); };
const TOWER = P('145,64 150,56 176,31 204,57 207,64 199,65 199,83 212,83 212,90 207,98 212,106 208,110 203,112 206,130 146,130 149,112 140,110 139,104 144,98 138,90 138,83 153,83 153,65'), LAMP = [155, 64, 42, 32];
const DRESS = {
  grove(g, eye) { if (eye) return; g.scale(W / 170, W / 170); g.fillStyle = '#94703c'; g.beginPath(); g.ellipse(142, 135, 10, 7, 0, 0, 7); g.fill(); g.strokeStyle = '#2a1a10'; g.lineWidth = 2; g.beginPath(); g.arc(142, 131, 8, 0.35, 2.8); g.stroke(); },
  slowhand(g, eye) { if (eye) return; for (const x of [124, 176]) { g.fillStyle = '#6a2a62'; g.beginPath(); g.ellipse(x, 144, 17, 13, 0, 0, 7); g.fill(); g.strokeStyle = '#1c0a2e'; g.lineWidth = 3.4; g.beginPath(); g.arc(x, 136, 16, 0.5, 2.64); g.stroke(); } },
  hungryforge(g, eye) { // the glow it is painted in, under its feet; and while it sleeps, lids over its eyes and the fire banked low behind its teeth
    g.clearRect(0, 319, W, H); if (eye) return; for (const x of [99, 200]) { g.fillStyle = '#4a2420'; g.beginPath(); g.ellipse(x, 160, 25, 20, 0, 0, 7); g.fill(); g.strokeStyle = '#180a0c'; g.lineWidth = 3.6; g.beginPath(); g.arc(x, 152, 19, 0.45, 2.69); g.stroke(); }
    g.globalCompositeOperation = 'source-atop'; path(g, P('58,300 58,226 72,203 104,192 150,188 196,192 228,203 241,226 241,300')); g.fillStyle = 'rgba(22,7,12,.72)'; g.fill(); g.globalCompositeOperation = 'source-over';
  },
  walkinglight(g, eye) {
    path(g, TOWER); const d = g.getImageData(120, 24, 112, 102), q = d.data; for (let i = 0; i < q.length; i += 4) { const x = 120 + (i / 4) % 112, y = 24 + Math.floor(i / 448); if (Math.hypot(x - 176, y - 78) < 54 && !g.isPointInPath(x + 0.5, y + 0.5) && q[i] > q[i + 2] + 22 && q[i + 1] > 90) q[i + 3] = 0; } g.putImageData(d, 120, 24);
    g.globalCompositeOperation = 'source-atop'; if (!eye) { g.globalCompositeOperation = 'multiply'; path(g, TOWER); g.save(); g.clip(); g.fillStyle = '#a39aa8'; g.fillRect(0, 0, W, 64); g.fillRect(0, 84, W, 60); g.restore(); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#26304a'; g.fillRect(...LAMP); g.fillStyle = '#46587a'; for (const x of [158, 172, 186]) g.fillRect(x, 66, 3, 27); g.fillStyle = '#141a2c'; for (const x of [154, 168, 182, 195]) g.fillRect(x, 64, 2.4, 32); }
  },
};
/** How far down in the water it lies, up and resting: its size, and how many of its 360 rows lower it is drawn. */
const LIES = { hungryforge: { up: [1, 41], low: [1, 41] }, slowhand: { up: [1.08, 36], low: [1.15, 74] } };
/** The creature on a canvas of 300 by 360. */
export function dressed(id, pic, eye, up = true) { const c = canvas(), g = c.getContext('2d', { willReadFrequently: true }), [k, y] = LIES[id]?.[up ? 'up' : 'low'] || [1, 0]; g.translate(W / 2, y); g.scale(k, k); g.translate(-W / 2, 0); g.drawImage(pic, 0, 0, W, H); g.save(); DRESS[id]?.(g, eye); g.restore(); return c; }
/** Which pixels give light of their own once it is awake, on the picture of 172 by 205 that the world keeps. */
export function aglow(id, p) { if (id === 'hungryforge') return p.each((x, y) => { const c = p.get(x, y); return p.a(x, y) > 200 && c[0] > 222 && c[1] > 128 && c[2] < 170 ? [...c, 200] : null; }); if (id === 'slowhand') return p.each((x, y) => { const c = p.get(x, y); return p.a(x, y) > 200 && ((c[0] > 220 && c[1] > 185 && c[2] < 150) || (y > 184 && Math.abs(x - 86) < 13 && c[0] + c[1] + c[2] > 630)) ? [...c, 200] : null; }); if (id !== 'walkinglight') return p; for (let y = 34; y < 56; y++) for (let x = 86; x < 114; x++) { const c = p.get(x, y); if (p.a(x, y) > 200 && c[0] + c[1] + c[2] > 640) p.set(x, y, c, 200); } return p; }
/** Where the lamp is, from its feet: across and up, as shares of the picture's width and height; and where its legs meet the water, sitting and standing. */
export const LIGHT = { hungryforge: { at: [0, 0.22], low: [0, 0.2], head: 0.1, dark: true, legs: { up: [], low: [] } }, walkinglight: { at: [0.087, 0.775], low: [0.087, 0.72], legs: { up: [[-0.275, 1], [0.222, 0.9]], low: [[-0.19, 0.75], [0.27, 0.7]] } },
  slowhand: { at: [0, 0.07], low: [0, 0.3], head: -2.1, dark: true, legs: { up: [[-0.28, 0.9], [-0.1, 0.8], [0.09, 0.8], [0.27, 0.9]], low: [[-0.3, 0.9], [0, 1.5], [0.3, 0.9]] } } };
const FADE = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/** A beam of light: thick by the lamp, a scatter of bright points by the end. */
export const beam = () => new Px(150, 34).each((x, y) => { const u = x / 150, half = 2 + u * 15, v = Math.abs(y - 16.5) / half; return v < 1 && (1 - u) * (1.05 - v * 0.75) * 11 > FADE[((y & 3) << 2) | (x & 3)] + 0.6 ? [255, 236 - u * 30, 168 - u * 50, 200] : null; });
/** Water broken by something standing in it. */
export const ripple = k => new Px(44, 18).each((x, y) => { const r = Math.hypot((x - 21.5) / 21, (y - 8.5) / 8), a = Math.atan2(y - 8.5, x - 21.5), w = 0.05 * Math.sin(a * 5 + k * 2.1); return (Math.abs(r - 0.62 - k * 0.1 - w) < 0.07 && Math.sin(a * 3 + k) > -0.72) || (Math.abs(r - 0.36 - k * 0.1 + w) < 0.08 && Math.sin(a * 2 - k) > -0.5) ? [226, 244, 236] : null; });

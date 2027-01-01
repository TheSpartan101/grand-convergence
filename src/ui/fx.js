// Light and sparks over the board. One canvas, drawn only while something is moving; switched off with Animation.
import { G, $ } from './core.js';
let cv, g, bits = [], on = 0, last = 0;
const COL = { ember: ['#ff8a3c', '#ffd27a'], tide: ['#54d6e0', '#d7fbff'], stone: ['#b9c46a', '#f0efc0'], gale: ['#b5c8ff', '#ffffff'], lumen: ['#ffe07a', '#fffbe0'], umbra: ['#c48cff', '#f0dcff'], gold: ['#f2b93a', '#fff3bd'] };
function ready() {
  const b = $('#bd'); if (!b || !G.S.settings.motion || matchMedia('(prefers-reduced-motion:reduce)').matches) return false;
  if (!cv || cv.parentNode !== b.parentNode) { cv?.remove(); cv = Object.assign(document.createElement('canvas'), { className: 'fx' }); cv.setAttribute('aria-hidden', 'true'); b.parentNode.append(cv); g = cv.getContext('2d'); bits = []; }
  const r = cv.parentNode.getBoundingClientRect(), d = Math.min(1.5, devicePixelRatio || 1); if (cv.width !== Math.round(r.width * d) || cv.height !== Math.round(r.height * d)) { cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); } g.setTransform(d, 0, 0, d, 0, 0); return true;
}
const at = i => { const e = $(`[data-cell="${i}"]`).getBoundingClientRect(), r = cv.parentNode.getBoundingClientRect(); return [e.left - r.left + e.width / 2, e.top - r.top + e.height / 2, e.width, e.height]; };
function tick(t) {
  const dt = Math.min(0.05, (t - last) / 1000); last = t; if (!cv?.isConnected) { on = 0; bits = []; return; } g.clearRect(0, 0, cv.width, cv.height); g.globalCompositeOperation = 'lighter';
  bits = bits.filter(b => (b.t += dt) < b.life); for (const b of bits) { if (b.t < 0) continue; const k = b.t / b.life; g.globalAlpha = Math.max(0, 1 - k); b.draw(k, dt); } g.globalAlpha = 1; if (bits.length) requestAnimationFrame(tick); else { on = 0; g.clearRect(0, 0, cv.width, cv.height); }
}
const go = () => { if (!on) { on = 1; last = performance.now(); requestAnimationFrame(tick); } }, add = (life, draw, wait = 0) => bits.push({ t: -wait, life, draw });
const spark = (x, y, a, v, c, size, life, fall = 260) => { let vx = Math.cos(a) * v, vy = Math.sin(a) * v; add(life, (k, dt) => { x += vx * dt; y += vy * dt; vy += fall * dt; vx *= 1 - 1.6 * dt; g.strokeStyle = c; g.lineWidth = size * (1 - k); g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x - vx * 0.035, y - vy * 0.035); g.stroke(); }); };
const ring = (x, y, r, c, w, life, wait) => add(life, k => { const q = 1 - (1 - k) ** 3; g.strokeStyle = c; g.lineWidth = w * (1 - k) + 0.5; g.beginPath(); g.arc(x, y, r * q, 0, 7); g.stroke(); }, wait);
/** A taken card throws sparks of the taker's element, away from the blow. */
export function burst(cell, element, dir, big) {
  if (!ready()) return; const [x, y, w, h] = at(cell), c = COL[big ? 'gold' : element] || COL.gold, away = dir === undefined ? null : [-1.571, 0, 1.571, 3.1416][dir], ox = away === null ? x : x - Math.cos(away) * w / 2, oy = away === null ? y : y - Math.sin(away) * h / 2;
  for (let i = 0; i < (big ? 34 : 16); i++) spark(ox, oy, away === null ? Math.random() * 6.283 : away + (Math.random() - 0.5) * 2.3, 90 + Math.random() * (big ? 380 : 230), c[i % 2], 2 + Math.random() * 3, 0.35 + Math.random() * 0.4);
  if (big) { ring(ox, oy, w * 1.25, c[0], 9, 0.6); ring(ox, oy, w * 0.8, c[1], 4, 0.5, 0.08); } go();
}
/** Lightning from the card that strikes to the card it strikes. */
export function bolt(from, to, element) {
  if (!ready() || from === undefined || from === to) return; const [a, b] = at(from), [c, d] = at(to), col = COL[element] || COL.gold; for (let n = 0; n < 2; n++) { const p = Array.from({ length: 9 }, (_, i) => { const k = i / 8, j = i % 8 ? (Math.random() - 0.5) * 26 : 0; return [a + (c - a) * k + (d - b ? j : 0), b + (d - b) * k + (d - b ? 0 : j)]; }); add(0.34, () => { g.strokeStyle = col[n]; g.lineWidth = n ? 2 : 6; g.lineJoin = 'round'; g.beginPath(); p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...q)); g.stroke(); }); } go();
}
/** Two cards becoming one: light runs in from both, then out along the join. */
export function weld(a, b) {
  if (!ready()) return; const [x, y, w, h] = at(a), [c, d] = at(b), mx = (x + c) / 2, my = (y + d) / 2, up = Math.abs(c - x) > Math.abs(d - y), L = up ? h : w;
  for (let i = 0; i < 30; i++) { const s = i % 2 ? [x, y] : [c, d], px = s[0] + (Math.random() - 0.5) * w, py = s[1] + (Math.random() - 0.5) * h, q = (Math.random() - 0.5) * L * 0.8, tx = mx + (up ? 0 : q), ty = my + (up ? q : 0); add(0.45, k => { const e = k * k; g.fillStyle = COL.gold[i % 2]; g.beginPath(); g.arc(px + (tx - px) * e, py + (ty - py) * e, 3.5 * (1 - k * 0.5), 0, 7); g.fill(); }, Math.random() * 0.15); }
  for (let i = 0; i < 26; i++) { const q = (Math.random() - 0.5) * L, s = i % 2 ? 1 : -1; setTimeout(() => { if (cv?.isConnected) { spark(mx + (up ? 0 : q), my + (up ? q : 0), up ? (s > 0 ? 0 : 3.1416) + (Math.random() - 0.5) : s * 1.571 + (Math.random() - 0.5), 120 + Math.random() * 240, COL.gold[i % 2], 3, 0.6); go(); } }, 420); } ring(mx, my, w * 1.5, '#f2b93a', 10, 0.75, 0.42); go();
}
/** The board gives a little under a heavy blow. */
export function thud() { const b = $('#bd'); if (!b || !G.S.settings.motion) return; b.classList.remove('thud'); void b.offsetWidth; b.classList.add('thud'); }

// Light and sparks over the board. One canvas, drawn only while something is moving; switched off with Animation.
import { G, $, asset } from './core.js';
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
const moves = () => G.S.settings.motion && !matchMedia('(prefers-reduced-motion:reduce)').matches, ms = t => t / G.S.settings.speed;
/** Something painted that lives over the table for a moment. */
const over = (cls, html, x, y, life) => { const e = document.createElement('div'); e.className = cls; e.setAttribute('aria-hidden', 'true'); e.style.left = x + 'px'; e.style.top = y + 'px'; e.innerHTML = html; $('#bd').parentNode.append(e); setTimeout(() => e.remove(), ms(life)); return e; };
/** The card that strikes leans into the one it is taking, and its element breaks where they touch. Gives back how long the lean takes. */
export function strike(from, to, element, depth = 0) {
  if (!moves() || !ready() || from === undefined || from === to) return 0; const a = $(`[data-cell="${from}"] .card`), b = $(`[data-cell="${to}"] .card`); if (!a || !b) return 0;
  const [x, y, w, h] = at(from), [c, d] = at(to), next = Math.hypot((c - x) / w, (d - y) / h) < 1.3, ux = Math.sign(Math.round((c - x) / w)), uy = Math.sign(Math.round((d - y) / h)), t = ms(110); a.parentNode.style.zIndex = 6;
  a.animate([{ transform: 'none' }, { transform: `translate(${-ux * 5}%,${-uy * 4}%) scale(1.03)`, offset: 0.16 }, { transform: `translate(${ux * 17}%,${uy * 14}%) scale(1.07)`, offset: 0.42, easing: 'cubic-bezier(.2,.9,.3,1)' }, { transform: 'none' }], { duration: t * 2.6, easing: 'cubic-bezier(.6,0,.9,.4)' }).finished.then(() => { a.parentNode.style.zIndex = ''; }, () => {});
  setTimeout(() => { if (!a.isConnected && !$(`[data-cell="${to}"]`)) return; const big = element === 'gold', k = (big ? 1.75 : 1.24) + Math.min(depth, 3) * 0.1, e = over('blow', `<img src="${asset('table', 'hud-blow-' + element)}" alt="">`, next ? (x + c) / 2 : c, next ? (y + d) / 2 : d, 460); e.style.width = w * k + 'px'; e.style.rotate = Math.random() * 50 - 25 + 'deg'; if (!big && !depth) tap(ux, uy); }, t); return 110;
}
/** The board moves a little the way the blow went. */
const tap = (x, y) => $('#bd')?.animate([{ transform: 'none' }, { transform: `translate(${x * 4}px,${y * 4}px)` }, { transform: `translate(${-x * 2}px,${-y * 2}px)` }, { transform: 'none' }], { duration: ms(190), easing: 'ease-out' });
/** A card set down: dust from under its edges. */
export function land(cell, element) { if (!ready()) return; const [x, y, w, h] = at(cell), c = COL[element] || COL.gold; for (let i = 0; i < 18; i++) { const s = i % 2 ? 1 : -1, q = Math.random(); spark(x + s * w * 0.48, y + (q - 0.5) * h, s > 0 ? (q - 0.5) * 1.1 : Math.PI - (q - 0.5) * 1.1, 50 + Math.random() * 110, c[i % 3 ? 0 : 1], 1.5 + Math.random() * 2.5, 0.28 + Math.random() * 0.3, 60); } go(); setTimeout(() => moves() && tap(0, 0.7), ms(150)); }
/** A stone carried from a taken card up to the beam; `then` runs as it is set. */
export function carry(cell, gem, to, then) {
  if (!moves() || !ready()) return false; const [x, y] = at(cell), r = cv.parentNode.getBoundingClientRect(), q = gem.getBoundingClientRect(), tx = q.left - r.left + q.width / 2, ty = q.top - r.top + q.height / 2, e = over('mote', `<img src="${asset('table', to ? 'hud-gem-z' : 'hud-gem-a')}" alt="">`, x, y, 560), bow = (tx > x ? -1 : 1) * 46;
  e.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(2.1)', opacity: 1, offset: 0.28 }, { transform: `translate(calc(-50% + ${(tx - x) * 0.55 + bow}px),calc(-50% + ${(ty - y) * 0.5}px)) scale(1.6)`, offset: 0.66 }, { transform: `translate(calc(-50% + ${tx - x}px),calc(-50% + ${ty - y}px)) scale(.9)`, opacity: 1 }], { duration: ms(540), easing: 'ease-in', fill: 'both' });
  setTimeout(() => { then(); if (cv?.isConnected) { for (let i = 0; i < 9; i++) spark(tx, ty, Math.random() * 6.283, 60 + Math.random() * 90, to ? '#ff8a6a' : '#7cf0d8', 2, 0.35, 120); go(); } }, ms(530)); return true;
}
/** More than one card in one move: the number stands over the table on a burst of gold. */
export function haul(n) { if (!moves() || !ready()) return; const b = $('#bd').getBoundingClientRect(), r = cv.parentNode.getBoundingClientRect(); over('took', `<img src="${asset('table', 'hud-blow-gold')}" alt=""><b>${n}</b><span>at once</span>`, b.left - r.left + b.width / 2, b.top - r.top + b.height / 2, 1000); }
/** The board gives a little under a heavy blow. */
export function thud() { const b = $('#bd'); if (!b || !G.S.settings.motion) return; b.classList.remove('thud'); void b.offsetWidth; b.classList.add('thud'); }

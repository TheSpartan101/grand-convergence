// A card with a world behind it. Wherever a card is shown large it comes apart into what it was painted in: the country, the creature, and whatever stands in front of the creature.
// As the card tilts they slide over each other, so you can look round the creature a little way. It tilts after the mouse, under a finger, with the phone itself where that is allowed, and by itself when left alone.
import { isBred } from '../engine/breed.js';
import { land, plate } from './chimera.js';
import { have } from './pictures.js';
const W = 600, H = 720, HOLD = 6, cv = (w = W, h = H) => Object.assign(document.createElement('canvas'), { width: w, height: h }), clamp = (v, m = 1) => Math.max(-m, Math.min(m, v));
const drawn = src => (src ? new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; }) : null);
const fresh = f => { const c = cv(), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; f(g, c); return c; };
/** What a card was painted in, from the back to the front. */
async function split(id) {
  if (isBred(id)) return [await plate(id, 'behind'), await plate(id, 'creature')];
  const [whole, cut, fore] = await Promise.all(['cards', 'cuts', 'fore'].map(k => have(k, id).then(drawn))); if (!whole || !cut) return null;
  const veil = fore && fresh(g => { for (let k = 0; k < 8; k++) g.drawImage(fore, Math.cos(k * 0.7854) * 3, Math.sin(k * 0.7854) * 3, W, H); }); // a little wider than what it covers
  const creature = fresh(g => { g.drawImage(cut, 0, 0, W, H); g.globalCompositeOperation = 'source-in'; g.drawImage(whole, 0, 0, W, H); if (!veil) return; g.globalCompositeOperation = 'source-atop'; g.drawImage(fresh(q => { q.drawImage(cut, 0, 0, W, H); q.globalCompositeOperation = 'destination-in'; q.drawImage(veil, 0, 0); }), 0, 0); }); // where something stood before it, it is filled in from its cut-out
  const healed = await land(id, fore), behind = fresh(g => { g.drawImage(healed, 0, 0, W, H); g.drawImage(fresh(q => { q.drawImage(whole, 0, 0, W, H); q.globalCompositeOperation = 'destination-out'; for (const o of [cut, fore]) if (o) for (let k = 0; k < 8; k++) q.drawImage(o, Math.cos(k * 0.7854) * 10, Math.sin(k * 0.7854) * 10, W, H); }), 0, 0); }); // the painting itself wherever nothing stood, and healed where something did
  return [behind, fresh(g => { g.shadowColor = 'rgba(12,4,18,.62)'; g.shadowBlur = 26; g.shadowOffsetY = 10; g.drawImage(creature, 0, 0); }), fore && fresh(g => { g.drawImage(fore, 0, 0, W, H); g.globalCompositeOperation = 'source-in'; g.drawImage(whole, 0, 0, W, H); })].filter(Boolean);
}
const kept = new Map(), parts = id => { let p = kept.get(id); if (!p) { if (kept.size >= HOLD) kept.delete(kept.keys().next().value); kept.set(id, (p = split(id))); } return p; };
/** Give depth to a card, or to the painting of one, that is on the page. Nothing changes if its pictures are not all here. */
export async function deepen(el, id) {
  if (!el || el.dataset.deep) return; el.dataset.deep = id; const L = await parts(id).catch(() => null); if (!L) kept.delete(id); if (!L || !el.isConnected) return;
  const d = document.createElement('span'); d.className = 'deep'; d.setAttribute('aria-hidden', 'true'); d.append(...L.map((c, i) => { const o = cv(c.width, c.height); o.getContext('2d').drawImage(c, 0, 0); o.className = 'ly' + i; return o; })); d.insertAdjacentHTML('beforeend', '<i class="gleam"></i>');
  el.querySelector('img').after(d); el.classList.add('deepened'); const big = el.classList.contains('canvas'); el.parentElement.style.perspective = big ? '1500px' : '1000px'; follow(el, { most: big ? 7 : 13 });
}
/** Keeps --x and --y on it, for as long as it is on the page: where you are looking from, each from -1 to 1. With `most`, it turns by that many degrees as well. A whole page is `calm`: slower, and harder to move by mistake. */
export function follow(el, { most = 0, calm = false } = {}) {
  const host = el.closest('.ov') || document.body, born = performance.now(); let x = 0, y = 0, tx = 0, ty = 0, last = -1e9, was = born, grip = null, dragged = false, level = null;
  const aim = (a, b) => { tx = clamp(a); ty = clamp(b); last = performance.now(); };
  const move = e => { if (e.pointerType !== 'mouse') { if (!grip) return; const u = e.clientX - grip[0], v = e.clientY - grip[1]; if (Math.hypot(u, v) > (calm ? 24 : 8)) dragged = true; return aim(grip[2] + u / (el.clientWidth * 0.45), grip[3] + v / (el.clientWidth * 0.6)); } const r = el.getBoundingClientRect(); aim((e.clientX - r.x - r.width / 2) / (r.width * 0.9), (e.clientY - r.y - r.height / 2) / (r.height * 0.9)); };
  const drop = () => (grip = null); host.addEventListener('pointermove', move); host.addEventListener('pointerup', drop); host.addEventListener('pointercancel', drop);
  el.addEventListener('pointerdown', e => { dragged = false; if (e.pointerType !== 'mouse') grip = [e.clientX, e.clientY, x, y]; }); el.addEventListener('click', e => { if (dragged) { e.stopPropagation(); e.preventDefault(); dragged = false; } }, true); // having turned it about is not the same as having pressed it
  // However the phone was held when the card came up is level, and it forgets slowly, so that turning over in bed does not leave a card leaning for good.
  const lean = e => { if (e.gamma == null || e.beta == null || grip) return; const q = screen.orientation?.angle || 0, [a, b] = q === 90 ? [e.beta, -e.gamma] : q === 270 ? [-e.beta, e.gamma] : [e.gamma, e.beta]; level ??= [a, b]; level[0] += (a - level[0]) * 0.008; level[1] += (b - level[1]) * 0.008; const u = (a - level[0]) / 15, v = (b - level[1]) / 15; if (Math.hypot(u, v) > 0.1 || performance.now() - last < 1500) aim(u, v); };
  addEventListener('deviceorientation', lean);
  const step = t => {
    if (!el.isConnected) { removeEventListener('deviceorientation', lean); host.removeEventListener('pointermove', move); host.removeEventListener('pointerup', drop); host.removeEventListener('pointercancel', drop); return; }
    if (el.closest('.still')) { was = t; for (const v of ['--x', '--y']) el.style.setProperty(v, x = y = 0); if (most) el.style.rotate = ''; return requestAnimationFrame(step); } // Animation has been switched off
    if (el.closest('.under')) { was = t; return requestAnimationFrame(step); } // another page is on top of it
    const s = (t - born) / 1000, rest = grip ? 0 : Math.max(0, Math.min(1, (t - last - 1600) / 1400)), gx = tx + (Math.sin(s * (calm ? 0.19 : 0.85)) * (calm ? 0.9 : 0.66) - tx) * rest, gy = ty + (Math.sin(s * (calm ? 0.13 : 0.57) + 0.4) * 0.42 - ty) * rest, k = 1 - Math.exp(-Math.min(80, t - was) / ((rest > 0.5 ? 420 : 110) * (calm ? 3 : 1))); was = t; x += (gx - x) * k; y += (gy - y) * k;
    const m = Math.hypot(x, y); el.style.setProperty('--x', x.toFixed(3)); el.style.setProperty('--y', y.toFixed(3)); if (most) el.style.rotate = m < 0.004 ? '' : `${(-y / m).toFixed(4)} ${(x / m).toFixed(4)} 0 ${(Math.min(1.2, m) * most).toFixed(2)}deg`; requestAnimationFrame(step);
  }; requestAnimationFrame(step);
}

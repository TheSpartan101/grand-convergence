// How a match begins and how it ends: who faces whom, the needle that says who opens, the deal, and the winner's cards rising. Only with Animation on, and a tap ends the beginning at once.
import { $, $$, asset, esc, G } from './core.js';
import * as snd from './audio.js';

const moving = () => G.S.settings.motion && !matchMedia('(prefers-reduced-motion:reduce)').matches, ms = t => t / (G.S.settings.speed || 1);
const TURNS = 3, SPIN = 820, HELD = 560; // whole turns of the needle, how long they take, and how long the answer is left standing
let lead = 0, veil = null; // how long the opening holds back while the cards are still turning away, and the cards themselves until they have closed
/** From wherever you were to the table: card backs close over the whole screen, `swap` changes what is under them, and they turn away. */
export function curtain(swap) {
  if (!moving()) return swap(); if (veil) return; // already on the way to one
  const wide = innerWidth > innerHeight, n = wide ? [Math.ceil(innerWidth / (innerHeight / 3 * 0.84)), 3] : [3, Math.ceil(innerHeight / (innerWidth / 3 * 1.2))], o = (veil = document.createElement('div'));
  o.className = 'veil'; o.setAttribute('aria-hidden', 'true'); o.style.gridTemplate = `repeat(${n[1]},1fr)/repeat(${n[0]},1fr)`; o.innerHTML = `<img src="${asset('frames', 'back')}" alt="">`.repeat(n[0] * n[1]); document.body.append(o);
  const cards = [...o.children].map((e, i) => { const x = (i % n[0]) - (n[0] - 1) / 2, y = Math.floor(i / n[0]) - (n[1] - 1) / 2; return { e, x, y, far: Math.hypot(x, y) }; }), last = Math.max(...cards.map(c => c.far)), step = 200 / last, shut = () => o.remove();
  for (const { e, x, y, far } of cards) e.animate([{ transform: `translate(${x * 60}%,${y * 60}%) rotate(${(x + y) * 14 + 12}deg) scale(1.5)`, opacity: 0 }, { opacity: 1, offset: 0.4 }, { transform: 'none', opacity: 1 }], { duration: ms(230), delay: ms((last - far) * step), easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'both' });
  snd.play('riffle');
  setTimeout(() => {
    lead = 250; veil = null; try { swap(); } catch (err) { shut(); throw err; } finally { lead = 0; }
    for (const { e, far } of cards) e.animate([{ transform: 'none', opacity: 1 }, { transform: 'perspective(900px) rotateY(80deg) scale(.94)', opacity: 1, offset: 0.9 }, { transform: 'perspective(900px) rotateY(90deg) scale(.94)', opacity: 0 }], { duration: ms(250), delay: ms(60 + far * step), easing: 'ease-in', fill: 'both' });
    setTimeout(shut, ms(330 + 200));
  }, ms(230 + 200 + 20));
}
/** Cards come from the middle of the board into their trays, one to each player in turn. */
function dealt() {
  const b = $('#bd').getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2;
  return ['#hm', '#hz'].flatMap((q, s) => $$(q + ' .slot').map((e, i) => {
    const r = e.getBoundingClientRect(), from = `translate(${cx - r.left - r.width / 2}px,${cy - r.top - r.height / 2}px) rotate(${s ? -40 : 40}deg) scale(.5)`;
    return e.animate([{ transform: from, opacity: 0 }, { opacity: 1, offset: 0.25 }, { transform: 'translate(0,-5%) scale(1.07)', offset: 0.82 }, { transform: 'none', opacity: 1 }], { duration: ms(380), delay: ms(lead + 180 + (i * 2 + s) * 62), easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'backwards' });
  }));
}
/** `first` opens, 0 or 1. `sides` is [left, right], each { name, pic, cut }; `says` is the line shown once the needle has settled. Resolves when it is over, or as soon as the player touches anything. */
export async function opening(first, sides, says) {
  const table = $('.match'); if (!moving() || !table) return;
  const stop = new AbortController(), held = lead, o = document.createElement('div'), b = $('#bd');
  const face = (s, k) => `<figure class="${k} ${s.cut ? 'whole' : ''}">${s.pic ? `<img src="${s.pic}" alt="">` : ''}<figcaption>${esc(s.name)}</figcaption></figure>`;
  o.className = 'deal'; o.setAttribute('aria-hidden', 'true');
  o.innerHTML = `${face(sides[0], 'a')}<div class="dial"><img src="${asset('table', 'hud-disc')}" alt=""><img src="${asset('table', 'hud-vane')}" alt=""></div>${face(sides[1], 'z')}<p>${esc(says)}</p>`;
  o.style.setProperty('--felt', `url(${asset('table', 'hud-tray-p')})`); o.style.setProperty('--in', ms(260) + 'ms'); o.style.setProperty('--lead', ms(lead) + 'ms');
  o.style.left = b.offsetLeft + b.offsetWidth / 2 + 'px'; o.style.top = b.offsetTop + b.offsetHeight / 2 + 'px';
  const touched = new Promise(done => ['pointerdown', 'keydown'].forEach(t => document.addEventListener(t, () => done(true), { capture: true, signal: stop.signal })));
  const pass = t => Promise.race([touched, new Promise(r => setTimeout(r, ms(t)))]);
  table.append(o);
  const cards = dealt(), vane = $('.dial img:last-child', o).animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(${(first ? 1 : -1) * (TURNS * 360 + 90)}deg)` }], { duration: ms(SPIN), delay: ms(held + 140), easing: 'cubic-bezier(.15,.6,.25,1)', fill: 'both' });
  let cut = held && (await pass(held)); if (!cut) { snd.play('spin', ms(SPIN) / 1000); cut = await pass(140 + SPIN); }
  if (!cut) { o.classList.add('named', first ? 'to-z' : 'to-a'); snd.play('chosen', first); cut = await pass(HELD); }
  stop.abort(); if (!o.isConnected) return;
  if (cut) { cards.forEach(x => x.cancel()); vane.cancel(); o.remove(); return; }
  const gone = () => o.remove(); o.animate([{ opacity: 1 }, { opacity: 0, transform: 'translate(-50%,-50%) scale(1.08)' }], { duration: ms(170), fill: 'forwards' }).finished.then(gone, gone);
}
/** The last card is down. The winner's cards rise one after another, their stones with them, and the others go dark. */
export function closing(owners, won) {
  if (!moving()) return;
  const rise = (e, i, up) => e.animate([{ transform: 'none', filter: 'none' }, { transform: up, filter: 'brightness(1.45)', offset: 0.45 }, { transform: 'none', filter: 'brightness(1.06)' }], { duration: ms(420), delay: ms(i * 75), easing: 'ease-in-out' }); let n = 0;
  owners.forEach((w, i) => { const e = $(`[data-cell="${i}"] .card`); if (!e) return; if (w === won) rise(e, n++, 'translateY(-11%) scale(1.08)'); else e.animate([{ filter: 'none' }, { filter: 'brightness(.42) saturate(.45)' }], { duration: ms(420), fill: 'forwards' }); });
  $$('.gems i').filter(e => e.dataset.k === (won ? 'z' : 'a')).forEach((e, i) => rise(e, i, 'translateY(-60%) scale(1.5)'));
  $(won ? '#sz' : '#sa')?.animate([{ scale: 1 }, { scale: 1.9 }, { scale: 1.35 }], { duration: ms(760), delay: ms(160), easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'forwards' });
}

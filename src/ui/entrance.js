// A legendary does not just arrive. The first time each one is put down in a match, its subject steps out of the painting, whole, over the table.
import { $, asset, esc, G } from './core.js';
import { here } from './pictures.js';
import { CARD } from '../data/cards.js';
import * as snd from './audio.js';

const HALF = new Set(['orsolya', 'ysmere', 'ashkerah', 'dealer', 'ninth']); // painted to the waist, or to the waterline: these rise from behind the band's lower edge
const LAST = 1500, HOLD = 1000; // how long it is on screen, and how long play waits before the card lands
export const leave = () => $('.enter,.meet')?.remove();
/** Show it. `given` is the name its owner gave it, if any. Resolves to the time to wait, 0 when there is nothing to show. */
export async function entrance(id, who, given = '') {
  const c = CARD[id], art = c?.rarity === 'legendary' && G.S.settings.motion && here('stand', id) && asset('stand', id); if (!art) return 0;
  const [first, rest] = c.name.split(/, (.*)/), name = given || first, under = given ? c.name : rest || '', long = Math.max(...name.split(' ').map(w => w.length), name.length / 2), pace = G.S.settings.speed || 1, o = document.createElement('div');
  o.className = `enter by${who} as-${id}${HALF.has(id) ? ' half' : ''}`; o.setAttribute('aria-hidden', 'true'); o.style.cssText = `--dur:${LAST / pace}ms;--fit:${Math.min(0.27, 1.9 / long).toFixed(3)}`;
  o.innerHTML = `<div class="band"><img class="haze" src="${asset('cards', id)}" alt=""><i></i></div><div class="out"><img src="${art}" alt=""></div><p><b>${esc(name)}</b>${under ? `<span>${esc(under)}</span>` : ''}</p>`;
  await Promise.race([Promise.all([...o.querySelectorAll('img')].map(i => i.decode().catch(() => 0))), new Promise(r => setTimeout(r, 300))]); // never begin with an empty frame
  leave(); document.body.append(o); snd.play('legend'); setTimeout(() => o.remove(), LAST / pace + 60); return HOLD;
}

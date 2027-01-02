// The first time you walk into a Hold, its painting opens across the scene between two brass rails, with the crest you might win there, the name, and one line about it.
// It never takes the controls away: the first tap or key walks you on and clears it. It happens once for each of the nine.
import { G, esc, land } from '../core.js';
import { HOLDS } from '../../data/world.js';
import { crestPic } from './crest.js';
import * as snd from '../audio.js';
let timer = 0;
export function arrival(id, home) {
  const w = document.querySelector('.world'), H = HOLDS[id]; if (!w || !H) return; if (innerHeight < 521 && document.querySelector('.toast')) return void setTimeout(() => arrival(id, home), 400); w.querySelector('.arrival')?.remove(); clearTimeout(timer);
  const d = document.createElement('div'); d.className = id === 'unwritten' ? 'arrival blank' : 'arrival'; d.setAttribute('role', 'status');
  d.innerHTML = `<span class="vista" aria-hidden="true"><span style="background-image:url(${land(id)})"></span></span><span class="seal">${id === 'unwritten' ? '<i></i>' : crestPic(id, G.S.turned.includes(id))}</span><b>${esc(H.name)}</b><span class="rule" aria-hidden="true"></span><p>${esc(H.blurb)}</p>`; w.append(d);
  queueMicrotask(() => { const g = w.querySelector('.wgoal')?.getBoundingClientRect(); const a = d.getBoundingClientRect(); if (g && g.height && g.right > a.left && g.bottom + 8 > a.top) d.style.top = `${g.bottom + 8}px`; }); // below the hint, where that hangs at the top; its words are written just after this
  const off = () => { removeEventListener('pointerdown', off, true); removeEventListener('keydown', off, true); clearTimeout(timer); d.classList.add('off'); timer = setTimeout(() => d.remove(), G.S.settings.motion ? 700 : 0); };
  if (!home) snd.play('concord'); timer = setTimeout(off, 5200); addEventListener('pointerdown', off, true); addEventListener('keydown', off, true);
}

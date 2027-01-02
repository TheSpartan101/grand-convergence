// A card that has come to you: it rises out of the light in front of the country it comes from. Used wherever somebody, or something, gives you one.
import { G, asset, cardHTML, esc, sheet, land } from './core.js';
import { hatch, isBred, parents } from '../engine/breed.js';
import { PAL } from './chimera.js';
import * as snd from './audio.js';

/** Where the people of each card are from. */
export const HOMES = { lantern: 'lanternquay', choir: 'hollowmere', root: 'rootholm', kiln: 'cindermarch', storm: 'skarnspire', lost: 'gloamgate', none: 'cairn' };
/** What flies out: crumbs in two colours, and gold. */
const flecks = () => Array.from({ length: 26 }, (_, i) => { const a = -Math.PI / 2 + ((i * 0.618) % 1 - 0.5) * 4.4, r = 130 + (i * 37 % 100) * 1.5; return `<i style="--x:${Math.round(Math.cos(a) * r)}px;--y:${Math.round(Math.sin(a) * r * 0.9)}px;--r:${i * 97 % 540 - 270}deg;--w:${5 + i * 7 % 9}px;--c:${['#ffe08a', 'var(--one)', 'var(--two)'][i % 3]};--d:${i % 5 * 22}ms"></i>`; }).join('');
/** The card in its light, with room under it for what there is to say. `first` is whatever it comes out of. */
export function risen(id, { sky, first = '', after, cls = '', style = '' }) {
  const [one, two] = (isBred(id) ? parents(id) : [id, id]).map((p, i) => PAL[hatch(p).faction][isBred(id) ? 1 : 1 + i]);
  return `<div class="hatching ${cls} lit-${hatch(id).rarity}" style="--sky:url(${sky});--one:${one};--two:${two};${style}"><div class="stagebox"><div class="burst"></div>${first}<div class="babe">${cardHTML(id)}</div><div class="flash"></div><div class="flecks" aria-hidden="true">${flecks()}</div></div><div class="after">${after}</div></div>`;
}
/** Shows a card you have just been given, and waits until it has been taken. */
export function reveal(id, { shards = 0, note = '', from = '', button = 'Take it' } = {}) {
  const c = hatch(id);
  return new Promise(done => {
    const s = sheet(risen(id, { sky: land(HOMES[c.faction]), cls: 'reveal', after: `${from ? `<p class="whence">${esc(from)}</p>` : ''}<h1>${esc(c.name)}</h1><p><em>${esc(c.lore || '')}</em></p>${note ? `<p class="dim">${esc(note)}</p>` : ''}${shards ? `<p class="gold"><b>+${shards} shards</b></p>` : ''}<div class="row"><button class="btn hot" data-do="close">${esc(button)}</button><button class="btn alt" data-do="inspect:${id}">Look closer</button></div>` }), { label: `${c.name} is yours` });
    snd.play(c.rarity === 'legendary' ? 'legend' : 'concord'); const t = setInterval(() => { if (!s.isConnected) { clearInterval(t); done(); } }, 60); void G;
  });
}

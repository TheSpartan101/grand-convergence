// The family tree in the card inspector.
import { G, esc, cardHTML } from './core.js';
import { cameos, keeps } from './chimera.js';
import { hatch, parents, cross, isBred } from '../engine/breed.js';
export function family(id, own) {
  const x = cross(id), row = l => `<div class="kin">${l.map(c => `<div>${cardHTML(c, { el: 'button', attrs: `data-do="inspectAny:${c}"`, plain: true })}</div>`).join('')}</div>`, ps = parents(id), gs = ps.flatMap(p => (isBred(p) ? parents(p) : [])), set = (cameos[id] || keeps(id).map(k => k[1]).filter(Boolean)).map(c => esc(hatch(c).name));
  return `<h3 style="margin-top:12px">Family</h3><p>${id[1] === '1' ? 'Side by side' : 'One above the other'}, they met at ${x.near[0]} and ${x.near[1]}. ${x.ten ? (x.card.ability ? 'Exactly ten, so its ability woke.' : 'Exactly ten, but neither had an ability to wake.') : `${x.near[0] + x.near[1]}, not ten.`} ${esc(x.lead.name)} was stronger and gave its element.</p>${row(ps)}${gs.length ? `<p class="dim">And before them</p>${row(gs)}${set.length ? `<p>${set.join(' and ')} would have been lost in the joining, so ${set.length > 1 ? 'they are' : 'it is'} set in the gold.</p>` : ''}` : ''}${own ? `<p class="row"><button class="btn alt sm" data-do="pairWith:${id}">Breed this card</button><button class="btn alt sm" data-do="askFree:${id}">Let it go</button></p>` : ''}`;
}

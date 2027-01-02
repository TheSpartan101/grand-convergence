// The family tree in the card inspector: the card's parents, and theirs, joined by the same gold that mends the card.
import { G, esc, asset, cardHTML } from './core.js';
import { got } from '../game/got.js'; import { called } from '../game/life.js';
import { ABILITIES, ELEMENTS } from '../engine/constants.js'; import { glyph, ELEMENT, ABILITY } from './glyphs.js';
import { cameos, keeps, unseen } from './chimera.js';
import { hatch, parents, cross, isBred, generation, GENERATIONS } from '../engine/breed.js';
const OFF = [3, -5, 4, -3, 5, -4];
/** One vein of gold, broken like a crack, from x at the top to u at the bottom. */
const vein = (x, u, k) => `M${x} 0` + OFF.map((_, i) => `L${(x + (u - x) * (i + 1) / 7 + OFF[(i + k) % 6]).toFixed(1)} ${((i + 1) * 40 / 7 + (i % 2 ? 1.6 : -1.6)).toFixed(1)}`).join('') + `L${u} 40`;
/** The gold between one row and the next. The places are in hundredths of a quarter: four cards across are at 50, 150, 250 and 350. */
const veins = list => { const d = list.map(([x, u], k) => vein(x, u, k)).join(''); return `<svg class="veins" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" stroke="#4e260c" stroke-width="7"/><path d="${d}" stroke="#e0a02c" stroke-width="4"/><path d="${d}" stroke="#fff0b0" stroke-width="1.3"/></svg>`; };
/** What it has from each of them, side by side, with a picture of whoever it came from. */
export function gotHTML(id) {
  const g = got(id); if (!g) return ''; const c = hatch(id), name = p => esc(called(G.S, p)), pic = p => `<img src="${asset('cards', p)}" ${isBred(p) ? `data-bred="${p}"` : ''} alt="">`, row = (k, from, text) => `<li><b class="big">${k}</b><span class="of">${from.map(pic).join('')}</span><span>${text}</span></li>`;
  const more = ([p, d]) => (d ? `${Math.abs(d)} ${d > 0 ? 'more' : 'less'} than ${name(p)}` : `the same as ${name(p)}`);
  return `<ul class="gotten">${g.sides.map((s, k) => row(s.n, s.from, `<b>${['Up', 'Right', 'Down', 'Left'][k]}.</b> ${s.from.length === 1 ? `${name(s.from[0])}’s own` : s.was[0] === s.was[1] ? 'Both had the same' : `Halfway between ${s.was[0]} and ${s.was[1]}`}${s.less ? `, lowered by ${s.less} to fit one card` : ''}.`)).join('')}
    ${row(`<i>${glyph(ELEMENT, c.element)}</i>`, [g.element], `<b>${ELEMENTS[c.element].name}.</b> From ${name(g.element)}, the higher where they touched.`)}${g.ability ? row(`<i>${glyph(ABILITY, c.ability)}</i>`, [g.ability.from], `<b>${ABILITIES[c.ability].name}.</b> ${name(g.ability.from)}’s, woken by the ten.`) : g.asleep.length ? row('–', g.asleep, `<b>No ability.</b> ${g.asleep.map(p => `${name(p)}’s ${ABILITIES[hatch(p).ability].name}`).join(' and ')} did not wake.`) : ''}</ul>
    <p class="summed">${c.values.reduce((a, b) => a + b, 0)} in all: ${g.against.map(more).join(', ')}.</p>`;
}
export function family(id, own) {
  const x = cross(id), ps = parents(id), set = cameos[id] || unseen(keeps(id)).filter(Boolean), done = generation(id) >= GENERATIONS, old = ps.some(isBred);
  const kin = (c, at, wide) => `<figure style="grid-column:${at + 1}/span ${wide}">${cardHTML(c, { el: 'button', attrs: `data-do="inspectAny:${c}"`, plain: true })}<figcaption>${esc(hatch(c).name)}${set.includes(c) ? '<em>in the gold</em>' : c === x.lead.id ? '<em>gave its element</em>' : ''}</figcaption></figure>`;
  const tree = `<div class="lineage">${veins([[200, 100], [200, 300]])}${ps.map((p, i) => kin(p, i * 2, 2)).join('')}${old ? veins(ps.flatMap((p, i) => (isBred(p) ? [[100 + i * 200, 50 + i * 200], [100 + i * 200, 150 + i * 200]] : []))) + ps.flatMap((p, i) => (isBred(p) ? parents(p).map((q, j) => kin(q, i * 2 + j, 1)) : [])).join('') : ''}</div>`;
  return `<h3 style="margin-top:12px">Family</h3><p>${id[1] === '1' ? 'Side by side' : 'One above the other'}, they met at ${x.near[0]} and ${x.near[1]}. ${x.ten ? (x.card.ability ? 'Exactly ten, so its ability woke.' : 'Exactly ten, but neither had an ability to wake.') : `${x.near[0] + x.near[1]}, not ten.`} ${esc(x.lead.name)} was stronger and gave its element.</p>${tree}<h3>What it has from them</h3>${gotHTML(id)}${set.length ? `<p>${set.map(c => esc(hatch(c).name)).join(' and ')} would have been lost in the joining, so ${set.length > 1 ? 'they are' : 'it is'} set in the gold.</p>` : ''}${own ? `<p class="row"><button class="btn alt sm" data-do="pairWith:${id}" ${done ? 'disabled' : ''}>Breed this card</button><button class="btn alt sm" data-do="askFree:${id}">Let it go</button>${done ? `<span class="dim small">Its line ends here. A family runs for ${GENERATIONS} generations.</span>` : ''}</p>` : ''}`;
}

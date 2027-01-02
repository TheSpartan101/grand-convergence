// Two cards side by side, opened from a card's own page.
import { G, $, on, esc, asset, papered, cardHTML, sheet, gradeHTML } from './core.js';
import { hatch } from '../engine/breed.js';
import { ELEMENTS, ABILITIES, RARITIES } from '../engine/constants.js';
import { called } from '../game/life.js';
import { numbers } from '../game/rank.js';
import { sides, meets, sum, verdict } from '../game/beside.js';

const nums = id => (G.S.owned.includes(id) ? numbers(G.S, id) : hatch(id).values), SIDES = ['Up', 'Right', 'Down', 'Left'];
/** Your hand first, then the rest of your cards, strongest first. */
const others = id => { const S = G.S, h = S.hands[S.active].cards.filter(c => S.owned.includes(c)); return [...new Set([...h, ...S.owned.slice().sort((a, b) => sum(nums(b)) - sum(nums(a)))])].filter(c => c !== id); };
function show(id, other, top = 0) {
  const l = others(id); if (!l.length) return; if (!l.includes(other)) other = l[0];
  const a = nums(id), b = nums(other), better = sides(a, b), m = meets(a, b), name = c => esc(called(G.S, c)), A = hatch(id), B = hatch(other);
  const row = (t, x, y, w = 0) => `<tr><td class="${w > 0 ? 'hi' : ''}">${x}</td><th scope="row">${t}</th><td class="${w < 0 ? 'hi' : ''}">${y}</td></tr>`, gift = c => (c.ability ? `<b>${ABILITIES[c.ability].name}.</b> ${ABILITIES[c.ability].text}` : 'None');
  const o = sheet(`<h2 class="mid">Side by side</h2><div class="pairup"><figure>${cardHTML(id, { el: 'button', attrs: `data-do="inspect:${id}"` })}<figcaption>${name(id)}</figcaption></figure><figure>${cardHTML(other, { el: 'button', attrs: `data-do="inspect:${other}"` })}<figcaption>${name(other)}</figcaption></figure></div>
    <p class="mid verdict">${esc(verdict([id, a, called(G.S, id)], [other, b, called(G.S, other)]))}</p>
    <section class="tale onpaper" ${papered('sheet-card')}><table><thead class="sr"><tr><td>${name(id)}</td><th>What</th><td>${name(other)}</td></tr></thead><tbody>${SIDES.map((t, d) => row(t, a[d], b[d], better[d])).join('')}${row('In all', sum(a), sum(b), sum(a) - sum(b))}${row('Weight', RARITIES[A.rarity].weight, RARITIES[B.rarity].weight, RARITIES[B.rarity].weight - RARITIES[A.rarity].weight)}${row('Element', ELEMENTS[A.element].name, ELEMENTS[B.element].name)}${row('Ability', gift(A), gift(B))}</tbody></table></section>
    <h3>Laid edge to edge</h3><div class="edges">${SIDES.map((t, d) => { const sq = (c, n, w) => `<span class="${w > 0 ? 'wins' : w < 0 ? 'loses' : ''}"><img src="${asset('cards', c)}" ${hatch(c).bred ? `data-bred="${c}"` : ''} alt=""><u>${n}</u></span>`; return `<figure class="e${d}"><div>${sq(id, a[d], m[d])}${sq(other, b[(d + 2) % 4], -m[d])}</div><figcaption>${m[d] ? `${name(m[d] > 0 ? id : other)} takes it` : 'Neither'}</figcaption></figure>`; }).join('')}</div><p class="dim small mid">The one laid second does the taking. The ground and abilities can still change it.</p>
    <h3>Put another beside it</h3><div class="cards tiny rack">${l.slice(0, 60).map(c => cardHTML(c, { el: 'button', plain: true, cls: c === other ? 'on' : '', attrs: `data-do="beside:${id}:${c}" aria-pressed="${c === other}"` })).join('')}</div><div class="row mid"><button class="btn" data-do="inspect:${id}">Back to the card</button></div>`, { wide: true, over: true, label: 'Two cards side by side' });
  $('.sheet', o).scrollTop = top;
}
on({ beside(x) { const [id, c] = x.split(':'); show(id, c, c ? $('.ov:not(.under) .sheet')?.scrollTop : 0); } });

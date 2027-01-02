// Two pages of the codex. The rules are a book: one chapter to an opening, two leaves side by side (one above the other on a phone), with ribbons to
// find a chapter by. The medals lie in four drawers lined with velvet: an empty hollow for each that is still to be struck, and how far along it is.
import { G, $, on, esc, asset, cardHTML, gradeHTML, sealPic, medalHTML } from './core.js';
import { glyph, ELEMENT, ABILITY } from './glyphs.js';
import { CARD, CARDS } from '../data/cards.js';
import { ACHIEVEMENTS } from '../data/world.js';
import { ELEMENTS, RARITIES, ABILITIES, RULES, TERRAIN, WEIGHT_LIMIT } from '../engine/constants.js';
import { TOP } from '../game/rank.js';
import { DRAWERS, along, nearest } from '../game/medals.js';
import * as snd from './audio.js';

/** Worked examples. tests/codex.test.js checks that the sums are true. */
export const EXAMPLES = [['crab', 'swift', 'beats', 'The Marsh Fiddler has just been placed. Its side is the higher, so the Cliff Swift changes hands.'], ['heron', 'wickmoth', 'ten', 'With the Law of Ten, two sides that make exactly 10 always go to the card being placed, even when it is the lower.'], ['heron', 'wickmoth', 'fuse', 'With Fusion, the same ten between two cards of your own joins them together.']];
/** Two cards side by side, the first just placed, with the numbers that touch taken from the cards themselves. */
const eg = (me, other, how, text) => { const a = CARD[me].values[1], b = CARD[other].values[3]; return `<figure class="eg ${how}"><div>${cardHTML(me, { plain: true, owner: 0 })}<b>${how === 'beats' ? `${a} &gt; ${b}` : `${a} + ${b} = 10`}</b>${cardHTML(other, { plain: true, owner: how === 'fuse' ? 0 : 1 })}</div><figcaption>${text}</figcaption></figure>`; };
const halves = l => [l.slice(0, Math.ceil(l.length / 2)), l.slice(Math.ceil(l.length / 2))], list = (l, c = '') => `<ul class="rules ${c}">${l.map(x => `<li>${x}</li>`).join('')}</ul>`, head = (t, say) => `<h2>${t}</h2><p class="incipit">${say}</p>`, plate = k => `<img class="opener" src="${asset('table', k)}" alt="">`, margin = (id, say) => `<figure class="marginal"><figcaption>${say}</figcaption><img src="${asset('cuts', id)}" alt=""></figure>`; // somebody in the margin, as old books have
const grade = ([k, r]) => `<li>${cardHTML({ common: 'whelp', uncommon: 'heron', rare: 'colossus', legendary: 'orsolya' }[k], { plain: true, rank: 1 })}${gradeHTML(k)}<p class="small">Weighs ${r.weight}. ${CARDS.filter(c => c.rarity === k).length} in the Ninefold.</p></li>`;
const tile = (k, name, say) => `<figure><img src="${asset('table', 'tile-' + k)}" alt=""><figcaption><b>${name}</b>${say}</figcaption></figure>`;
/** Chapter → [its name, its left leaf, its right leaf] */
const CHAPTERS = {
  play: ['How to play', () => plate('room-classic') + head('How to play', 'Two players, five cards each, and nine cells between them.') + list(['<b>Take turns.</b> Place one card in an empty cell. When the board is full, count: cards you own on the board plus any left in your hand.', `${sealPic('base')}<span><b>Higher wins.</b> A placed card compares each side with the rival card touching it. If its number is higher, it captures that card.</span>`, '<b>Only the placed card attacks.</b> The cards already down defend.', `${sealPic('heart')}<span><b>A level score goes to the heart.</b> The owner of the centre cell wins a level match.</span>`]),
    () => `<div class="egs">${EXAMPLES.map(x => eg(...x)).join('')}</div>`],
  house: ['House rules', () => head('House rules', 'Every table keeps some of these and not others. You are told which before you sit down.') + list(halves(laws())[0]), () => list(halves(laws())[1]) + margin('scales', 'Fair is only what both of you agreed to.')],
  rarity: ['Rarity', () => head('Rarity', `The rarer the card, the more it weighs, and a hand can weigh ${WEIGHT_LIMIT} at most. Rarer cards also take longer to gain a rank.`) + `<ul class="grades">${Object.entries(RARITIES).slice(0, 2).map(grade).join('')}</ul>`, () => `<ul class="grades">${Object.entries(RARITIES).slice(2).map(grade).join('')}</ul>` + margin('ledgercat', 'I have counted them twice.')],
  ranks: ['Ranks', () => head('Ranks', 'A card learns by being played, and its frame shows how much.') + list(['<b>What it learns from.</b> One point for a match, two more for winning it, and one for each capture with its own edges. The rarer the card, the longer it takes.', '<b>There are five ranks, and you choose what each brings.</b> The second and fourth move a point from one edge to another. The third and fifth add one. No edge goes above 9. At the fifth, a card steps out over its own frame.', '<b>Your rivals practise too.</b> The stronger the rival, the more their cards have grown to meet yours.', '<b>Some tables use the printed numbers.</b> Matches by letter, two players on one screen, the draft and puzzles.']),
    () => `<ol class="fiverow">${Array.from({ length: TOP }, (_, i) => `<li>${cardHTML('heron', { plain: true, rank: i + 1 })}<b>Rank ${i + 1}</b></li>`).join('')}</ol>`],
  abilities: ['Abilities', () => head('Abilities', 'Some cards can do one thing more. The sign in the top right corner says which.') + list(halves(able())[0], 'signed'), () => list(halves(able())[1], 'signed') + margin('inkwell', 'I read all twelve. Then I drank them.')],
  ground: ['The ground', () => head('The ground', 'Where Resonance is kept, a card is stronger on its own element and weaker on the one opposed to it.') + `<div class="tiles">${Object.entries(ELEMENTS).map(([k, e]) => tile(k, `${glyph(ELEMENT, k)} ${e.name}`, `opposed by ${ELEMENTS[e.opposes].name}`)).join('')}</div>`, () => `<div class="tiles wide">${Object.entries(TERRAIN).map(([k, r]) => tile(k, r.name, r.text)).join('')}</div>` + margin('mosshog', 'I go where it’s soft.')],
};
const laws = () => Object.entries(RULES).map(([k, r]) => `${sealPic(k)}<span><b>${r.name}.</b> ${r.text}</span>`), able = () => Object.entries(ABILITIES).map(([k, a]) => `<i>${glyph(ABILITY, k)}</i><span><b>${a.name}.</b> ${a.text}</span>`);

const KEYS = Object.keys(CHAPTERS);
export function rulesHTML() {
  const at = CHAPTERS[G.leaf] ? G.leaf : 'play', i = KEYS.indexOf(at), [, left, right] = CHAPTERS[at], to = (k, way) => (k ? `<button class="pageturn ${way}" data-do="leaf:${k}">${way === 'on' ? '' : '<i>‹</i> '}${CHAPTERS[k][0]}${way === 'on' ? ' <i>›</i>' : ''}</button>` : '<span></span>');
  return `<section class="rulebook" aria-label="The rules"><nav class="ribbons" aria-label="Chapters">${KEYS.map(k => `<button data-do="leaf:${k}" class="${k === at ? 'on' : ''}" ${k === at ? 'aria-current="page"' : ''}>${CHAPTERS[k][0]}</button>`).join('')}</nav>
    <div class="spread c-${at} ${G.turned || ''}"><div class="bookleaf">${left()}</div><div class="bookleaf">${right()}</div></div><nav class="turns" aria-label="Turn the page">${to(KEYS[i - 1], 'back')}${to(KEYS[i + 1], 'on')}</nav></section>`;
}
/** So that a number in the millions still fits under a medal. */
const few = n => n.toLocaleString('en-GB'), share = (n, of) => (of > 1e7 ? `${few(n)} so far` : `${few(n)} of ${few(of)}`);
export function medalsHTML() {
  const S = G.S, got = k => S.ach.includes(k), way = along(S), near = nearest(S), gauge = k => `<span class="gauge"><i style="width:${Math.max(3, (100 * way[k][0]) / way[k][1])}%"></i></span><small>${share(...way[k])}</small>`;
  return `${near.length ? `<section class="nearly"><h2>Nearly yours</h2><div>${near.map(k => `<article>${medalHTML(ACHIEVEMENTS[k].of)}<div><h3>${esc(ACHIEVEMENTS[k].name)}</h3><p>${esc(ACHIEVEMENTS[k].text)}</p>${gauge(k)}</div></article>`).join('')}</div></section>` : ''}
    ${DRAWERS.map(([name, felt, l]) => `<section class="drawer" style="border-image-source:url(${asset('table', 'hud-tray-' + felt)})"><header><h2>${name}</h2><b>${l.filter(got).length} of ${l.length}</b></header><div class="medals" style="--row:${Math.ceil(l.length / Math.ceil(l.length / 6))}">${[...l.filter(got), ...l.filter(k => !got(k))].map(k => `<article class="${got(k) ? 'got' : ''}">${medalHTML(ACHIEVEMENTS[k].of)}<h3>${esc(ACHIEVEMENTS[k].name)}</h3><p>${esc(ACHIEVEMENTS[k].text)}</p>${got(k) ? '' : `${way[k] ? gauge(k) : ''}<span class="sr">Not yet earned</span>`}</article>`).join('')}</div></section>`).join('')}`;
}
on({ leaf(k) { if (!CHAPTERS[k]) return; const was = KEYS.indexOf(CHAPTERS[G.leaf] ? G.leaf : 'play'), now = KEYS.indexOf(k), foot = document.activeElement?.closest('.turns'); G.leaf = k; G.turned = now > was ? 'fwd' : now < was ? 'rev' : ''; snd.play('pick'); G.refresh(); G.turned = ''; const t = $('.rulebook'); if (foot) t.scrollIntoView({ block: 'start' }); $(`.ribbons [data-do="leaf:${k}"]`).focus({ preventScroll: true }); } });

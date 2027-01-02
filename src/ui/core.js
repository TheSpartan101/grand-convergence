// UI foundation: assets, card rendering, overlays, dialogue and the shared save handle.
import { hatch } from '../engine/breed.js';
import { numbers, settled, waiting } from '../game/rank.js';
import { nick, called, NAME_MAX, rosettes } from '../game/life.js';
import { PEOPLE, HOLDS, ACHIEVEMENTS } from '../data/world.js'; import { FOLK } from '../data/folk.js';
import { regionAt, CAVES } from '../world/index.js'; import { whereIs } from '../game/hints.js';
import { ELEMENTS, FACTIONS, RARITIES, ABILITIES } from '../engine/constants.js';
import { glyph, ELEMENT, ABILITY } from './glyphs.js';
import * as snd from './audio.js';
import { plateURL, isBred, setCuts } from './chimera.js'; import { deepen } from './depth.js';
import { picture, have, here, wearing } from './pictures.js'; import { look } from '../game/who.js';
import { faceHTML } from './faces.js';
import { CARDS } from '../data/cards.js';
import { fresh, makeStore } from '../game/save.js';
import { witness } from '../game/chronicle.js';

let local; try { local = window.localStorage; } catch { local = null; }
export const store = makeStore(local || { getItem() { throw 0; }, setItem() { throw 0; }, removeItem() {} });
/** A new game, which begins with animation off if that is what the device asks for. It can be switched on in Settings. */
export const anew = () => { const s = fresh(); if (matchMedia('(prefers-reduced-motion:reduce)').matches) s.settings.motion = false; return s; };
export const G = { S: store.load() || anew(), go: () => {}, started: false }; wearing(() => look(G.S));
export const save = () => { witness(G.S); const ok = store.write(G.S); if (store.elsewhere) return G.halt?.(); if (!ok && !G.warned) { G.warned = true; toast('This browser is not keeping saves. Use Settings to copy a save code.'); } };
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
export const wait = ms => new Promise(r => setTimeout(r, G.S.settings.motion ? ms / G.S.settings.speed : Math.min(ms, 90)));

/** The address of a picture, or of its stand-in if it is still on its way. */
export const asset = (kind, id) => (kind === 'cards' && isBred(id) ? plateURL(id) : picture(kind, id));
/** What a part of a page is written on or laid out on: a painted sheet, or a tray of felt. How it is cut into nine is up to the style sheet. */
export const papered = pic => `style="border-image-source:url(${asset('table', pic)})"`;
setCuts(id => have('cuts', id), id => have('cards', id), { of: id => { const k = hatch(id)?.born; return k && G.S.concords.includes(k) ? k : null; }, at: k => have('places', 'kin-' + k) });
// A long list unpacks a card's picture only when the card is near the screen: those in view before the page is first drawn, so nothing blinks, and the rest as they come.
let near, asked; const NEAR = 900, fetchPic = i => { const id = i.dataset.later; delete i.dataset.later; i.src = asset('cards', id); };
function spread() {
  asked = false; near?.forEach(o => o.disconnect()); near = []; for (const root of $$('.screen,.sheet')) { const l = $$('img[data-later]', root); if (!l.length) continue;
  const rest = l.map(i => [i, i.parentElement.getBoundingClientRect()]).filter(([, r]) => r.top > root.clientHeight + NEAR || r.bottom < -NEAR).map(([i]) => i); for (const i of l) if (!rest.includes(i)) fetchPic(i);
  const eye = new IntersectionObserver((es, o) => { for (const e of es) if (e.isIntersecting) { const i = e.target.querySelector('img[data-later]'); if (i) fetchPic(i); o.unobserve(e.target); } }, { root, rootMargin: NEAR + 'px 0px' }); for (const i of rest) eye.observe(i.parentElement); near.push(eye); }
}
/** Say that the page being written has pictures marked data-later on it. */
export const inTime = () => { if (!asked) { asked = true; queueMicrotask(spread); } };
/** The one card renderer. `vals` are live numbers; without them the printed ones are shown. `later` is for long lists: the picture waits until the card is near the screen. */
export function cardHTML(id, { owner = null, vals, base, spent, silent, el = 'div', attrs = '', lock, cls = '', plain, veil, later, rank } = {}) {
  if (later) inTime();
  const c = hatch(id), yours = owner === null && !plain && !veil && !lock && G.S.owned.includes(id), v = vals || (yours ? numbers(G.S, id) : c.values), b = base || v, r = rank ?? (yours ? settled(G.S, id) : 1), w = RARITIES[c.rarity].weight, fin = plain ? 'plain' : G.S.finish[id] || 'plain';
  const ros = c.bred && owner === null && !veil && !lock && rosettes(G.S, id), own = owner === null && !veil && nick(G.S, id), label = lock ? 'Undiscovered card' : `${own ? own + ', ' : ''}${c.name}. North ${v[0]}, east ${v[1]}, south ${v[2]}, west ${v[3]}. ${ELEMENTS[c.element].name}, ${FACTIONS[c.faction].name}${c.ability ? ', ' + ABILITIES[c.ability].name : ''}${ros ? ', best in show' : ''}`;
  const num = (k, i) => `<b class="${k} ${v[i] > b[i] ? 'up' : v[i] < b[i] ? 'dn' : ''} ${v[i] > 9 ? 'ten' : ''}">${v[i]}</b>`, frame = f => `<img class="fr" src="${asset('frames', f)}" alt="" draggable="false">`;
  return `<${el} class="card r-${c.rarity} ${c.bred ? 'bred' : ''} ${c.bred && c.ability ? 'woken' : ''} ${r > 4 ? 'master' : ''} ${owner === null ? '' : 'o' + owner} fin-${owner === null || owner === 0 ? fin : 'plain'} ${lock ? 'lock' : ''} ${cls}" ${el === 'div' ? 'role="img"' : ''} aria-label="${esc(label)}" ${attrs}><img ${later ? `data-later="${id}"` : `src="${veil ? plateURL('?' + id) : asset('cards', id)}"`} ${c.bred ? `data-bred="${veil ? '?' : ''}${id}"` : ''} alt="" draggable="false">${c.bred ? c.homes.map((f, i) => `<span class="half h${id[1]}${i}">${frame(f)}</span>`).join('') : frame(c.faction)}${owner === null ? (lock || w < 2 ? '' : `<i class="rim"></i>${w > 2 ? '<i class="foil"></i>' : ''}`) : '<i class="own"></i>'}${r > 4 && !c.bred && here('cuts', id) ? `<img class="leap" src="${asset('cuts', id)}" alt="" draggable="false">` : ''}${(fin === 'wet' && (owner === null || owner === 0) || /fin-wet/.test(cls)) && !lock && here('table', 'sheet-drops') ? `<img class="drops" src="${asset('table', 'sheet-drops')}" alt="" draggable="false">` : ''}${lock ? '' : num('n', 0) + num('e', 1) + num('s', 2) + num('w', 3) + (r > 1 ? `<span class="studs">${'<i></i>'.repeat(r - 1)}</span>` : '') + (yours && waiting(G.S, id) ? '<span class="upward"></span>' : '') + `<span class="el ${c.element}">${glyph(ELEMENT, c.element)}</span>${c.ability ? `<span class="ab ${silent ? 'off' : ''} ${spent ? 'spent' : ''}">${glyph(ABILITY, c.ability)}</span>` : ''}${ros ? `<span class="ros" style="background-image:url(${asset('table', 'rosette')})"></span>` : ''}<span class="pip">${'<i></i>'.repeat(w)}</span>`}</${el}>`;
}
/** A rarity in words, with its stones. */
export const gradeHTML = r => `<span class="grade r-${r}">${'<i></i>'.repeat(RARITIES[r].weight)}${RARITIES[r].name}</span>`;
export const backHTML = () => `<div class="card back" role="img" aria-label="Hidden card"><img src="${asset('frames', 'back')}" alt="" draggable="false"></div>`;

/** Delegated actions: any element with data-do="name:arg" calls the handler registered for it. */
const acts = {};
export const on = map => Object.assign(acts, map);
document.addEventListener('click', e => {
  snd.unlock(); const t = e.target.closest('[data-do]'); if (!t || t.disabled) return;
  const [n, ...a] = t.dataset.do.split(':'); if (!acts[n]) return console.error('No handler for', n);
  if (!t.dataset.quiet) snd.play('tap'); acts[n](a.join(':'), t, e);
});
document.addEventListener('keydown', e => { snd.unlock(); if (e.key === 'Escape' && $('.ov') && !$('.ov').dataset.hold) stepBack(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) return snd.sleep(); snd.unlock(); lookUp(); });
/** Two tabs, one save: when the other one keeps something, this one stops. */
const lookUp = () => { if (store.behind()) G.halt?.(); }; addEventListener('storage', lookUp); addEventListener('pageshow', lookUp);

/** A press that began on the ground must not finish on whatever opened under it: on a touch screen it would skip the first line of a
 *  conversation, or press a button in a shop that had only just appeared. Clicks made by keyboard or by code carry no press and are let through. */
let pressedIn = null; document.addEventListener('pointerdown', e => { pressedIn = e.target.closest?.('.ov,.scene') || null; }, true);
document.addEventListener('click', e => { const on = e.detail && e.target.closest?.('.ov,.scene'); if (on && on !== pressedIn) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
let prior = null;
/** Pages waiting underneath, the nearest last. A card opened from another page lies on top of it, so closing the card leads back there. */
const under = []; const clear = () => { $$('.ov').forEach(x => x.remove()); under.length = 0; };
/** True when a page below is waiting for an answer, such as the one after a match. Nothing above it may lead anywhere but back. */
const owed = () => under.some(u => u.o.dataset.hold);
const BACK = { world: 'Back to the world', cards: 'Back to your cards', hands: 'Back to your hands', nest: 'Back to the nest', journal: 'Back to your journal', codex: 'Back to the codex' };
/** The way out of a page: back to what was there before and, unless something is waiting, straight to the world. It stays at the foot however long the page is. */
const wayOut = () => `<nav class="wayout" aria-label="Leave this page"><button class="btn" data-do="close"><b aria-hidden="true">‹</b>${under.length ? 'Back' : $('.match') ? 'Back to the table' : BACK[G.at] || 'Back'}</button>${(G.at === 'world' && !under.length) || G.at === 'title' || $('.match') || owed() ? '' : `<button class="btn alt" data-do="go:world"><img src="${asset('table', 'hud-world')}" alt="">World</button>`}</nav>`;
/** `hold` has no way out but its own buttons, `over` lies on top of whatever is open, and `bare` brings its own way back. */
export function sheet(html, { wide, hold, over, bare, label = 'Dialog' } = {}) {
  const was = $('.ov'); if (!was) prior = document.activeElement; else if (!over) clear(); else if (was.dataset.over) was.remove(); else { under.push({ o: was, at: document.activeElement }); was.inert = true; was.classList.add('under'); }
  const o = document.createElement('div'); o.className = 'ov'; if (hold) o.dataset.hold = 1; if (over) o.dataset.over = 1;
  o.innerHTML = `<div class="sheet ${wide ? 'wide' : ''}" role="dialog" aria-modal="true" aria-label="${esc(label)}" tabindex="-1">${hold ? '' : '<div class="xs"><button class="x" data-do="close" aria-label="Close">×</button></div>'}${html}${hold || bare || html.includes('data-do="close"') ? '' : wayOut()}</div>`;
  const since = performance.now(); o.addEventListener('pointerdown', e => { if (e.target === o && !hold && performance.now() - since > 400) stepBack(); }); // a tap already on its way when the window opened was meant for something else
  const first = $('.ov'); first ? first.before(o) : document.body.append(o); $('.sheet', o).focus({ preventScroll: true }); return o;
}
/** Everything that is open shuts. */
export function closeSheet() { if (!$('.ov')) return; clear(); (prior?.isConnected ? prior : $('#wc'))?.focus({ preventScroll: true }); G.onClose?.(); }
/** Only the page on top shuts, and the one below is there again exactly as it was. */
export function stepBack() { const u = under.pop(); if (!u) return closeSheet(); $('.ov').remove(); u.o.inert = false; u.o.classList.remove('under'); (u.at?.isConnected ? u.at : $('.sheet', u.o)).focus({ preventScroll: true }); }
on({ close: () => stepBack(), inspect: id => inspect(id), plate: id => plate(id) });
/** A message on a scroll. On a phone held sideways there is room for it or for the name of a place, so it waits for that to go. */
export function toast(t) { if (innerHeight < 521 && $('.arrival')) return void setTimeout(() => toast(t), 400); $$('.toast').forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'toast'; d.style.borderImageSource = `url(${asset('table', 'hud-scroll')})`; d.setAttribute('role', 'status'); d.textContent = t; document.body.append(d); setTimeout(() => d.remove(), 3600); }

/** One step back, as the phone's own back button means it: a page shuts, a table asks before you leave it, and anywhere else leads to the world. */
function retreat() {
  const talk = $('.scene'), o = $('.ov'); if (talk) talk.click(); else if (o) o.dataset.hold ? $('[data-do="resultDone"]:not(:disabled)', o)?.click() : stepBack();
  else if ($('.match')) $('.match [data-do="leave"],.match [data-do="leaveLesson"]')?.click(); else if (G.at && !['world', 'title'].includes(G.at)) G.go(G.S.scenes.includes('opening') ? 'world' : 'title'); else return false; return true;
}
/** That button belongs to the browser, and would close the game. One spare step is kept in the browser's history for it to use up instead. */
let spare = !!history.state?.spare; const keepSpare = () => { if (spare) return; try { history.pushState({ spare: 1 }, ''); spare = true; } catch { /* some frames do not allow it, and the button does what it always did */ } };
document.addEventListener('click', keepSpare, true); addEventListener('popstate', () => { spare = false; if (retreat()) keepSpare(); else toast('Press back once more to leave. Your game is saved.'); });

/** Dialogue. lines: [personId|null, text, plate?][]. Resolves when the last line is dismissed; `last` is what its button says. */
export function scene(lines, last = 'Close') {
  return new Promise(done => {
    let i = -1, timer = 0; const el = document.createElement('button'); el.className = 'scene'; el.innerHTML = '<span class="hear" aria-live="polite"></span>'; document.body.append(el); if (G.horn) { el.insertAdjacentHTML('afterend', G.horn('over')); el.nextSibling.addEventListener('click', () => el.focus()); } let past = null; if (lines.length > 3) { past = Object.assign(document.createElement('button'), { className: 'btn alt sm passby', textContent: 'Skip' }); document.body.append(past); past.onclick = e => { e.stopPropagation(); clearInterval(timer); timer = 0; i = lines.length; next(); }; } // read aloud a line at a time, not a letter at a time
    /** The whole line takes up its room from the start, so the page does not grow while it is being said. */
    const write = k => { $('p', el).innerHTML = `${esc(lines[i][1].slice(0, k))}<span>${esc(lines[i][1].slice(k))}</span>`; };
    const hush = () => $('.face', el)?.classList.remove('talks');
    const next = () => {
      if (timer) { clearInterval(timer); timer = 0; hush(); write(lines[i][1].length); return; }
      if (++i >= lines.length) { document.removeEventListener('keydown', key, true); past?.remove(); if (el.nextSibling?.matches?.('.horn.over')) el.nextSibling.remove(); el.remove(); return done(); }
      const [who, text, pic] = lines[i], P = PEOPLE[who] || FOLK[who]; if (pic) { el.classList.add('plated'); const old = $('.folio:not(.gone)', el); old?.classList.add('gone'); const wide = Array.isArray(pic), src = wide ? asset(...pic) : asset('table', 'plate-' + pic), n = document.createElement('span'); n.className = wide ? 'folio broad' : 'folio'; n.innerHTML = `<img class="far" src="${src}" alt=""><span><img src="${src}" alt=""></span>`; el.append(n); setTimeout(() => old?.remove(), 900); }
      $('.box', el)?.remove(); el.insertAdjacentHTML('beforeend', `<span class="box ${P ? '' : 'aside'}" style="border-image-source:url(${asset('table', 'hud-page')})">${P ? faceHTML(faceOf(who)) : ''}<span>${P ? `<span class="sp ${from(who) === 'unwritten' ? 'pale' : ''}" style="border-image-source:url(${silk(from(who))})">${esc(P.name)}</span>` : ''}<p aria-hidden="true"></p><span class="nx" ${lines.length > 3 ? `data-at="${i + 1} of ${lines.length}"` : ''}>${i < lines.length - 1 ? 'Continue' : last}</span></span></span>`); el.focus(); $('.hear', el).textContent = (P ? P.name + ': ' : '') + text;
      if (!G.S.settings.motion) return write(text.length); write(0);
      let k = 0; if (who !== 'tacet' && /\p{L}/u.test(text)) $('.face', el)?.classList.add('talks'); timer = setInterval(() => { k += 2; write(k); if (P && k % 6 === 0) snd.play('talk', who); if (k >= text.length) { clearInterval(timer); timer = 0; hush(); } }, 22 / G.S.settings.speed);
    };
    const key = e => { if (e.target === past) return; if (!el.isConnected) return document.removeEventListener('keydown', key, true); if (['Enter', ' ', 'Escape', 'z', 'e'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); next(); } };
    document.addEventListener('keydown', key, true); el.addEventListener('click', e => { e.stopPropagation(); snd.unlock(); next(); }); next();
  });
}
/** The painting of a Hold, or of the whole world when it is somewhere else. */
export const land = id => (HOLDS[id] ? asset('places', id) : asset('table', 'wide-title'));
/** Every page is a room, and the place you last stood is outside its window. */
export const behind = room => { const w = G.S.world, id = w.map === 'over' ? regionAt(w.x, w.y) : CAVES[w.map]?.region; return `class="screen roomy r-${room}" style="--sky:url(${land(id)});--room:url(${asset('places', 'in-' + room)})"`; };
/** The silk of a Hold, and the Hold somebody is from. */
export const silk = hold => asset('table', 'hud-silk-' + hold), from = id => PEOPLE[id]?.hold || whereIs(id)?.hold || 'lanternquay';
export const faceOf = id => PEOPLE[id]?.face || (FOLK[id] ? id : id.replace(/\d$/, ''));
/** The caption under a card: the name you gave it, with its kind below. */
export const caption = id => { const n = nick(G.S, id), k = esc(hatch(id).name); return n ? `<span class="nick">${esc(n)}</span><small>${k}</small>` : k; };
/** A small form to name a card, used wherever the moment comes up. */
export const nameField = (id, where = '') => `<span class="naming" data-where="${where}"><input type="text" maxlength="${NAME_MAX}" value="${esc(nick(G.S, id))}" placeholder="${esc(hatch(id).name)}" aria-label="Name for ${esc(hatch(id).name)}" autocomplete="off" spellcheck="false"><button class="btn sm" data-do="nameSet:${id}">${nick(G.S, id) ? 'Rename' : 'Name it'}</button></span>`;
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.closest?.('.naming') && e.target.matches('input')) { e.preventDefault(); e.target.parentNode.querySelector('button').click(); } });
/** Shown large, a card is seen in depth, unless Animation is off. */
export const deep = (el, id, wait = 0) => { if (G.S.settings.motion) setTimeout(deepen, wait, el, id); };
/** A button to the card before or after this one, in the order of the book, among those you have seen. */
const turn = (go, id, d, t) => {
  const seen = new Set([...G.S.known, ...(G.seeAll || []), id]), all = [...new Set([...CARDS.map(c => c.id), ...G.S.known.filter(isBred), id])].filter(x => seen.has(x));
  return all.length > 1 ? `<button class="btn alt turnp" data-do="${go}:${all[(all.indexOf(id) + d + all.length) % all.length]}" data-turn="${d}" aria-label="${t}">${d < 0 ? '‹' : '›'}</button>` : '';
};
let extra = () => ''; export const setInspectExtra = f => (extra = f);
export function inspect(id) {
  const c = hatch(id), own = G.S.known.includes(id), alone = $('.match') || owed() || $('.ov')?.dataset.hold; // with something unfinished underneath, this card is all there is to look at
  const room = card => `<div class="cardroom" style="--land:url(${land(Object.keys(HOLDS).find(h => c.faction !== 'none' && HOLDS[h].faction === c.faction))})">${card}</div>`, said = html => `<header class="cardlabel onpaper" ${papered('sheet-card')}>${html}</header>`; // it stands in front of the place it is from
  if (!own && !G.seeAll?.includes(id)) return sheet(`<div class="insp">${room(cardHTML(id, { lock: true }))}<div>${said(`<h2>Undiscovered</h2><p class="dim">${gradeHTML(c.rarity)}It is not in your book yet.</p>`)}${extra(id, true)}</div></div>`, { wide: true, over: true, label: 'Undiscovered card' });
  sheet(`<div class="insp">${room(`${cardHTML(id, { attrs: `data-do="plate:${id}"` })}<div class="turnrow">${alone ? '' : turn('inspect', id, -1, 'The card before')}<p class="seeall"><button class="btn alt sm" data-do="plate:${id}">See the painting</button>${G.S.owned.some(c => c !== id) ? `<button class="btn alt sm" data-do="beside:${id}">Beside another</button>` : ''}</p>${alone ? '' : turn('inspect', id, 1, 'The next card')}</div>`)}<div>${said(`<h2>${esc(called(G.S, id))}</h2><p class="dim">${nick(G.S, id) ? `<b>${esc(c.name)}.</b> ` : ''}${gradeHTML(c.rarity)}Weight ${RARITIES[c.rarity].weight}. ${ELEMENTS[c.element].name} ${c.kind.toLowerCase()} ${c.faction === 'none' ? 'of no Hold' : 'of the ' + FACTIONS[c.faction].name + (c.faction2 ? ' and the ' + FACTIONS[c.faction2].name : '')}. ${esc(c.role)}.</p><p><em>${esc(c.lore)}</em></p>${c.ability ? `<p class="power"><i>${glyph(ABILITY, c.ability)}</i><span><b>${ABILITIES[c.ability].name}.</b> ${ABILITIES[c.ability].text}</span></p>` : ''}`)}${extra(id)}</div></div>`, { wide: true, over: true, label: called(G.S, id) }); deep($('.ov:not(.under) .insp .card'), id);
  if (owed() || $('.match')) for (const k of ['homeFor', 'pairWith', 'askFree', 'evoOpen']) $$(`.insp [data-do^="${k}:"]`).forEach(b => (b.closest('.row') || b).remove()); // these lead away, and something here is not finished
}
/** The painting by itself, as large as the screen allows, and on to the next one you know. */
export function plate(id) {
  const c = hatch(id);
  const o = sheet(`<img class="haze" src="${asset('cards', id)}" ${c.bred ? `data-bred="${id}"` : ''} alt="" aria-hidden="true"><figure><div class="canvas"><img src="${asset('cards', id)}" ${c.bred ? `data-bred="${id}"` : ''} alt="The painting of ${esc(c.name)}" draggable="false"></div><figcaption><h2>${esc(called(G.S, id))}</h2><p>${esc(c.lore)}</p><div class="row">${turn('plate', id, -1, 'The painting before')}<button class="btn" data-do="inspect:${id}">Back to the card</button>${turn('plate', id, 1, 'The next painting')}</div></figcaption></figure>`, { wide: true, over: true, bare: true, label: `The painting of ${c.name}` });
  o.classList.add('plate'); deep($('.canvas', o), id);
}
document.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key], b = d && !e.target.closest?.('input,textarea,select') && $(`.ov:not(.under) [data-turn="${d}"]`); if (b) { e.preventDefault(); e.stopPropagation(); b.click(); } }, true);
/** Medals just won, hung in a row. */
export const medalsWon = l => (l.length ? `<div class="medals won">${l.map(a => `<article class="got">${medalHTML(ACHIEVEMENTS[a].of)}<h3>${esc(ACHIEVEMENTS[a].name)}</h3><p>${esc(ACHIEVEMENTS[a].text)}</p></article>`).join('')}</div>` : '');
/** A keepsake, drawn. */
export const keepPic = (k, cls = '') => `<img class="kp ${cls}" src="${asset('table', 'keep-' + k)}" alt="">`;
/** An achievement's medal: a figure from the cards, standing in a gold rim. */
export const medalHTML = of => `<span class="medal" aria-hidden="true"><span><img src="${asset('cuts', of)}" alt=""></span><img src="${asset('table', 'medal')}" alt=""></span>`;
/** The rules of a match. Given the ones already `learnt`, those fold down to their names and only the new ones are spelt out. */
/** A law's painted seal, or for a kind of ground, the ground itself. */
export const sealPic = (k, kind = 'seal') => `<img class="law" src="${asset('table', kind + '-' + k)}" alt="">`;
export const rulesHTML = (rules, board, RULES, TERRAIN, learnt = null, aside = () => '') => {
  const L = [rules.eclipse ? ['eclipse', 'Eclipse', 'Lower numbers win here.'] : ['base', 'Higher wins', 'A placed card captures each rival card it touches where its number is higher.'], ['base', 'A level score goes to the heart', 'If you finish equal, whoever owns the centre cell wins.', 'The heart decides', sealPic('heart')]];
  for (const k in RULES) if (rules[k] && k !== 'eclipse') L.push([k, RULES[k].name, RULES[k].text]);
  for (const t of new Set(board?.cells || [])) if (TERRAIN[t]) L.push([t, TERRAIN[t].name, TERRAIN[t].text, '', sealPic(t, 'tile')]);
  if (board?.walls?.length) L.push(['bramble', 'Bramble', 'Cards do not fight across a hedge.']);
  const full = l => (l.length ? `<ul class="rules">${l.map(([k, n, t, , pic], i) => `<li>${pic || sealPic(k)}<span><b>${n}.</b> ${t}${l[i + 1]?.[0] === k ? '' : aside(k)}</span></li>`).join('')}</ul>` : ''); if (!learnt) return full(L);
  const old = L.filter(r => learnt.includes(r[0])), now = L.filter(r => !learnt.includes(r[0]));
  return `${now.length && old.length ? '<h3 class="fresh">New to you</h3>' : ''}${full(now)}${old.length ? `<h3>${now.length ? 'And the rules you know' : 'Rules at this table'}</h3><div class="known">${old.map(([k, n, t, short, pic]) => `<details><summary>${pic || sealPic(k)}${short || n}</summary><p>${t}</p></details>`).join('')}</div>` : ''}`;
};

// The Music page of the codex: the nine notes of the tune, each under the Hold that keeps it, and the music of everywhere you have been.
import { G, on, esc, asset, toast, save } from './core.js';
import { HOLDS, HOLD_ORDER } from '../data/world.js';
import { PLACES, MANNERS, TUNE, MISSING, awake } from '../sound/score.js';
import { loud } from '../game/hush.js'; import { sound } from './horn.js';
import { crestPic } from './world/crest.js';
import * as snd from './audio.js';

const OTHERS = [['title', 'The Grand Convergence', 'The first page', 'table', 'wide-title'], ['match', 'At the table', 'Fills as the board does', 'table', 'room-classic'], ['duel', 'Across from a Keeper', 'Keepers, Guardians and the Cup', 'table', 'room-advanced'], ['cup', 'The Halls', 'The Cup, the stair and the nest', 'places', 'in-halls']];
const keeper = n => HOLD_ORDER.find(h => HOLDS[h].number === n), known = () => awake(G.S, HOLDS);
/** Every piece you may choose from: the places you have been, and the four that belong to none. */
export const pieces = S => [...HOLD_ORDER.filter(h => (S.visited.includes(h) || S.settings.tune === h) && PLACES[h]).map(h => [h, HOLDS[h].name, HOLDS[h].blurb, 'places', h]), ...OTHERS];
const radios = (name, title, L, now) => `<div class="set tall"><span id="l-${name}">${title}</span><div class="choose" role="radiogroup" aria-labelledby="l-${name}">${L.map(([v, n]) => `<label><input type="radio" name="${name}" data-do="${name}:${v}" data-quiet="1" ${v === now ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div></div>`;
export const mannerHTML = () => `${radios('manner', 'How it is played', Object.entries(MANNERS).map(([k, m]) => [k, m.name]), G.S.settings.manner)}<p class="dim small" id="how" role="status">${MANNERS[G.S.settings.manner].text}.</p>`;
const playing = () => G.S.settings.tune || snd.state().mood, off = () => loud(G.S.settings)[1] || toast('The music is off. The horn at the top turns it on.'), mark = () => document.querySelectorAll('.discs button').forEach(b => { const now = b.dataset.do === 'hear:' + playing(); b.classList.toggle('on', now); b.setAttribute('aria-pressed', now); });
export function tuneHTML() {
  const S = G.S, k = known(), on = playing(), L = pieces(S), places = L.length > OTHERS.length, all = k.length === 9;
  return `<h2>One tune</h2><p class="dim">${all ? 'All nine notes, in the order they were written.' : 'Every Hold has been keeping one note of the same tune. It plays softly until the Hold turns, and then it sings out. The highest note is in the middle, and nobody will say where it went.'}</p>
    <div class="stave" role="img" aria-label="${k.length} of nine notes awake${k.length ? ': ' + k.map(n => esc(HOLDS[keeper(n)].name)).join(', ') : ''}">${TUNE.map((d, i) => { const n = i + 1, h = keeper(n), got = k.includes(n); return `<span class="${got ? 'sung' : ''}" data-n="${n}" style="--up:${d / 9}"><i>${n === MISSING ? `<b>${got ? '5' : '?'}</b>` : crestPic(h, got)}</i><small>${n === MISSING && !got ? 'Missing' : esc(HOLDS[h].name.replace('The ', '').split(' ')[0])}</small></span>`; }).join('')}</div>
    <p class="row mid"><button class="btn" data-do="hum" data-quiet="1">Play the tune as you know it</button></p>
    <h2>Choose your music</h2><p class="dim">Press one to hear it.${places ? '' : ' Walk into a Hold and its music is kept here too.'}</p><div class="airs">${radios('stay', 'When you leave this page', [['0', 'Each place plays its own'], ['1', 'Keep the one I chose']], S.settings.tune ? '1' : '0')}<div>${mannerHTML()}</div></div>
    <div class="discs">${L.map(([m, n, t, ...art]) => `<button data-do="hear:${m}" aria-pressed="${on === m}" class="${on === m ? 'on' : ''}"><img src="${asset(...art)}" alt=""><span><b>${esc(n)}</b><small>${esc(t)}</small></span></button>`).join('')}</div>`;
}
on({
  hum() { if (snd.state().on !== 'running' || !loud(G.S.settings)[0]) return toast(G.S.settings.mute ? 'All sound is off. The horn at the top turns it on.' : 'Turn up Sound effects in Settings to hear this.'); const k = known(); snd.hum(k, n => { const e = document.querySelector(`.stave [data-n="${n}"]`); if (!e) return; e.classList.remove('rings'); void e.offsetWidth; e.classList.add('rings'); }); },
  hear(m) { if (G.S.settings.tune) { G.S.settings.tune = m; save(); sound(); } else snd.music(m); mark(); off(); },
  stay(v) { G.S.settings.tune = +v ? playing() : null; save(); sound(); mark(); },
  manner(m) { G.S.settings.manner = m; save(); sound(); document.querySelector('#how').textContent = MANNERS[m].text + '.'; off(); },
});

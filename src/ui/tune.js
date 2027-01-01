// The Music page of the codex: the nine notes of the tune, each under the Hold that keeps it, and the music of everywhere you have been.
import { G, on, esc, asset, toast } from './core.js';
import { HOLDS, HOLD_ORDER } from '../data/world.js';
import { PLACES, TUNE, MISSING, awake } from '../sound/score.js';
import { crestPic } from './world/crest.js';
import * as snd from './audio.js';

const OTHERS = [['title', 'The Grand Convergence', 'The first page'], ['match', 'At the table', 'Fills as the board does'], ['duel', 'Across from a Keeper', 'Keepers, Guardians and the Cup'], ['cup', 'The Halls', 'The Cup, the stair and the nest']];
const keeper = n => HOLD_ORDER.find(h => HOLDS[h].number === n), known = () => awake(G.S, HOLDS);
export function tuneHTML() {
  const S = G.S, k = known(), on = snd.state().mood, places = HOLD_ORDER.filter(h => S.visited.includes(h) && PLACES[h]), all = k.length === 9;
  return `<h2>One tune</h2><p class="dim">${all ? 'All nine notes, in the order they were written.' : 'Every Hold has been keeping one note of the same tune. It plays softly until the Hold turns, and then it sings out. The highest note is in the middle, and nobody will say where it went.'}</p>
    <div class="stave" role="img" aria-label="${k.length} of nine notes awake${k.length ? ': ' + k.map(n => esc(HOLDS[keeper(n)].name)).join(', ') : ''}">${TUNE.map((d, i) => { const n = i + 1, h = keeper(n), got = k.includes(n); return `<span class="${got ? 'sung' : ''}" data-n="${n}" style="--up:${d / 9}"><i>${n === MISSING ? `<b>${got ? '5' : '?'}</b>` : crestPic(h, got)}</i><small>${n === MISSING && !got ? 'Missing' : esc(HOLDS[h].name.replace('The ', '').split(' ')[0])}</small></span>`; }).join('')}</div>
    <p class="row mid"><button class="btn" data-do="hum" data-quiet="1">Play the tune as you know it</button></p>
    <h2>Places</h2><p class="dim">${places.length ? 'Choose one to listen to while you read.' : 'Walk into a Hold and its music is kept here.'}</p>
    <div class="discs">${[...places.map(h => [h, HOLDS[h].name, HOLDS[h].blurb, h]), ...OTHERS.map(([m, n, t]) => [m, n, t, null])].map(([m, n, t, h]) => `<button data-do="hear:${m}" aria-pressed="${on === m}" class="${on === m ? 'on' : ''}"><img src="${h ? asset('places', h) : asset('table', 'wide-title')}" alt=""><span><b>${esc(n)}</b><small>${esc(t)}</small></span></button>`).join('')}</div>`;
}
on({
  hum() { if (snd.state().on !== 'running' || !G.S.settings.sfx) return toast('Turn up Sound effects in Settings to hear this.'); const k = known(); snd.hum(k, n => { const e = document.querySelector(`.stave [data-n="${n}"]`); if (!e) return; e.classList.remove('rings'); void e.offsetWidth; e.classList.add('rings'); }); },
  hear(m) { snd.music(m); document.querySelectorAll('.discs button').forEach(b => { const now = b.dataset.do === 'hear:' + m; b.classList.toggle('on', now); b.setAttribute('aria-pressed', now); }); if (!G.S.settings.music) toast('Music is turned down in Settings.'); },
});

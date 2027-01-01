// The horn: one button for all the sound, on every page, in the world, at the table and over the story. N does the same.
import { G, on, asset, toast, save } from './core.js';
import { loud, turn, shows } from '../game/hush.js';
import * as snd from './audio.js';

const SAYS = { sound: 'Sound on', hush: 'Music off', mute: 'All sound off' }, pic = s => asset('table', 'hud-' + shows(s));
const label = s => `${SAYS[shows(s)]}. Press for ${['everything', 'no music', 'no sound at all'][turn(s)]}`;
export const horn = (c = '', word = '') => `<button class="horn ${c}" data-do="horn" data-quiet="1" title="Sound (N)" aria-label="${label(G.S.settings)}"><img src="${pic(G.S.settings)}" alt="">${word && `<span>${word}</span>`}</button>`;
/** Make everything heard match what is in the settings, and every horn on the page show it. */
export function sound() {
  const s = G.S.settings; snd.setVolume(...loud(s)); snd.prefer(s.tune, s.manner);
  for (const b of document.querySelectorAll('.horn')) { b.setAttribute('aria-label', label(s)); b.querySelector('img').src = pic(s); }
}
function press() {
  const s = G.S.settings; if (!loud({ ...s, mute: 0 }).some(Boolean)) return toast('Every sound is turned down in Settings.');
  s.mute = turn(s); save(); sound(); snd.play('tap'); toast(SAYS[shows(s)]); document.querySelector('.toast')?.classList.add('heard'); document.querySelectorAll('input[data-s="mute"]').forEach(r => (r.checked = +r.value === s.mute));
}
on({ horn: press });
document.addEventListener('keydown', e => { if ((e.key === 'n' || e.key === 'N') && !e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey && !e.target.closest?.('textarea,select,input[type=text]') && !G.halted) { snd.unlock(); press(); } });

// Faces that move. Every portrait has a strip of five other expressions beside it (tools/atelier/moods.mjs), laid over the face when it is wanted:
// people blink, their mouths go while they talk, they look down at their cards to think, and they cannot hide what a capture did to them.
import { picture } from './pictures.js';
const seed = s => [...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 997, 7);
/** A skull, a mask, a hedge, and a hat with a scarf: nothing to be read there. */
export const STILL = new Set(['ossian', 'stranger', 'dealer', 'gardener']);
/** These keep their eyes shut, and open them now and then to see whether you are still there. */
export const PEEKS = new Set(['tacet', 'bly', 'loris', 'thistle', 'burr', 'bertrand', 'garnet', 'chorister']);
/** Somebody's portrait, by the name of their face; `mood` is one they wear from the start. */
export const faceHTML = (who, { cls = '', mood = '' } = {}) => `<span class="face ${cls} ${PEEKS.has(who) ? 'peeks' : ''}" ${mood && !STILL.has(who) ? `data-mood="${mood}"` : ''} style="--bl:-${(seed(who) % 50) / 10}s"><img src="${picture('people', who)}" alt="">${STILL.has(who) ? '' : `<i style="--m:url(${picture('moods', who)})"></i>`}</span>`;
const wear = (e, m) => { e.dataset.mood = m || ''; }, due = new WeakMap(), mind = new WeakMap();
/** Change a face: for `ms`, or, without it, until told otherwise. What passes gives way to what was on their mind. */
export function pull(e, mood, ms = 0) {
  if (!e?.lastElementChild?.matches('i')) return; if (!ms) { mind.set(e, mood); if (!due.get(e)) wear(e, mood); return; }
  clearTimeout(due.get(e)); wear(e, mood); due.set(e, setTimeout(() => { due.set(e, 0); wear(e, mind.get(e)); }, ms));
}

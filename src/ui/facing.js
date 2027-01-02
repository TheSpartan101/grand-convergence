// Which way each painted creature looks, so that a bred card never comes out without a face when its parents have one to give.
// A side-by-side child keeps the left half of one parent and the right half of the other, each broken through its own middle. Read off the paintings by eye; change a line here if a card is repainted the other way round.
import { isBred, parents } from '../engine/breed.js';
const set = s => new Set(s.split(' '));
const LEFT = set('tollgull leviathan mosshog hollowstag pyredrake weathercock eclipse'), RIGHT = set('cloudram straylight heron ysmere grove vael skywhale voltsteed papercrow carp snail walker');
const NONE = set('walkinglight nautilus key scarab blank ninth stormwheel'), LOW = set('mosshog eclipse drownedbell nightferry acorn mortar'), THIN = set('colossus'); // THIN: a head too small for half of it to be seen beside the break
/** Where to break one that is the upper half of two, if its own middle would go through its eyes. In a picture 360 high. */
export const BELOW = { swift: 207, shade: 216, salamander: 229, calmowl: 212, cinderhare: 199, ledgercat: 194, pearlfry: 190, eel: 187, lampling: 206, blightsquire: 226, duelist: 192, cartographer: 192, drummer: 192, bramblearcher: 190, caelith: 188, orsolya: 192, maren: 196, beaconsaint: 194, abbess: 204, reedpiper: 262, redacted: 222 };
/** Where the face is: 'L', 'R', 'C' for a face the break runs through, so half of it shows either way, or '' for none. A child has whatever face its parents could give it. */
export function facing(id) {
  if (isBred(id)) { const [a, b] = parents(id); if (id[1] === '1') return facing(a) || facing(b) ? 'C' : ''; const s = stack(a, b); return s === 'hat' ? facing(b) : s === 'feet' ? facing(a) : LOW.has(a) || !facing(a) ? facing(b) : facing(a); }
  return LEFT.has(id) ? 'L' : RIGHT.has(id) ? 'R' : NONE.has(id) ? '' : 'C';
}
/** The face of one broken down the middle. */
export const half = id => (THIN.has(id) ? '' : facing(id));
/** Of the two who make a side-by-side child, left and right: which one must turn round for anybody's face to show. 0, 1, or -1 if nobody need. `pick` settles it when either would do. */
export function turn(a, b, pick = 0) {
  const A = half(a), B = half(b), [x, y] = [A === 'R', B === 'L']; if (A === 'L' || A === 'C' || B === 'R' || B === 'C') return -1; return x && y ? pick & 1 : x ? 0 : y ? 1 : -1;
}
/** Of the two who make a child one above the other: 'hat' if only the lower one has a face and it is up where it would be lost, so it is kept whole and wears the other; 'feet' if only the upper one has a face and it hangs low, so it is kept whole and stands on the other; '' if an even break shows a face already, or there is none to show. */
export function stack(a, b) { const A = facing(a), B = facing(b); return (A && !LOW.has(a)) || (B && LOW.has(b)) ? '' : B ? 'hat' : A ? 'feet' : ''; }
export const MARKED = [LEFT, RIGHT, NONE, LOW, THIN];

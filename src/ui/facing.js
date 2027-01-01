// Which way each painted creature looks, so that a bred card never comes out without a face when its parents have one to give.
// A side-by-side child keeps the left half of one parent and the right half of the other, each broken through its own middle. Read off the paintings by eye; change a line here if a card is repainted the other way round.
import { isBred, parents } from '../engine/breed.js';
const set = s => new Set(s.split(' '));
const LEFT = set('tollgull eel leviathan angler mosshog hollowstag pyredrake weathercock cloudram eclipse echo reedpiper'), RIGHT = set('ferryman beaconsaint straylight cartographer heron duelist orsolya maren ysmere grove cinderhare mantis salamander vael kitefox swift drummer skywhale voltsteed caelith papercrow jackal redacted abbess bramblearcher lariat snail hearthhound walker');
const NONE = set('walkinglight nautilus key nightferry astrolabe inkwell chandelier ninthbun scarab blank ninth stormwheel belljelly'), LOW = set('swift mosshog eclipse drownedbell hearthhound'), THIN = set('colossus slag'); // THIN: a head too small for half of it to be seen beside the break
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

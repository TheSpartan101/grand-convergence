// What the table says to someone in their very first match, and in their first under the Law of Ten. It points at a number that is really there, and never at the answer.
import { play, legalMoves, sideValues } from '../engine/rules.js';
import { hatch } from '../engine/breed.js';
const SIDE = ['at the top', 'on the right', 'at the bottom', 'on the left'], STEP = [-3, 1, 3, -1];
export function lesson(st) {
  if (!st.cells.some(Boolean)) return 'Choose a card, then a square. Keep its low numbers to the edge, out of reach.';
  let best = null; for (const mv of legalMoves(st)) { const log = []; play(st, mv, log); for (const e of log) if (e.t === 'capture' && e.to === st.turn && st.cells[e.cell]) { const d = STEP.indexOf(mv.cell - e.cell); if (d < 0) continue; const n = sideValues(st, e.cell)[d]; if (!best || n < best.n) best = { n, d, id: st.cells[e.cell].id }; } }
  return best ? `${hatch(best.id).name} has a ${best.n} ${SIDE[best.d]}. A higher number beside it takes the card.` : 'Nothing to take yet. Hide your low numbers against the edge, or your own cards.';
}
/** The first match under the Law of Ten: a number on their side that one of yours would make ten with, or null when there is none. A ten that only ten could take is the better example, as a higher number would have won anyway. */
export function tenLesson(st) {
  let best = null; for (const mv of legalMoves(st)) { const log = []; play(st, mv, log); for (const e of log) { if (e.t !== 'capture' || e.how !== 'ten' || e.depth || e.to !== st.turn || !st.cells[e.cell] || e.by !== mv.cell || !(e.at + e.df === 10)) continue; const d = (e.dir + 2) % 4, n = sideValues(st, e.cell)[d]; if (n !== e.df) continue; if (!best || (e.at <= e.df && !best.low)) best = { n, d, low: e.at <= e.df, id: st.cells[e.cell].id }; } }
  return best && `${hatch(best.id).name.split(',')[0]} has a ${best.n} ${SIDE[best.d]}. A ${10 - best.n} beside it makes ten, which takes the card.`;
}

// What the table says to someone in their very first match. It points at a number that is really there, and never at the answer.
import { play, legalMoves, sideValues } from '../engine/rules.js';
import { hatch } from '../engine/breed.js';
const SIDE = ['at the top', 'on the right', 'at the bottom', 'on the left'], STEP = [-3, 1, 3, -1];
export function lesson(st) {
  if (!st.cells.some(Boolean)) return 'Choose a card, then a square. Keep its low numbers to the edge, out of reach.';
  let best = null; for (const mv of legalMoves(st)) { const log = []; play(st, mv, log); for (const e of log) if (e.t === 'capture' && e.to === st.turn && st.cells[e.cell]) { const d = STEP.indexOf(mv.cell - e.cell); if (d < 0) continue; const n = sideValues(st, e.cell)[d]; if (!best || n < best.n) best = { n, d, id: st.cells[e.cell].id }; } }
  return best ? `${hatch(best.id).name} has a ${best.n} ${SIDE[best.d]}. A higher number beside it takes the card.` : 'Nothing to take yet. Hide your low numbers against the edge, or your own cards.';
}

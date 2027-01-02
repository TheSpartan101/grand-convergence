// One new law at a time. A table on the road keeps the laws you have met and the first one you have not; the rest are held back until you have played with that one.
// `learnt` fills up as matches are finished, so an older save, which has met them all, sits down to exactly the table it always did.
import { RULES } from '../engine/constants.js';
/** The order laws are met in: what happens on the board first, then what the cards bring, then what has to be decided. */
export const ORDER = ['converge', 'chain', 'kinship', 'resonance', 'abilities', 'fuse', 'concord', 'dusk', 'eclipse', 'storm', 'vow', 'drift', 'veiled'];
const ROUGH = ['ice', 'caldera', 'void'];
export function gentle(learnt, rules = {}, board) {
  const fresh = ORDER.filter(k => RULES[k] && rules[k] && !learnt.includes(k)), cells = board?.cells || [], walls = board?.walls || [], ground = [...new Set(cells.filter(c => ROUGH.includes(c) && !learnt.includes(c)))], rough = ground.length + (walls.length && !learnt.includes('bramble') ? 1 : 0);
  if (!fresh.length) return { rules, board, held: 0 }; // the ground is the last thing to be new
  const r = { ...rules }; for (const k of fresh.slice(1)) delete r[k];
  return { rules: r, board: rough ? { ...board, cells: cells.map(c => (ground.includes(c) ? null : c)), walls: learnt.includes('bramble') ? walls : [] } : board, held: fresh.length - 1 + rough };
}

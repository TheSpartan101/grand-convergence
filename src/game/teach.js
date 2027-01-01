// Lessons: the match a step is played as, and whether a placement was the right idea. The engine does the judging; the lessons only say what they were after.
import { LESSONS } from '../data/lessons.js';
import { legalMoves, play, winner } from '../engine/rules.js';
export const stepCfg = (id, n) => { const L = LESSONS[id], q = L.steps[n]; return { hands: [q.mine, q.theirs || ['toad']], rules: q.rules || L.rules || {}, board: { cells: Array.from({ length: 9 }, (_, i) => q.ground?.[i] || null), walls: q.walls || [] }, first: 0, laid: q.laid, ...(q.vows ? { vows: q.vows } : {}), ...(L.keep ? { keep: [L.keep, null] } : {}), ...(L.law ? { law: L.law } : {}) }; };
/** Did it do what the step wanted? `after` is the table once everything has settled. */
export function judge(id, n, after, log, mv) {
  const safe = !legalMoves(after).some(r => { const l = []; play(after, r, l); return l.some(e => e.t === 'capture' && e.to === 1 && after.cells[e.cell]?.id === mv.card); });
  return !!LESSONS[id].steps[n].want(log, { safe, winner: winner(after), ground: after.ground[mv.cell], cell: mv.cell, card: mv.card });
}
export const isTaught = (s, id) => s.taught[id] === 1;
/** Remember it. True the first time. */
export function learn(s, id) { if (!LESSONS[id] || isTaught(s, id)) return false; s.taught[id] = 1; s.shards += 5; return true; }
export const taughtAll = s => Object.keys(LESSONS).every(id => isTaught(s, id));

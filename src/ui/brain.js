// Runs opponents and analysis in a worker so the table stays smooth; falls back to the main thread.
import { chooseMove, solve, chooseVow } from '../engine/ai.js';
import { createMatch, play, isOver } from '../engine/rules.js';
import { hatch } from '../engine/breed.js';
const revive = s => (s.hands.flat().forEach(hatch), { ...s, walls: new Set(s.walls), cells: s.cells.map(c => c && { ...c, def: hatch(c.id) }) });
export const pack = s => ({ ...s, walls: [...s.walls], cells: s.cells.map(c => c && { ...c, def: undefined }) });
/** Find the player's last placement that gave away a won position. Exact for the last `depth` cells. */
export function turningPoint(cfg, moves, depth = 6) {
  let s = createMatch(cfg); const pts = []; for (const m of moves) { pts.push(s); s = play(s, m); } pts.push(s);
  for (let k = moves.length - 1; k >= 0; k--) {
    const st = pts[k]; if (st.turn !== 0 || st.open - st.placed > depth) continue;
    const best = solve(st, 1.5e6); if (!best) return null;
    if (best.v > 0) return { index: k, played: moves[k], better: { card: best.card, cell: best.cell }, state: pack(st) };
  }
  return { none: true };
}
/** Play a match through from one side's moves, with the other side answering as it always does. `mine` is the near player's moves, or how somebody plays. */
export function follow(cfg, mine, ai, seed) {
  let s = createMatch(cfg), k = 0; const moves = []; while (!isOver(s)) { const n = moves.length, m = s.turn === 1 ? chooseMove(s, { ...ai, seed: n * 31 + seed }) : Array.isArray(mine) ? mine[k++] : chooseMove(s, { ...mine, seed: n * 31 + mine.seed }); s = play(s, m); moves.push({ card: m.card, cell: m.cell }); }
  return moves;
}
export function handle({ id, kind, args }) {
  if (kind === 'move') { const m = chooseMove(revive(args.state), args.opts); return { id, out: { card: m.card, cell: m.cell } }; }
  if (kind === 'vow') return { id, out: chooseVow(revive(args.state), 1, args.rival, args.opts) };
  if (kind === 'solve') { const m = solve(revive(args.state)); return { id, out: m }; }
  if (kind === 'follow') return { id, out: follow(args.cfg, args.mine, args.ai, args.seed) };
  if (kind === 'turning') return { id, out: turningPoint(args.cfg, args.moves) };
}

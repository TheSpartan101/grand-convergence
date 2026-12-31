import { rng } from '../../src/engine/rng.js';
import { randomHand } from '../simlib.mjs';
import { createMatch, play, isOver, winner, score, clone } from './rules.js';
import { chooseMove } from './ai.js';
const EL = ['ember', 'tide', 'stone', 'gale', 'lumen', 'umbra'];
function vows(s, R) { // order set by the rule; each player looks at quick sample games before choosing
  s.vow = [-1, -1]; for (const p of s.rules.vow === 'opener' ? [s.first, 1 - s.first] : [1 - s.first, s.first]) { let best = 0, top = -9; for (let c = 0; c < 9; c++) { if (s.ground[c] === 'void') continue; let w = 0; for (let g = 0; g < 4; g++) { let q = clone(s); q.vow = s.vow.slice(); q.vow[p] = c; while (!isOver(q)) q = play(q, chooseMove(q, { level: 1, seed: R.int(1e9) })); const sc = score(q); w += (winner(q) === p ? 2 : 0) + (sc[p] - sc[1 - p]) / 10; } if (w > top) { top = w; best = c; } } s.vow = s.vow.slice(); s.vow[p] = best; } return s;
}
export function lab(a, b, rules, games, seed) {
  const R = rng(seed), t = { n: 0, w: 0, first: 0, heart: 0, comeback: 0, behind: 0, used: 0, corner: 0, len: 0, vowSame: 0, vowKept: 0, usedWin: 0, ms: 0 };
  for (let g = 0; g < games; g++) {
    const cells = Array(9).fill(null); if (rules.resonance) for (const k of R.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, rules.wander ? 3 : 2)) cells[k] = R.pick(EL);
    const first = g % 2; let s = createMatch({ hands: [randomHand(R), randomHand(R)], rules, board: { cells, walls: [] }, first }), k = 0, lead = 0; const T = performance.now(); if (rules.vow) { s = vows(s, R); if (s.vow[0] === s.vow[1]) t.vowSame++; }
    const L = [a, b], usedBy = [0, 0]; while (!isOver(s)) { const m = chooseMove(s, { ...L[s.turn], seed: R.int(1e9), maxNodes: 60000 }); if (m.rot || m.seal !== undefined || m.over || m.truce) { t.used++; usedBy[s.turn]++; } if (!k && [0, 2, 6, 8].includes(m.cell)) t.corner++; s = play(s, m); if (++k === 6) { const q = score(s); lead = q[0] - q[1]; } }
    const w = winner(s), sc = score(s); t.ms += performance.now() - T; t.n++; t.len += k; if (w === 0) t.w++; if (w === first) t.first++; if (sc[0] === sc[1]) t.heart++; if (lead) { t.behind++; if ((lead > 0) !== (w === 0)) t.comeback++; } if (rules.vow) for (const p of [0, 1]) if (s.cells[s.vow[p]]?.owner === p) t.vowKept++;
  }
  return t;
}

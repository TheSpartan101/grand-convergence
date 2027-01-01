// A guardian's law: what the board itself does at the end of every turn. Each is a pure function of the state, the same for both
// players, run inside play(), so opponents, previews and replays all know about it without being told.
export const RING = [0, 1, 2, 5, 8, 7, 6, 3]; // once round the edge, clockwise

/** Turn the whole edge of the board one cell clockwise, cards and gaps alike. A gap in the table, or a fused pair on the edge, holds it still. True if it turned. */
export function turnEdge(s) {
  const c = s.cells; for (let k = 0; k < 8; k++) { const i = RING[k]; if (s.ground[i] === 'void' || (c[i] !== null && c[i].mate >= 0)) return false; }
  const last = c[RING[7]]; for (let k = 7; k > 0; k--) c[RING[k]] = c[RING[k - 1]]; c[RING[0]] = last; return true; // in place: opponents think through this tens of thousands of times a turn
}
/** Where a card on this cell will be once the edge has turned `n` times; backwards, if `n` is less than nothing. */
export const onward = (i, n = 1) => (i === 4 ? 4 : RING[(RING.indexOf(i) + n + 8) % 8]);

export const LAWS = {
  /** The Grove That Walks. It stands on the board from the start. After every card, yours or theirs, it walks one cell clockwise round the
   *  edge (or back through its own briars, if the way is taken), briars close behind it, and it strikes whatever it now stands beside, for whoever holds it. */
  walk: {
    setup(s, stand) { stand('grove', 0, 1); },
    /** Where it will go from here, or -1 if it is hemmed in. */
    next(s) { const at = s.cells.findIndex(c => c?.giant), r = RING.indexOf(at); if (r < 0) return [at, -1]; for (const d of [1, 7]) { const j = RING[(r + d) % 8]; if (!s.cells[j] && s.ground[j] !== 'void') return [at, j]; } return [at, -1]; },
    after(s, log, strike) {
      const [at, to] = this.next(s); if (to < 0) return;
      const c = s.cells[at]; if (c.mate >= 0) { s.cells[c.mate].mate = -1; c.mate = -1; } // it does not stay joined to anything for long
      s.cells[at] = null; s.cells[to] = c; s.walls = new Set(s.walls).add(Math.min(at, to) * 9 + Math.max(at, to)); log?.push({ t: 'walk', cell: to, from: at, owner: c.owner }); strike(to);
    },
  },
  /** The Light That Turns. It stands in the middle from the start. Its beam shines both ways. After every card it lights two opposite
   *  cells of the edge, from the top left and bottom right, and turns one cell clockwise. A lit card that belongs to whoever holds the Light grows by 1
   *  and strikes again. Eight cards are played, so each cell is lit twice. */
  beam: {
    setup(s, stand) { stand('walkinglight', 4, 1); },
    /** Where it stands, and the two cells it will light after the next card. */
    next(s) { return [4, RING[s.placed % 8], RING[(s.placed + 4) % 8]]; },
    after(s, log, strike, bump) {
      const k = s.placed - 1, ends = [RING[k % 8], RING[(k + 4) % 8]], owner = s.cells[4].owner, lit = i => s.cells[i]?.owner === owner; log?.push({ t: 'beam', cell: ends[0], far: ends[1], owner, on: ends.filter(lit) });
      for (const i of ends) if (lit(i)) { bump(s.cells[i], 1); log?.push({ t: 'boost', cell: i, by: i, why: 'The light' }); strike(i); }
    },
  },
  /** The Slow Hand. It lies in the middle from the start, with an arm on each of the eight cells round it. After every card it draws the whole
   *  edge one cell clockwise, cards and gaps alike, and then strikes whatever has come to rest beside it, for whoever holds it. */
  haul: {
    setup(s, stand) { stand('slowhand', 4, 1); },
    after(s, log, strike) { if (!turnEdge(s)) return; log?.push({ t: 'haul', cell: 4, owner: s.cells[4].owner }); strike(4); },
  },
  /** The Hungry Forge. It stands in the middle from the start. After every card it welds that card to the next one clockwise round the edge, if there is
   *  one there and neither is welded already: both grow by 1, and from then on they fall together. If they belonged to different players, whoever holds the Forge has both. */
  weld: {
    setup(s, stand) { stand('hungryforge', 4, 1); },
    /** The cell a card laid here would be welded to, or -1. */
    partner(s, i) { const j = onward(i), a = s.cells[i], b = s.cells[j]; return i !== 4 && b && b.mate < 0 && !(a && a.mate >= 0) ? j : -1; },
    after(s, log, strike, bump, at) {
      const j = this.partner(s, at); if (j < 0 || !s.cells[at]) return; const a = s.cells[at], b = s.cells[j], to = s.cells[4].owner, mixed = a.owner !== b.owner;
      a.mate = j; b.mate = at; bump(a, 1); bump(b, 1); log?.push({ t: 'weld', cell: at, by: j, dir: j === at - 3 ? 0 : j === at + 1 ? 1 : j === at + 3 ? 2 : 3, n: 1, owner: to, mixed, card: a.id, to: b.id });
      if (mixed) { const k = a.owner === to ? j : at; s.cells[k].owner = to; log?.push({ t: 'capture', cell: k, to, by: 4, how: 'weld', at: 0, df: 0, depth: 0 }); }
    },
  },
};

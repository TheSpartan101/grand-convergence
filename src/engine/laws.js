// A guardian's law: what the board itself does at the end of every turn. Each is a pure function of the state, the same for both
// players, run inside play(), so opponents, previews and replays all know about it without being told.
export const RING = [0, 1, 2, 5, 8, 7, 6, 3]; // once round the edge, clockwise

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
};

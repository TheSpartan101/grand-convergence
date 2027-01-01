import test from 'node:test'; import assert from 'node:assert/strict';
import { createMatch, play, isOver, legalMoves } from '../src/engine/rules.js';
import { onward } from '../src/engine/laws.js'; import { rng } from '../src/engine/rng.js';
import { CARDS } from '../src/data/cards.js'; import { KEEPSAKES } from '../src/data/keepsakes.js'; import { TRIALS } from '../src/data/trials.js';
import { foretell, tell } from '../src/game/foretell.js';
const ALL = { converge: true, chain: true, abilities: true, resonance: true, kinship: true, concord: true, fuse: true, storm: true, drift: true }, five = R => R.shuffle(CARDS).slice(0, 5).map(c => c.id), nm = c => c.id || c;
/** Every move of many random matches, under each law and none, with keepsakes: what was foretold beside what happened. */
function each(law, n, f) {
  const T = Object.values(TRIALS).find(t => t.law === law); for (let k = 0; k < n; k++) {
    const R = rng(k * 7 + 3), keeps = [null, ...Object.keys(KEEPSAKES)]; let s = createMatch({ hands: [five(R), five(R)], first: k % 2, rules: k % 2 && T ? T.rules : ALL, ...(law ? { law, board: T.board } : {}), keep: [R.pick(keeps), R.pick(keeps)] });
    while (!isOver(s)) { const m = R.pick(legalMoves(s)), log = [], was = s, me = s.turn; s = play(s, m, log); const t = foretell(log, s, m.cell, me); f(t, tell(t, m.card, nm, t.fuse && nm(was.cells[t.fuse.by])), log, was, s, m, me); }
  }
}
for (const law of [null, 'walk', 'beam', 'haul', 'weld']) test(`under ${law ? `the law of "${law}"` : 'no law'}, what is foretold is how the turn ends`, () => {
  let moves = 0, lost = 0, back = 0, both = 0; each(law, 260, (t, line, log, was, now, m, me) => {
    moves++; if (t.lost) lost++; assert.ok(!/undefined|null|NaN/.test(line), line); assert.equal(/but (is answered and lost|the (Forge|Hand|light) |the Grove |your first card )/.test(line), t.lost, line); for (const c of t.won) assert.ok(!t.gone.includes(c));
    const weld = log.find(e => e.t === 'weld'); assert.equal(/the Forge welds it to/.test(line), !!weld, `${line} ${JSON.stringify(log.map(e => e.t))}`); if (weld) { if (/both are yours/.test(line)) assert.equal(weld.owner, me); if (/keeps both/.test(line)) assert.notEqual(weld.owner, me); }
    if (log.some(e => e.t === 'capture' && e.to !== me && e.cell === m.cell) && !t.lost) back++; // taken, and taken back
    if (t.walks.length) return; const end = c => now.cells[onward(c, t.round)]; assert.equal(end(m.cell).owner !== me, t.lost, line); if (t.won.length && t.gone.length) both++;
    for (let c = 0; c < 9; c++) if (c !== m.cell && was.cells[c]) { const a = was.cells[c].owner, b = end(c).owner; if (a !== b) assert.ok((b === me ? t.won : t.gone).includes(c), `cell ${c} changes hands: ${line}`); if (t.won.includes(c)) assert.equal(b, me); if (t.gone.includes(c)) assert.notEqual(b, me); }
  });
  assert.ok(moves > 1900); if (law) assert.ok(lost > 5); console.log(`# ${law}: ${moves} moves, ${lost} lost, ${back} taken and taken back`);
});

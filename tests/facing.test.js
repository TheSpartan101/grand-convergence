import test from 'node:test'; import assert from 'node:assert/strict';
import { CARDS } from '../src/data/cards.js'; import { facing, half, stack, turn, MARKED } from '../src/ui/facing.js';
const ids = CARDS.map(c => c.id), other = { L: 'R', R: 'L', C: 'C', '': '' };
test('every card named is a real one, and no card is said to look two ways', () => {
  const [L, R, N, low] = MARKED; for (const s of MARKED) for (const i of s) assert.ok(ids.includes(i), i); for (const i of L) assert.ok(!R.has(i) && !N.has(i), i); for (const i of R) assert.ok(!N.has(i), i); for (const i of low) assert.ok(facing(i), i);
});
test('no side-by-side child of two printed cards is without a face, unless neither parent has one', () => {
  let were = 0, n = 0; for (const a of ids) for (const b of ids) { if (a === b) continue; n++; const t = turn(a, b, a.length + b.length), A = t === 0 ? other[half(a)] : half(a), B = t === 1 ? other[half(b)] : half(b), shows = 'LC'.includes(A || '-') || 'RC'.includes(B || '-'); if (t >= 0) were++; assert.equal(shows, !!(half(a) || half(b)), `${a} with ${b}`); }
  assert.ok(were > 300, `${were} of ${n} used to come out headless`); console.log(`# ${were} of ${n} side-by-side pairs used to come out without a face`);
});
test('a grandchild asks which way its parent looks', () => { assert.equal(facing('x2.heron.toad'), 'R'); assert.equal(facing('leviathan'), 'L'); assert.equal(facing('umbrella'), 'C'); assert.equal(facing('x2.hearthhound.mosshog'), 'L'); assert.equal(facing('x2.nautilus.toad'), 'C'); assert.equal(facing('x2.hearthhound.nautilus'), 'R'); assert.equal(facing('x2.nautilus.key'), ''); assert.equal(facing('x1.nautilus.key'), ''); assert.equal(turn('x2.heron.toad', 'pyredrake', 1), 1); assert.equal(turn('duelist', 'pyredrake', 0), 0); assert.equal(turn('owl', 'pyredrake'), -1); assert.equal(turn('colossus', 'pyredrake'), 1); assert.equal(turn('heron', 'colossus'), 0); assert.equal(stack('colossus', 'heron'), '', 'on top, he keeps his own head'); });
test('nor is any child made one above the other', () => {
  const low = MARKED[3]; let were = 0; for (const a of ids) for (const b of ids) { if (a === b) continue; const s = stack(a, b), A = facing(a), B = facing(b), shows = (A && (!low.has(a) || s === 'feet')) || (B && (low.has(b) || s === 'hat')); if (s) were++; assert.equal(!!shows, !!(A || B), `${a} over ${b}`); }
  assert.ok(were > 300); console.log(`# ${were} of 9900 pairs, one above the other, used to come out without a face`);
});

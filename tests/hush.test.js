// The horn: what can be heard, and that nothing it does is ever lost.
import test from 'node:test'; import assert from 'node:assert/strict';
import { loud, turn, shows, raised } from '../src/game/hush.js';
import { fresh, migrate } from '../src/game/save.js';
const all = []; for (const sfx of [0, 0.7]) for (const music of [0, 0.35]) for (const air of [0, 0.5]) for (const mute of [0, 1, 2]) all.push({ sfx, music, air, mute });
test('it goes from everything, to no music, to nothing, and back to the same levels', () => {
  const s = { ...fresh().settings }, seen = []; for (let i = 0; i < 4; i++) { seen.push([shows(s), ...loud(s)]); s.mute = turn(s); } assert.deepEqual(seen, [['sound', 0.7, 0.35, 0.5], ['hush', 0.7, 0, 0.5], ['mute', 0, 0, 0], ['sound', 0.7, 0.35, 0.5]]);
});
test('every press changes what you hear, whatever the sliders say, and a few presses always bring you back', () => {
  for (const s of all) { const full = String(loud({ ...s, mute: 0 })); if (full === '0,0,0') { assert.equal(turn(s), 0); continue; } const t = { ...s }; let back = false; for (let i = 0; i < 3; i++) { const was = String(loud(t)); t.mute = turn(t); assert.notEqual(String(loud(t)), was, JSON.stringify(s)); back ||= String(loud(t)) === full; } assert.ok(back, JSON.stringify(s)); }
});
test('the picture tells the truth about what can be heard', () => { for (const s of all) { const [x, m, a] = loud(s); assert.equal(shows(s), m ? 'sound' : x + a ? 'hush' : 'mute'); } });
test('turning a slider up lets you hear it, and turning one down does not bring the rest back', () => {
  for (const s of all) for (const k of ['sfx', 'music', 'air']) { const mute = raised(s, k), i = ['sfx', 'music', 'air'].indexOf(k); if (s[k]) assert.equal(loud({ ...s, mute })[i], s[k], JSON.stringify([s, k])); else assert.equal(mute, s.mute); } assert.equal(raised({ sfx: 0.9, music: 0.35, air: 0.5, mute: 1 }, 'sfx'), 1, 'louder effects do not bring back the music');
});
test('an older save hears everything, as it did', () => { const s = migrate({ v: 1, owned: ['wickmoth'], hands: [], settings: { sfx: 0.2, music: 0.9 } }).settings; assert.deepEqual([s.sfx, s.music, s.mute, s.tune, s.manner], [0.2, 0.9, 0, null, 'written']); });

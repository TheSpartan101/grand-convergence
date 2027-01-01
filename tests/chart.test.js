import test from 'node:test'; import assert from 'node:assert/strict';
import { knownAs } from '../src/ui/world/chart.js'; import { REGIONS } from '../src/world/index.js'; import { fresh } from '../src/game/save.js'; import * as P from '../src/game/progress.js';
const open = S => h => P.isOpen(S, h);
test('the chart shows only what you know: blank, then pencil, then ink, then colour', () => {
  const S = fresh(), h = id => knownAs(S, id, open(S)); assert.equal(h('rootholm'), 'blank'); S.turned.push('lanternquay'); assert.equal(h('rootholm'), 'pencil'); S.visited.push('rootholm'); assert.equal(h('rootholm'), 'ink'); S.turned.push('rootholm'); assert.equal(h('rootholm'), 'colour');
});
test('the middle stays blank until you stand in it, and is never coloured in', () => {
  const S = fresh(); S.turned = Object.keys(REGIONS).filter(r => r !== 'unwritten'); assert.equal(knownAs(S, 'unwritten', open(S)), 'blank'); S.visited.push('unwritten'); S.turned.push('unwritten'); assert.equal(knownAs(S, 'unwritten', open(S)), 'ink');
});

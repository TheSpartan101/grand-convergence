import test from 'node:test';
import assert from 'node:assert/strict';
import { SIGNS } from '../src/data/signs.js';
import * as G from '../src/game/signs.js';
import * as WD from '../src/world/index.js';
import { sendHome } from '../src/game/home.js';
import { handWeight, validateHand } from '../src/engine/rules.js';
import { fresh } from '../src/game/save.js';
import { CARD, CARDS } from '../src/data/cards.js';
import { PEOPLE } from '../src/data/world.js';
import { cross } from '../src/engine/breed.js';

const all = Object.keys(WD.REGIONS).filter(h => h !== 'unwritten');
const grown = () => { const s = fresh(); s.turned = [...all]; s.visited = [...all]; for (const p of Object.keys(PEOPLE)) if (p !== 'x') s.beat[p] = 1; return s; };
/** The plainest way to meet each kind of condition, using only things a player can do. */
const meet = {
  shards: (s, n) => { s.shards = n; }, element: (s, [e, n]) => hand(s, c => c.element === e, n), faction: (s, [f, n]) => hand(s, c => c.faction === f, n), both: (s, [a, b]) => { const p = e => CARDS.find(c => c.element === e && c.rarity === 'common').id; fill(s, [p(a), p(b)]); },
  living: (s, n, x) => { s.owned.push('heron', 'crab'); s.stats.heron = { p: 1 }; assert.ok(sendHome(s, 'heron', x.hold)); }, worn: (s, n) => { s.stats[s.hands[0].cards[0]] = { p: n, w: 0, c: 0 }; }, since: (s, n) => { s.tally.played += n; }, streak: (s, n) => { s.tally.streak = n; },
  named: s => { s.names[s.hands[0].cards[0]] = 'Ember'; }, bred: s => { const k = 'x1.wickmoth.mosshog'; assert.ok(cross(k)); fill(s, [k]); }, light: s => hand(s, c => c.rarity === 'common', 5),
  heavy: (s, n) => { const by = r => CARDS.filter(c => c.rarity === r).map(c => c.id); s.hands[0].cards = [...by('rare').slice(0, 2), ...by('uncommon').slice(0, 2), by('common')[0]]; assert.equal(handWeight(s.hands[0].cards), n); },
};
const fill = (s, l) => { s.hands[0].cards = [...l, ...CARDS.filter(c => c.rarity === 'common' && !l.includes(c.id)).map(c => c.id)].slice(0, 5); }, hand = (s, f, n) => fill(s, CARDS.filter(c => c.rarity === 'common' && f(c)).concat(CARDS.filter(c => c.rarity === 'uncommon' && f(c))).slice(0, n).map(c => c.id));

test('two signs in every region, each for a card that exists', () => { for (const h of all) assert.equal(Object.values(SIGNS).filter(x => x.hold === h).length, 2, h); for (const [c, x] of Object.entries(SIGNS)) { assert.ok(CARD[c], c); assert.notEqual(CARD[c].rarity, 'legendary'); assert.ok(x.text && x.hint && x.name && Object.keys(x.need).length === 1); } });
for (const [card, x] of Object.entries(SIGNS)) test(`${card}: nothing before the sign is read, nothing until its condition is met, then it is there`, () => {
  const s = grown(); s.shards = 0; s.owned = s.owned.filter(c => c !== card); const [k, v] = Object.entries(x.need)[0]; if (k === 'light') s.hands[0].cards = ['grove', 'heron', 'wickmoth', 'mosshog', 'toad']; else fill(s, []); if (k === 'element' || k === 'faction' || k === 'both') s.hands[0].cards = ['echo', 'papercrow', 'mask', 'shade', 'clock'].filter(c => c !== card).slice(0, 4); if (k === 'heavy') fill(s, []);
  const early = structuredClone(s); meet[k](early, v, x); if (k !== 'since') assert.equal(G.shows(early, card), false, 'unread'); assert.ok(G.read(s, card)); assert.equal(G.read(s, card), false); assert.equal(G.shows(s, card), false, 'read, but not met'); meet[k](s, v, x); s.owned = s.owned.filter(c => c !== card); if (k !== 'worn' && k !== 'named') assert.ok(s.hands[0].cards.length <= 4 || !validateHand(s.hands[0].cards).length); assert.equal(G.shows(s, card), true, 'met'); assert.equal(G.readSigns(s).find(q => q.card === card).state, 'here');
  const o = WD.area(x.hold).objs.find(q => q.sign === card), t = WD.area(x.hold).objs.find(q => q.k === 'trace' && q.card === card), [ox, oy] = WD.origin(x.hold), from = WD.arrival(x.hold); assert.ok(WD.path(s, 'over', from, [ox + o.x, oy + o.y], { near: true }), 'the creature can be walked to'); assert.ok(WD.path(s, 'over', from, [ox + t.x, oy + t.y], { near: true }), 'the sign can be walked to'); const d = Math.hypot(o.x - t.x, o.y - t.y); assert.ok(d >= 3 && d <= 9, `${d.toFixed(1)} steps apart`);
  s.owned.push(card); assert.equal(G.shows(s, card), false, 'yours now'); assert.equal(G.readSigns(s).find(q => q.card === card).state, 'yours');
});
test('news of a creature coming out is given once, and only for signs you have read', () => {
  const s = grown(); s.shards = 500; s.owned = s.owned.filter(c => c !== 'ledgercat'); assert.deepEqual(G.news(s), []); G.read(s, 'ledgercat'); assert.deepEqual(G.news(s).map(x => x.card), ['ledgercat']); assert.deepEqual(G.news(s), []);
});
test('every sign and creature can be seen: nothing tall stands between it and the camera', () => {
  for (const h of all) for (const o of WD.area(h).objs.filter(q => q.k === 'trace' || q.sign)) { const a = WD.area(h); for (let j = 1; j <= 4; j++) if (o.y + j < WD.H) assert.notEqual(a.t[(o.y + j) * WD.W + o.x], 6, `${o.card} in ${h} is behind a tree`); }
});

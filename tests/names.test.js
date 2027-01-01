import { RULES, TERRAIN } from '../src/engine/constants.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';

// The screens only run in a browser, so a table used there but never imported would not be noticed until somebody opened that screen.
const root = new URL('../src', import.meta.url).pathname, files = readdirSync(root, { recursive: true }).filter(f => f.endsWith('.js')), KNOWN = new Set(['JSON', 'CSS', 'URL', 'NaN']);
/** Every NAME[...] or NAME.something in a file that the file neither imports nor makes. */
export const strangers = s => {
  const code = s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/ \/\/ .*$/gm, ''), used = new Set([...code.matchAll(/(?<![\w$.'"#-])([A-Z][A-Z0-9_]{2,})(?=\[|\.[a-zA-Z])/g)].map(m => m[1]));
  return [...used].filter(n => !KNOWN.has(n) && !new RegExp(`import[^;]*\\b${n}\\b[^;]*from|\\b${n}\\s*=(?!=)|(?:function|class)\\s+${n}\\b|[{,]\\s*(?:\\w+:\\s*)?${n}\\s*[,}][^;]*=|\\b${n}\\s*=>|\\([^()]*\\b${n}\\b[^()]*\\)\\s*(?:=>|\\{)`).test(code));
};
test('the check itself notices a table that was never imported', () => { assert.deepEqual(strangers("import { A } from './a.js'; export const f = a => `${THINGS[a].name}`;"), ['THINGS']); assert.deepEqual(strangers("import { THINGS } from './a.js'; const OTHER = {}; THINGS[1]; OTHER.x;"), []); });
test('every table a file uses, it imports or makes', () => { const bad = files.flatMap(f => strangers(readFileSync(`${root}/${f}`, 'utf8')).map(n => `${f}: ${n}`)); assert.deepEqual(bad, []); });

test('every crest has a name, a painting, and a champion who can lose it', async () => {
  const { existsSync } = await import('node:fs'), { CRESTS } = await import('../src/data/folk.js'), { HOLDS, PEOPLE } = await import('../src/data/world.js'); assert.equal(Object.keys(CRESTS).length, 8);
  for (const [id, name] of Object.entries(CRESTS)) { assert.match(name, /^Crest of the /); assert.ok(existsSync(new URL(`../assets/table/crest-${id}.webp`, import.meta.url)), `${id} has no painting`); assert.ok(PEOPLE[HOLDS[id].keeper].keeper, id); }
});
test('every law that can be in force has a painted seal, and every kind of ground its square', () => {
  const have = f => assert.ok(existsSync(new URL(`../assets/table/${f}.webp`, import.meta.url)), f);
  for (const k of [...Object.keys(RULES), 'base', 'heart', 'bramble']) have('seal-' + k); for (const k of Object.keys(TERRAIN)) have('tile-' + k);
});
test('every room in the Halls has its picture', () => {
  const src = readFileSync(new URL('../src/ui/halls.js', import.meta.url), 'utf8'), rooms = new Set([...src.matchAll(/gate\('[\w:]+', '(\w+)'/g), ...src.matchAll(/, '(fine|bench|draft|post)'\)\}/g)].map(m => m[1])); assert.ok(rooms.size >= 8, [...rooms].join());
  for (const r of [...[...rooms].map(r => 'room-' + r), 'room-show', 'plate-cup', 'lamp-out', 'lamp-lit', 'lamp-cup', 'rosette']) assert.ok(existsSync(new URL(`../assets/table/${r}.webp`, import.meta.url)), r);
});
test('every picture the screens ask for by name has been painted', () => {
  const asked = files.flatMap(f => [...readFileSync(`${root}/${f}`, 'utf8').matchAll(/asset\('(\w+)', '([\w-]+)'\)/g)].map(m => `${m[1]}/${m[2]}`)); assert.ok(asked.includes('table/wide-title') && asked.includes('table/wide-hollow'), 'the check sees them');
  for (const a of new Set(asked)) assert.ok(existsSync(new URL(`../assets/${a}.webp`, import.meta.url)), a);
});
test('every Guardian has its own painting, and a word for walking up to it', async () => {
  const { TRIALS } = await import('../src/data/trials.js'), { REGIONS } = await import('../src/world/index.js'); for (const [h, T] of Object.entries(TRIALS)) { assert.ok(existsSync(new URL(`../assets/places/guard-${h}.webp`, import.meta.url)), h); assert.ok(REGIONS[h].puzzle.name && T.wake === 'seq:' + REGIONS[h].puzzle.id, 'what wakes it is the puzzle the journal names'); }
});
test('every mystery has its picture, and the journal knows where each piece of it is', async () => {
  const { MYSTERIES } = await import('../src/data/folk.js'), J = await import('../src/game/journal.js'), { fresh } = await import('../src/game/save.js'), { HOLDS } = await import('../src/data/world.js'), s = fresh(); s.visited = [];
  assert.ok(J.puzzles(s).every(m => m.have === 0 && !m.solved && m.parts.every(x => !x.got && !x.name && !x.hold)), 'nothing is given away before you have been there'); s.visited = Object.keys(HOLDS);
  for (const m of J.puzzles(s)) { assert.ok(existsSync(new URL(`../assets/places/myst-${m.id}.webp`, import.meta.url)), m.id); assert.equal(m.parts.length, MYSTERIES[m.id].clues.length); for (const x of m.parts) assert.ok(HOLDS[x.hold], `${m.id}: every piece is somewhere`); }
  s.world.clues.push(...MYSTERIES.hand.clues); const [m] = J.answered(s); assert.equal(m.id, 'hand'); const now = J.puzzles(s).find(x => x.id === 'hand'); assert.ok(now.solved && now.parts.every(x => x.got && x.name)); assert.equal(J.answered(s).length, 0, 'understood once');
});
test('every Concord has its painting, and a pair you own is offered without saying who they are', async () => {
  const { CONCORDS, CARD } = await import('../src/data/cards.js'), { fresh } = await import('../src/game/save.js'), { unmet } = await import('../src/game/progress.js'), s = fresh();
  for (const [k, c] of Object.entries(CONCORDS)) { assert.ok(existsSync(new URL(`../assets/places/pair-${k}.webp`, import.meta.url)), k); assert.ok(existsSync(new URL(`../assets/places/kin-${k}.webp`, import.meta.url)), k + ': somewhere for their children to stand'); for (const id of c.pair) assert.ok(!c.text.includes(CARD[id].name), `${k}: its line would give ${id} away`); }
  assert.deepEqual(unmet(s), [], 'a newcomer owns no pair'); s.owned.push('lampling', 'ledgercat'); assert.deepEqual(unmet(s), ['flame', 'truce']); s.concords.push('flame'); assert.deepEqual(unmet(s), ['truce']);
});
test('every Hold has a painting to stand behind its pages', async () => {
  const { HOLDS } = await import('../src/data/world.js'); assert.equal(Object.keys(HOLDS).length, 9); for (const h of Object.keys(HOLDS)) assert.ok(existsSync(new URL(`../assets/places/${h}.webp`, import.meta.url)), h);
});

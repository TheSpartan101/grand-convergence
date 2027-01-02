// The chronicle: firsts, decisions and departures, in the order they happened. It never has to be told anything. Whenever the game is saved,
// `witness` compares what is true now with what is already written down and adds the difference, so nothing can be recorded that did not happen.
import { HOLDS, PEOPLE, TALES } from '../data/world.js';
import { MYSTERIES, CRESTS } from '../data/folk.js';
import { CHOICES } from '../data/choices.js';
import { TRIALS } from '../data/trials.js';
import { SIGNS } from '../data/signs.js';
import { hatch, isBred } from '../engine/breed.js';
import { CONCORDS } from '../data/cards.js';
import { called, nick } from './life.js';
import { trialWins } from './trials.js';
import { has } from './home.js';
import { REGIONS, CAVES, puzzleOf } from '../world/index.js';

export const PAGES = 220; // the most entries kept; the oldest small ones go first
const VISIT = {
  lanternquay: 'You came down to the harbour. Eight piers, eight lamps, and a pale patch on the wall where another lamp had hung.',
  rootholm: 'You found Rootholm, or it found you. The signpost had moved by the time you looked back.',
  ossuary: 'You walked out on to the Sands. Somebody very large had lain down there first.',
  hollowmere: 'You heard Hollowmere some time before you saw it.',
  gloamgate: 'You reached Gloamgate late in the evening. It had been late in the evening for three hundred years.',
  cairn: 'You climbed to Cairn Vigil. Nobody spoke, so neither did you. Somebody wrote that down.',
  cindermarch: 'You walked into Cindermarch and took your coat off.',
  skarnspire: 'The ground stopped at Skarnspire. The town did not.',
  unwritten: 'You stepped off the edge of the drawing. It held.',
};
const KINDS = ['visit', 'turn', 'beat', 'chose', 'trial', 'found', 'seq', 'myst', 'pair', 'cave', 'bred', 'name', 'home', 'back', 'gone', 'cup', 'mirror', 'gate', 'end'], SMALL = ['beat', 'cave'];

/** Everything worth writing down that is true of this save now, roughly in the order such things happen. */
function facts(s) {
  const gifts = Object.entries(s.chose).map(([h, w]) => CHOICES[h]?.ways[w]?.gift), f = s.world.flags, on = p => Object.keys(f).filter(k => k.startsWith(p) && f[k]).map(k => k.slice(p.length));
  return [...s.visited.filter(h => VISIT[h]).map(h => 'visit:' + h), ...Object.keys(s.beat).filter(p => s.beat[p] && PEOPLE[p]).map(p => 'beat:' + p), ...on('cave:').filter(c => CAVES[c]).map(c => 'cave:' + c), ...on('seq:').filter(puzzleOf).map(q => 'seq:' + q), ...s.turned.filter(h => h !== 'unwritten' && HOLDS[h]).map(h => 'turn:' + h),
    ...Object.entries(s.chose).map(([h, w]) => `chose:${h}.${w}`), ...Object.keys(SIGNS).filter(c => f['sign:' + c] && has(s, c)).map(c => 'found:' + c), ...Object.keys(TRIALS).filter(h => trialWins(s, h)).map(h => 'trial:' + h), ...on('myst:').filter(m => MYSTERIES[m]).map(m => 'myst:' + m), ...s.concords.filter(k => CONCORDS[k]).map(k => 'pair:' + k),
    ...[...s.owned, ...s.homes.map(h => h.id)].filter(c => isBred(c) && !gifts.includes(c)).map(c => 'bred:' + c), ...Object.keys(s.names).map(c => 'name:' + c), ...(s.cups ? ['cup:1'] : []), ...(f.mirror ? ['mirror:1'] : []), ...(s.gate ? ['gate:1'] : []), ...(s.ending ? ['end:' + s.ending] : [])];
}
/** Write down whatever is new. Returns how many entries were added. An entry is [what, how many matches had been played (-1: before the book was kept), a name worth keeping]. */
export function witness(s) {
  const L = s.log, first = !L.length && s.tally.played > 0, n = first ? -1 : s.tally.played, done = new Set(L.map(e => e[0])), was = L.length, put = (k, x) => L.push(x ? [k, n, x] : [k, n]);
  for (const k of facts(s)) if (!done.has(k)) { done.add(k); put(k, k.startsWith('name:') ? s.names[k.slice(5)] : 0); }
  const where = {}; for (const [k] of L) { const [t, a] = k.split(':'); if (t === 'home') where[a.slice(a.indexOf('@') + 1)] = a.slice(0, a.indexOf('@')); else if (t === 'back') delete where[a]; } // comings and goings can happen more than once
  for (const h of s.homes) if (where[h.id] !== h.hold) { if (where[h.id]) put('back:' + h.id); put(`home:${h.hold}@${h.id}`, nick(s, h.id)); delete where[h.id]; } else delete where[h.id];
  for (const id in where) put('back:' + id, nick(s, id)); for (const e of L.slice()) { const [t, c] = e[0].split(':'); if ((t === 'bred' || t === 'name') && isBred(c) && !has(s, c) && !done.has('gone:' + c)) { done.add('gone:' + c); put('gone:' + c, L.findLast(x => x[0] === 'name:' + c)?.[2]); } }
  while (L.length > PAGES) { const i = L.findIndex(e => SMALL.includes(e[0].split(':')[0])); L.splice(Math.max(0, i), 1); } return L.length - was;
}
/** One entry in words, with a picture to go beside it: { kind, text, title, pic: ['places'|'people'|'cards'|'crest', id] }, or null for something this version does not know. */
export function tell(s, [k, n, name]) {
  const i = k.indexOf(':'), t = k.slice(0, i), a = k.slice(i + 1), e = (title, text, pic) => ({ kind: t, n, title, text, pic }), card = id => name || called(s, id);
  try {
    if (t === 'visit') return e(HOLDS[a].name, VISIT[a], ['places', a]);
    if (t === 'turn') return e(`${HOLDS[a].name} turned`, `${PEOPLE[HOLDS[a].keeper].name} gave you the ${CRESTS[a]}.`, ['crest', a]);
    if (t === 'beat') return e('', `You beat ${PEOPLE[a].name}.`, ['people', a]);
    if (t === 'chose') { const [h, w] = a.split('.'), c = CHOICES[h]; return e(c.name, c.ways[w].mark, ['cards', c.ways[w].gift]); }
    if (t === 'trial') return e(TRIALS[a].name, TRIALS[a].entry, ['cards', TRIALS[a].card]);
    if (t === 'found') return e('', `${SIGNS[a].name}. You found out who had left that: ${hatch(a).name}, who came with you.`, ['cards', a]);
    if (t === 'seq') { const z = puzzleOf(a); return e(z.name, z.done, ['places', Object.keys(REGIONS).find(r => REGIONS[r].puzzle?.id === a)]); }
    if (t === 'myst') return e(MYSTERIES[a].name, 'It was in pieces, and nobody had all of them. Now one person does.', ['places', 'myst-' + a]);
    if (t === 'pair') return e(CONCORDS[a].name, `${hatch(CONCORDS[a].pair[0]).name} and ${hatch(CONCORDS[a].pair[1]).name.replace(/^The /, 'the ')} turned out to know each other. ${CONCORDS[a].text}`, ['places', 'pair-' + a]);
    if (t === 'cave') return e('', `You went in under the ground. ${CAVES[a].name}, it is called.`, ['places', CAVES[a].region]);
    if (t === 'bred') { const first = s.log.find(x => x[0].startsWith('bred:'))?.[0] === k; return e(first ? 'The first egg' : '', `${hatch(a).name} hatched.${first ? ' There had never been one before.' : ''}`, ['cards', a]); }
    if (t === 'name') return e('', `You gave ${hatch(a).name} a name: ${name}.`, ['cards', a]);
    if (t === 'home') { const [h, id] = [a.slice(0, a.indexOf('@')), a.slice(a.indexOf('@') + 1)]; return e('', `${card(id)} went to live in ${HOLDS[h].name.replace(/^The /, 'the ')}.`, ['cards', id]); }
    if (t === 'back') return e('', `${card(a)} came back to your hand.`, ['cards', a]);
    if (t === 'gone') return e('A departure', `You let ${name || hatch(a).name} go. It looked back once.`, ['cards', a]);
    if (t === 'cup') return e('The Nine Lamps Cup', 'Eight players, three rounds, and your name on the base with a space left after it.', null);
    if (t === 'mirror') return e('Beside yourself', 'You beat your reflection at cards. It took it better than you would have.', ['places', 'puddle']);
    if (t === 'gate') return e('The door in the middle', 'You told it the number, and it opened.', ['places', 'unwritten']);
    if (t === 'end') return e('The ninth square', a === 'write' ? 'You wrote in it.' : 'You left it blank, and sat down.', ['places', 'unwritten']);
  } catch { /* an entry from another version */ } return null;
}
/** The book, newest first: [{ n, entries }], with everything from one moment together. */
export function pages(s) {
  const out = []; for (const x of s.log) { const e = tell(s, x); if (!e) continue; const p = out.at(-1); if (p && p.n === x[1]) p.entries.push(e); else out.push({ n: x[1], entries: [e] }); }
  for (const p of out) { const b = p.entries.filter(e => e.kind === 'beat'); if (b.length > 1) { const names = b.map(e => e.text.slice(9, -1)); b[0].text = `You beat ${names.slice(0, -1).join(', ')} and ${names.at(-1)}.`; b[0].many = b.map(e => e.pic[1]); p.entries = p.entries.filter(e => e.kind !== 'beat' || e === b[0]); } } return out.reverse();
}
/** Keep only what can be read back. */
/** The parts of the story already told, in order: [scene, its name, its plate]. */
export const tales = s => TALES.filter(([id]) => (id === 'gateRight' ? s.gate : id === 'ending' ? s.ending : id === 'endWrite' ? s.ending === 'write' : id === 'endHide' ? s.ending === 'hide' : s.scenes.includes(id)));
export const mendLog = s => { s.log = (Array.isArray(s.log) ? s.log : []).filter(e => Array.isArray(e) && typeof e[0] === 'string' && KINDS.includes(e[0].split(':')[0]) && Number.isFinite(e[1])).slice(-PAGES).map(([k, n, x]) => (typeof x === 'string' ? [k.slice(0, 140), n | 0, x.slice(0, 32)] : [k.slice(0, 140), n | 0])); };

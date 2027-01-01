// A finished match, read back from its moves: how the board stood at the end, and the one move worth telling somebody about.
import { createMatch, play } from '../engine/table.js';
import { hatch } from '../engine/breed.js';

/** { cells: nine of { id, owner } or null, most: { n, id, who, ten, chain } } or null if this version cannot read it. */
export function finish(rec) {
  try {
    for (const id of rec.cfg.hands.flat()) hatch(id); let s = createMatch(rec.cfg), most = { n: 0 };
    for (const mv of rec.moves) { const log = [], who = s.turn; s = play(s, mv, log); const took = log.filter(e => e.t === 'capture' && e.to === who); if (took.length > most.n) most = { n: took.length, id: mv.card, who, ten: took.some(e => e.how === 'ten'), chain: took.some(e => e.depth) }; }
    return { cells: s.cells.map(c => (c ? { id: c.id, owner: c.owner } : null)), most };
  } catch { return null; }
}
const NUM = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
/** That move in words. `name` turns an id into what its owner calls it. */
export function moment(rec, { most }, name) {
  if (!most.n) return 'Nobody took a thing.'; const how = most.chain ? ' by chain' : most.ten ? ' by the Law of Ten' : '', c = name(most.id).replace(/^The /, 'the ');
  return most.who === 0 ? `You took ${NUM[most.n]}${most.n > 1 ? ' at a stroke' : ''}${how}, with ${c}.` : `They took ${NUM[most.n]}${most.n > 1 ? ' at a stroke' : ''}${how}, with ${c}.`;
}

// The journal: everything here is worked out from the save, so it can never disagree with the world.
import { PEOPLE, HOLDS, HOLD_ORDER } from '../data/world.js';
import { FOLK, QUESTS, MYSTERIES, CRESTS, PLAYERS } from '../data/folk.js';
import { CARDS } from '../data/cards.js';
import * as P from './progress.js';
import { residents, HEARTHS } from './home.js';
import { REGIONS } from '../world/index.js';

/** The line someone says now: the first whose condition holds. */
/** The words on a thing, which may change with what you have done. */
export const words = (s, o) => o.says?.find(l => P.met(s, l.when))?.text || o.text;
export const saying = (s, F) => F.say.find(l => P.met(s, l.when))?.text || F.say.at(-1).text;
/** Does this person have an errand to give or to finish? */
export const folkWants = (s, id) => { const F = FOLK[id], q = QUESTS[F.quest], st = s.world.quests[F.quest]; return !!(q && st !== 'done' && P.met(s, q.after) && (!st || P.met(s, q.need))) || !!(F.trade && !s.world.spoke[id]) || !!(F.clue && !s.world.clues.includes(F.clue)); };
/** Mysteries whose last piece has just been found. Marks them solved. */
/** Every mystery there is, begun or not: which of its pieces you have, and the Hold each of the others is in if you have been there. */
export const puzzles = s => Object.entries(MYSTERIES).map(([id, m]) => { const got = m.clues.map(c => s.world.clues.includes(c)), have = got.filter(Boolean).length; return { id, ...m, have, solved: !!s.world.flags['myst:' + id], parts: m.clues.map((c, i) => ({ got: got[i], name: got[i] ? PIECE[c] : null, hold: s.visited.includes(WHERE[c]) ? WHERE[c] : null })) }; });
export function answered(s) { const out = []; for (const [id, m] of Object.entries(MYSTERIES)) if (!s.world.flags['myst:' + id] && m.clues.every(c => s.world.clues.includes(c))) { s.world.flags['myst:' + id] = 1; out.push({ id, ...m }); } return out; }
/** Errands that complete by themselves. */
export const autoQuests = s => Object.entries(QUESTS).filter(([id, q]) => q.auto && s.world.quests[id] !== 'done' && P.met(s, q.after) && P.met(s, q.need)).map(([id, q]) => ({ id, ...q }));
export const unbeaten = (s, h) => HOLDS[h].people.filter(p => !PEOPLE[p].keeper && !PEOPLE[p].secret && P.available(s, p) && !s.beat[p]);
/** Rumours at an inn: true, and about things you have not done. */
export function gossipFor(s) { const o = {}; for (const h of HOLD_ORDER) { if (h === 'unwritten' || !P.isOpen(s, h)) continue; const r = REGIONS[h]; if (r?.puzzle && !s.world.flags['seq:' + r.puzzle.id]) o['p' + h] = `Someone is talking about ${r.puzzle.name.toLowerCase()} in ${HOLDS[h].name}, and how there used to be an order to it.`; for (const [c, v] of Object.entries(r?.caves || {})) if (!s.world.flags['cave:' + c]) o['c' + c] = `Two travellers are arguing about whether ${v.name.toLowerCase()} is worth the walk. Neither has been in.`; } return o; }
/** One line telling the player what would move the story on. */
export const nextGoal = s => aim(s).text;
/** The same, with the place it is about, who is waiting there, and how far along you are: { text, hold, who, have, of }. */
export function aim(s) {
  if (s.ending) { const h = HEARTHS.find(h => !residents(s, h).length); return h ? { hold: h, text: `The story is told. There is room in ${HOLDS[h].name} for someone who would like to live there.` } : { hold: 'unwritten', text: 'The story is told. Someone of yours is at home in every region.' }; }
  if (s.turned.length >= 8) { const on = (text, who) => ({ hold: 'unwritten', who, text }); return s.gate ? (s.beat.redactor ? on('Sit down with the First Dealer.', 'dealer') : on('Someone is waiting at the table in the middle of the map.')) : P.champ(s) >= 3 ? on('The door in the middle of the map wants a number.') : on('All eight crests are yours. The Grand Championship is held where the paper ends.'); }
  const open = HOLD_ORDER.filter(h => h !== 'unwritten' && P.isOpen(s, h) && !s.turned.includes(h)), here = open.find(h => P.beatenIn(s, h) > 0) || open[0], n = P.beatenIn(s, here), who = HOLDS[here].keeper, k = PEOPLE[who];
  if (!s.beat.pim && !s.turned.length) return { hold: 'lanternquay', who: 'pim', text: 'Find someone to play. There is always a child on the docks with a hand of cards.' };
  return { hold: here, who, have: Math.min(n, P.KNOWN), of: P.KNOWN, text: n < P.KNOWN ? `${HOLDS[here].name}: win against ${P.KNOWN - n} more ${P.KNOWN - n === 1 ? 'player' : 'players'}, then ${k.name} will sit down with you.` : `${HOLDS[here].name}: ${k.name} is ready to play for the ${CRESTS[here]}.` };
}
/** Everything the journal page shows. */
const PIECE = {}; // clue id -> how the journal names it
for (const r of Object.values(REGIONS)) for (const a of [r, ...Object.values(r.caves || {})]) for (const o of a.spec.objs) if (o.k === 'lore') PIECE[o.id] = o.name;
const WHERE = {}; // clue id -> the Hold it is in
for (const [h, r] of Object.entries(REGIONS)) for (const a of [r, ...Object.values(r.caves || {})]) for (const o of a.spec.objs) { if (o.k === 'lore') WHERE[o.id] = h; if (FOLK[o.id]?.clue) WHERE[FOLK[o.id].clue] = h; }
for (const f of Object.values(FOLK)) if (f.clue) PIECE[f.clue] = `What ${f.name} said`;
export function journal(s) {
  const regions = HOLD_ORDER.filter(h => h !== 'unwritten').map(h => { const r = REGIONS[h], H = HOLDS[h], ps = H.people.filter(p => !PEOPLE[p].keeper), places = r ? [...(r.places || []).map(p => p[0]), r.road, ...Object.values(r.caves || {}).map(c => c.name)] : [], found = places.filter(p => s.world.seen.includes(p) || Object.entries(r?.caves || {}).some(([c, v]) => v.name === p && s.world.flags['cave:' + c])); return { living: residents(s, h), id: h, name: H.name, open: P.isOpen(s, h), visited: s.visited.includes(h), crest: s.turned.includes(h) ? CRESTS[h] : null, crestName: CRESTS[h], champion: PEOPLE[H.keeper].name, beaten: ps.filter(p => s.beat[p]), known: ps.filter(p => s.met.includes(p) && !s.beat[p]), unknown: ps.filter(p => !s.met.includes(p) && !PEOPLE[p].secret && P.available(s, p)).length, places, found, feat: s.feats.includes(h), site: !!(H.site && s.sites[H.site.id]) }; });
  return { regions, quests: Object.entries(QUESTS).filter(([id, q]) => s.world.quests[id] || (q.auto && P.isOpen(s, q.hold) && P.met(s, q.after))).map(([id, q]) => ({ id, ...q, state: s.world.quests[id] || 'on' })), mysteries: Object.entries(MYSTERIES).map(([id, m]) => ({ id, ...m, pieces: m.clues.filter(c => s.world.clues.includes(c)).map(c => PIECE[c]), have: m.clues.filter(c => s.world.clues.includes(c)).length, solved: !!s.world.flags['myst:' + id] })).filter(m => m.have), puzzles: puzzles(s), rivals: ['wren', 'magpie', 'ansel'].map(r => ({ id: r, meets: [1, 2, 3, 4, 5].map(n => r + n).filter(n => PEOPLE[n]).map(n => ({ id: n, met: s.met.includes(n), won: s.beat[n] || 0, lost: s.lostTo[n] || 0, where: Object.keys(HOLDS).find(h => HOLDS[h].people.includes(n)) || PLAYERS[n]?.hold })) })), cards: [s.owned.length, CARDS.length], goal: nextGoal(s) };
}

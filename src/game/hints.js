// Which hints apply now, worked out from the save, so a hint can never be about something already done or not yet met.
// Each is { id, name, pic, says: [a nudge, a bit more, just tell me], now, at }. `now` is how far along you are; where that would give the answer away, `counts` says from which step it may be shown. How many steps have been asked for is kept with the save.
import { ORDERS, RIDDLES, HIDDEN, KEEPERS, NEXT, TIPS } from '../data/hints.js';
import { PEOPLE, HOLDS, HOLD_ORDER } from '../data/world.js';
import { FOLK, QUESTS, MYSTERIES } from '../data/folk.js';
import { CONCORDS, CARD } from '../data/cards.js';
import { ELEMENTS, FACTIONS } from '../engine/constants.js';
import { SIGNS } from '../data/signs.js';
import { TRIALS } from '../data/trials.js';
import { REGIONS, area } from '../world/index.js';
import { HEARTHS, residents, has } from './home.js';
import { isRead, nearly, shows } from './signs.js';
import { mood } from './trials.js';
import { aim, unbeaten } from './journal.js';
import { weather } from '../world/weather.js';
import { WET, FEW, won as reflected, lost } from './mirror.js';
import * as P from './progress.js';

const key = id => 'ask:' + id, list = l => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`), low = t => t.replace(/^The /, 'the '), at1 = n => (/^Under /.test(n) ? 'under ' + n.slice(6) : `${/bones|pond|tarn|stones/.test(n) ? 'by' : 'in'} ${low(n)}`), first = F => F.name.split(',')[0];
/** How many of a hint's three steps have been asked for. */
export const asked = (s, id) => s.world.flags[key(id)] || (id.startsWith('sign:') ? 1 : 0); // a sign has said its first line already, to whoever read it
export const ask = (s, id) => (s.world.flags[key(id)] = Math.min(3, asked(s, id) + 1));
export const askedAny = s => Object.keys(s.world.flags).some(k => k.startsWith('ask:'));

/** Where a person, a sign or a thing is: { hold, x, y, place, cave }. Underground, x and y are the way in. */
const spots = {};
for (const [h, r] of Object.entries(REGIONS)) {
  const place = o => { const p = (r.places || []).find(([, x, y, w, t]) => o.x >= x && y <= o.y && o.x < x + w && o.y < y + t); return p ? at1(p[0]) : 'on ' + low(r.road); };
  for (const o of [...r.spec.objs, ...(r.spec.later || [])]) { const at = { hold: h, x: o.x + ((o.w || 1) >> 1), y: o.y + ((o.h || 1) >> 1), place: place(o) }; if (['npc', 'folk', 'lore'].includes(o.k)) spots[o.id] = at; if (o.k === 'site') spots['site:' + h] = at; if (o.k === 'cave') spots[o.to] = at; if (o.k === 'node' && !spots['seq:' + o.set]) spots['seq:' + o.set] = at; if (['land', 'hill'].includes(o.k) && o.hold) spots['guard:' + o.hold] = at; }
  for (const [c, v] of Object.entries(r.caves || {})) for (const o of v.spec.objs) { const at = { ...spots[c], cave: c, place: at1(v.name) }; if (['npc', 'folk', 'lore'].includes(o.k)) spots[o.id] = at; if (o.k === 'site') spots['site:' + h] = at; }
}
export const whereIs = id => spots[id] || null;
const signAt = card => { const o = area(SIGNS[card].hold).objs.find(q => q.k === 'trace' && q.card === card); return { hold: SIGNS[card].hold, x: o.x, y: o.y }; };

/** The one thing that would move the story on. */
export function nextHint(s) {
  const a = aim(s), K = a.who && PEOPLE[a.who], of = (k, id, fill = {}, more = {}) => ({ id: 'next:' + id, name: a.text, pic: a.who && s.met.includes(a.who) ? ['people', a.who] : ['places', a.hold], hold: a.hold, says: NEXT[k].map(t => t.replace(/\{(\w+)\}/g, (_, w) => fill[w] ?? '').trim()), now: '', at: a.who ? whereIs(a.who) : null, ...more });
  if (s.ending) return HEARTHS.some(h => !residents(s, h).length) ? of('homes', 'home:' + a.hold, { hold: HOLDS[a.hold].name }) : of('done', 'done');
  if (s.turned.length >= 8) return s.gate ? (s.beat.redactor ? of('dealer', 'dealer') : of('table', 'table', {}, { at: whereIs('redactor') })) : P.champ(s) >= 3 ? of('door', 'door') : of('court', 'court', {}, { at: whereIs('ansel4') });
  if (a.who === 'pim') return of('pim', 'pim');
  const known = { keeper: K.name, hold: HOLDS[a.hold].name, place: whereIs(a.who).place }; if (a.have >= a.of) return of('ready', 'ready:' + a.hold, known);
  const left = a.of - a.have, l = unbeaten(s, a.hold).sort((p, q) => PEOPLE[p].level - PEOPLE[q].level), one = l[0], rest = l.slice(1, 4);
  return of('wins', 'wins:' + a.hold, { ...known, left: left === 1 ? 'one more player' : `${left} more players`, who: PEOPLE[one]?.name, place: whereIs(one)?.place, others: rest.length ? `Or there’s ${list(rest.map(p => PEOPLE[p].name))}.` : '' }, { now: `${a.have} of ${a.of} so far.`, at: whereIs(one) });
}
/** What there is to be stuck on in one Hold: only what has been come across and is not finished with. */
export function holdHints(s, h) {
  const r = REGIONS[h], H = HOLDS[h], f = s.world.flags, out = [], k = H.keeper, K = PEOPLE[k], order = r.puzzle; if (!s.visited.includes(h) || h === 'unwritten') return out;
  const errand = Object.entries(QUESTS).filter(([id, q]) => q.hold === h && !q.auto && s.world.quests[id] === 'on'), from = Object.entries(FOLK).reduce((o, [id, F]) => (F.quest ? { ...o, [F.quest]: id } : o), {});
  for (const [id, q] of errand) { const n = q.need, giver = from[id], done = P.met(s, n), who = n.beat; out.push({ id: 'errand:' + id, name: q.name, pic: ['people', giver], says: done ? [`That’s done. Somebody’s waiting to hear about it.`, `It was ${first(FOLK[giver])} who asked you.`, `Go back to ${first(FOLK[giver])}, ${whereIs(giver).place}.`] : n.card ? ['You’re looking for a card, and there’s more than one way to come by most of them.', `It’s called ${CARD[n.card].name}.`, `${CARD[n.card].name}: ${P.whereFrom(n.card)} Then take it to ${first(FOLK[giver])}, ${whereIs(giver).place}.`] : ['There’s somebody you’ve got to beat at cards first.', `They’re ${whereIs(who).place}.`, `Beat ${PEOPLE[who].name}, ${whereIs(who).place}, then go back to ${first(FOLK[giver])}, ${whereIs(giver).place}.`], now: '', at: done || n.card ? whereIs(giver) : whereIs(who) }); }
  for (const c of Object.keys(SIGNS).filter(c => SIGNS[c].hold === h && isRead(s, c) && !has(s, c))) { const x = SIGNS[c]; out.push({ id: 'sign:' + c, name: x.name, pic: ['trace', x.look], says: [x.hint, x.more, x.tell], now: nearly(s, c), counts: shows(s, c) ? 1 : 3, at: signAt(c), known: true }); }
  if (order && !f['seq:' + order.id]) { const o = ORDERS[order.id], n = order.order.map(i => order.names[i]); out.push({ id: 'seq:' + order.id, name: order.name, pic: ['order', order.id], says: [...o.says, `${n[0][0].toUpperCase()}${n.join(', ').slice(1)}.`], now: '', at: whereIs('seq:' + order.id), known: true }); }
  const site = H.site, where = site && whereIs('site:' + h); if (site && !s.sites[site.id] && (!where.cave || f['cave:' + where.cave])) out.push({ id: 'site:' + site.id, name: site.name, pic: ['places', h], says: RIDDLES[site.id].map(t => t.replace('{from}', s.owned.includes(site.needsCard) ? 'You’ve got it already.' : site.needsCard ? P.whereFrom(site.needsCard) : '').replace('{after} ', site.after && !s.beat[site.after] ? `It won’t let you try until you’ve beaten ${PEOPLE[site.after].name}. Then: ` : '')), now: '', at: where, known: true });
  if (TRIALS[h] && mood(s, h) !== 'rests') { const t = TRIALS[h], up = mood(s, h) === 'up', a = !!f[t.wake], b = s.turned.includes(h); out.push({ id: `guard:${h}:${up ? 'up' : 'asleep'}`, name: up ? t.name : t.hill, pic: ['places', 'guard-' + h], says: up ? ['It’s awake! It wants a game.', 'It’s got a rule all of its own, and it does it after every single card. It’s the same rule for both of you.', `Get ${low(t.name)} on your side as soon as you can. After that, its rule works for you.`] : ['It’s only asleep. Two things have to happen before it’ll get up.', `One’s to do with ${low(order.name)}. The other’s to do with ${K.name}.`, `Put ${low(order.name)} in the right order, and win the crest from ${K.name}. Then come back and talk to it.`], now: up ? '' : a ? `${order.name}: done. The crest: not yet.` : b ? `The crest: done. ${order.name}: not yet.` : '', at: whereIs('guard:' + h), known: true }); }
  for (const [id, x] of Object.entries(HIDDEN)) if (P.holdOf(id) === h && P.available(s, id) && !s.beat[id]) out.push({ id: 'who:' + id, name: s.met.includes(id) ? PEOPLE[id].name : x.name, pic: s.met.includes(id) ? ['people', id] : ['places', h], says: x.says, now: '', at: x.cave ? whereIs(x.cave) : whereIs(id) });
  for (const [id, m] of Object.entries(MYSTERIES)) { const got = m.clues.filter(c => s.world.clues.includes(c)), rest = m.clues.filter(c => !got.includes(c)), spot = c => { const who = Object.keys(FOLK).find(k => FOLK[k].clue === c); return { who, ...whereIs(who || c) }; }, l = rest.map(spot).filter(x => x.hold === h); if (!got.length || !rest.length || !l.length) continue; const x = l[0];
    out.push({ id: `myst:${id}:${x.who || rest.find(c => whereIs(c)?.hold === h)}`, name: m.name, pic: ['myst', id], says: [`There’s a piece of this somewhere in ${low(H.name)}.`, x.who ? 'It’s something a person knows. They don’t know it’s important.' : x.cave ? 'It’s something to look at, and it isn’t outdoors.' : 'It’s something to look at, and it’s out in the open.', x.who ? `Talk to ${first(FOLK[x.who])}, ${x.place}.` : `Look around ${x.place}${x.cave ? '' : '. Press Look when you’re there'}.`], now: `You have ${got.length} of its ${m.clues.length} pieces.`, at: x }); }
  if (!s.turned.includes(h) && (s.met.includes(k) || P.beatenIn(s, h) >= P.KNOWN)) out.push({ id: 'keeper:' + h, name: 'Beating ' + K.name, pic: ['people', k], says: [KEEPERS[k], H.tip, `These are the cards to expect: ${list([...new Set(K.hands.flat())].map(c => CARD[c].name))}.`], now: s.lostTo[k] ? `You’ve lost to them ${s.lostTo[k] === 1 ? 'once' : s.lostTo[k] === 2 ? 'twice' : s.lostTo[k] + ' times'}. Nobody’s counting. Well, I am.` : '', at: whereIs(k) });
  if (s.tally.won >= FEW && !reflected(s) && weather(s, h).wet >= WET) out.push({ id: 'puddle:' + h, name: 'Something in the puddles', pic: ['places', 'puddle'], says: ['Have you looked at the ground lately? The streets are wet and there’s somebody in there.', 'It’s always a bit late when you’re walking. Stop somewhere wet, out in the open, and let it catch up.', 'It plays your own cards, and it puts each one in the square opposite yours. The middle column hasn’t got an opposite, so save that for when you want it to have to think.'], now: lost(s) ? 'It has beaten you at your own cards. Try a different hand: it’ll be stuck with that one too.' : '' });
  return out;
}
/** Pairs with a history, where you have at least one of the two. The pairs you could try now come first. */
export const pairHints = s => (s.learnt.includes('concord') || s.turned.length ? Object.entries(CONCORDS) : []).filter(([k, c]) => !s.concords.includes(k) && c.pair.some(x => s.owned.includes(x))).map(([k, c]) => {
  const [a, b] = s.owned.includes(c.pair[0]) ? c.pair : [c.pair[1], c.pair[0]], A = CARD[a], B = CARD[b], both = s.owned.includes(b), fam = B.faction === 'none' ? '' : `, one of the ${FACTIONS[B.faction].name}`;
  return { id: 'pair:' + k, name: `${A.name} knows somebody`, pic: ['cards', a], both, says: [`“${c.text}”`, `It’s ${/^[AEIOU]/.test(ELEMENTS[B.element].name) ? 'an' : 'a'} ${ELEMENTS[B.element].name} card${fam}.${both ? ' You’ve already got it.' : ''}`, `It’s ${B.name}. ${both ? `Play the two of them next to each other${s.learnt.includes('concord') ? '' : ', somewhere that has Concords'}, and both get stronger.` : P.whereFrom(b)}`], now: '', at: null };
}).sort((x, y) => y.both - x.both);
/** Every Hold with something in it to be stuck on, the one you are standing in first. */
export const stuckIn = (s, here) => HOLD_ORDER.filter(h => s.visited.includes(h) && h !== 'unwritten' && holdHints(s, h).length).sort((a, b) => (b === here) - (a === here));
export const tipsFor = s => Object.entries(TIPS).map(([name, l]) => [name, l.filter(([, , w]) => !w || s.turned.length >= w.crests)]);

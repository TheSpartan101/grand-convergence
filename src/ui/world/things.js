// What happens when you use something in the world that is not a card match with a known player.
import { G, $, on, esc, cardHTML, sheet, closeSheet, save, toast, scene } from '../core.js';
import * as snd from '../audio.js';
import { reveal } from '../reveal.js';
import * as E from '../encounters.js';
import * as WD from '../../world/index.js';
import * as P from '../../game/progress.js';
import * as J from '../../game/journal.js';
import * as Gr from '../../game/growth.js';
import { ELEMENTS } from '../../engine/constants.js';
import { CARD, CARDS } from '../../data/cards.js';
import { hatch } from '../../engine/breed.js';
import { PEOPLE, HOLDS } from '../../data/world.js';
import { FOLK, QUESTS, LOOKS } from '../../data/folk.js';
import { handWeight } from '../../engine/rules.js';
import { WEIGHT_LIMIT } from '../../engine/constants.js';
import { rng } from '../../engine/rng.js';
import * as Si from '../../game/signs.js';
import * as Mr from '../../game/mirror.js';
import * as Tr from '../../game/trials.js';
import { TRIALS } from '../../data/trials.js';
import { KEPT, hour, when, until } from '../../world/hours.js';
import { SIGNS } from '../../data/signs.js';
import { has } from '../../game/home.js';
import { called } from '../../game/life.js';
import * as Ch from '../../game/choices.js';
import { CHOICES } from '../../data/choices.js';

const PLAIN = [['#c98f66', '#2a1a14', '#5a7a8a', 'none'], ['#8a5a3c', '#1c1210', '#8c5a3a', 'cap'], ['#e2b592', '#8c5a2c', '#5a6a4a', 'scarf']];
export const lookOf = o => (o.k === 'folk' ? FOLK[o.id].look : LOOKS[o.id] || LOOKS[PEOPLE[o.id].face] || LOOKS[o.id.replace(/\d$/, '')] || PLAIN[o.id.length % 3]);
const told = r => (r.shards ? `+${r.shards} shards` : '');
/** Something given to you: shards are a line of news, and a card is a moment of its own. `from` says who it is from. */
export async function gift(g, from = '') { const r = P.reward(G.S, g); save(); if (r.card) await reveal(r.card, { shards: r.shards, from }); else { snd.play('coin'); toast(told(r)); } return r; }
export async function openChest(o, spill = async () => {}) { const f = G.S.world.flags, k = 'chest:' + o.id; if (f[k]) return scene([[null, 'Empty. You check again anyway.']]); f[k] = 1; save(); snd.play('haul'); await spill('chest', '#ffc24a'); await gift(o.give, 'In the chest'); }
/** The one decision a region asks of you. Nothing is settled until a button that says what it does is pressed, and you can come back later. */
export async function decide(hold) {
  const C = CHOICES[hold]; await scene(C.scene);
  sheet(`<h2>${esc(C.ask)}</h2><div class="ways">${Object.entries(C.ways).map(([k, w]) => `<div><h3>${esc(w.act)}</h3><p>${esc(w.means)}</p><button class="btn hot" data-do="decide:${hold}.${k}">${esc(w.act)}</button></div>`).join('')}</div><p class="dim">There is no wrong answer, and no going back on it. Champions’ tables do not change.</p><div class="row"><button class="btn alt" data-do="close">Think about it</button></div>`, { label: C.ask });
}
on({ async decide(a) {
  const [hold, k] = a.split('.'), r = Ch.choose(G.S, hold, k); if (!r) return closeSheet(); P.sweepAch(G.S); save(); closeSheet(); snd.play(k === 'cut' ? 'hush' : 'boost'); G.refresh?.(); await scene(r.way.then); snd.play('concord');
  if (!r.card) return toast('You know this one already. +60 shards'); await reveal(r.card, { note: `${r.way.mark} You will see the difference here from now on.`, button: 'Take it along' });
} });
export async function readLore(o) { if (o.decide && Ch.canChoose(G.S, o.decide)) return decide(o.decide); o = { ...o, text: J.words(G.S, o) }; const c = G.S.world.clues, fresh = !c.includes(o.id); await scene([[null, o.text]]); if (fresh) { c.push(o.id); save(); toast(`Noted in your journal: ${o.name}`); await J.answered(G.S).reduce((p, m) => p.then(() => scene(m.lines.map(([who, t], i) => (i ? [who, t] : [who, t, ['places', 'myst-' + m.id]])))).then(() => gift(m.give || {})), Promise.resolve()); } }
/** Ordered puzzles: a wrong touch puts everything out. */
export async function useNode(o, spill = async () => {}) {
  const w = G.S.world, z = WD.puzzleOf(o.set); if (w.flags['seq:' + o.set]) return scene([[null, 'It stays as you left it.']]);
  const q = (w.seq[o.set] ??= []); if (q.includes(o.i)) return; if (z.order[q.length] !== o.i) { w.seq[o.set] = []; snd.play('hush'); toast(q.length ? 'Everything goes quiet again. That was not the order.' : 'It wakes for a moment, then fades. Not first, then.'); return; }
  q.push(o.i); snd.play('capture', q.length + 1); if (q.length === z.order.length) { w.flags['seq:' + o.set] = 1; await spill('right', z.colors?.[o.i]); await scene([[null, z.done]]); await gift(z.give); }
}
export async function folkTalk(id) {
  const S = G.S, F = FOLK[id], w = S.world, line = J.saying(S, F), q = F.quest && QUESTS[F.quest], st = q && w.quests[F.quest]; w.spoke[id] = 1; if (F.clue && !w.clues.includes(F.clue)) { w.clues.push(F.clue); }
  if (q && st !== 'done') {
    if (P.met(S, q.after) && P.met(S, q.need) && st === 'on') { w.quests[F.quest] = 'done'; save(); await say(F, q.done); await gift(q.give, `${F.name} gives you`); return; }
    if (P.met(S, q.after)) { if (!st) { w.quests[F.quest] = 'on'; save(); await say(F, q.ask); toast(`New in your journal: ${q.name}`); if (P.met(S, q.need)) return folkTalk(id); return; } return say(F, q.ask); }
  }
  if (F.trade && !S.owned.includes(F.trade.get)) { await say(F, line); return tradeSheet(id); } return say(F, line);
}
const say = (F, t) => scene([[null, `${F.name}: ${t}`]]);
function tradeSheet(id) { const S = G.S, F = FOLK[id], t = F.trade, has = S.owned.includes(t.give); sheet(`<h2>Trade with ${esc(F.name)}</h2><div class="row" style="align-items:center;gap:18px;margin:10px 0"><div style="width:130px">${cardHTML(t.give, { plain: true })}<div class="nm">${esc(CARD[t.give].name)}</div></div><h3>for</h3><div style="width:130px">${cardHTML(t.get, { plain: true })}<div class="nm">${esc(CARD[t.get].name)}</div></div></div><p class="dim">${has ? 'You give the card up. It leaves your hands and your collection, though it can be won again.' : `You do not have ${esc(CARD[t.give].name)}. ${esc(P.whereFrom(t.give))}`}</p><div class="row"><button class="btn hot" data-do="tradeGo:${id}" ${has && S.owned.length > 5 ? '' : 'disabled'}>Make the trade</button><button class="btn alt" data-do="close">Not today</button></div>`, { label: 'Trade' }); }
on({ tradeGo(id) { const t = FOLK[id].trade; closeSheet(); if (P.trade(G.S, t)) { save(); snd.play('concord'); toast(`${CARD[t.get].name} joins your collection`); const bad = E.roadProblem(); if (bad) setTimeout(() => toast('Your hand is a card short now. Open Hands to fill it.'), 1800); G.refresh?.(); } } });
export async function inn(o) {
  const S = G.S, live = Object.entries(J.gossipFor(S)).slice(0, 1).map(x => x[1]); await scene([[null, `${o.name}. You take the chair by the window. ${live[0] || 'Nobody has any news, which is news in itself.'}`]]);
  const id = o.area || WD.regionAt(S.world.x, S.world.y); if (KEPT[id]) return scene([[null, id === 'gloamgate' ? 'You ask what time breakfast is. They look at the window, and then at you, quite kindly.' : 'There is nobody here to ask about a room.']]);
  const now = hour(S, id), rest = [['Sleep until morning', 7.5], ['Sit up until the lamps are lit', 19.4], ['Wait for the dead of night', 23.5]].filter(([, h]) => Math.abs(h - now) > 0.75); sheet(`<h2>${esc(o.name)}</h2><p>It is ${when(S, id)}. The chair is comfortable, and there is a bed upstairs with your name on it, spelt wrong.</p><div class="list">${rest.map(([t, h]) => `<button class="btn" data-do="restTo:${h}">${t}</button>`).join('')}<button class="btn alt" data-do="close">Be on your way</button></div>`, { label: o.name });
}
on({ restTo(h) { closeSheet(); until(G.S, +h); save(); snd.play('hush'); G.dial?.(); toast(+h < 12 ? 'You sleep well. Somebody has left tea.' : 'You let the hours go by.'); } });
/** A Vestige met in the open: one match against a hand of its own kind. Win and it comes with you. */
export function meetWild(o) {
  const S = G.S, c = CARD[o.card], R = rng(c.name.length * 77 + S.tally.played), kin = CARDS.filter(x => x.faction === c.faction && x.id !== o.card && x.rarity !== 'legendary'); let hand; for (let k = 0; k < 400; k++) { hand = [o.card, ...R.shuffle(kin).slice(0, 4).map(x => x.id)]; const w = handWeight(hand); if (w <= WEIGHT_LIMIT && w >= 7) break; }
  const level = Math.max(1, Math.min(5, 1 + Math.floor(S.turned.length / 2) + (S.settings.skill || 0))); E.ask(() => ({ road: true, beast: o.card, hold: o.h, title: `A wild Vestige: ${c.name}`, rules: { ...HOLDS[o.h].rules, abilities: true }, board: HOLDS[o.h].board, level, note: `<br>${esc(c.lore)}`, start: () => E.begin({ cfg: { hands: [E.activeHand().slice(), hand], rules: { ...HOLDS[o.h].rules, abilities: true }, board: HOLDS[o.h].board, first: S.tally.played % 2, keep: [S.hands[S.active].keep || null, null] }, moves: [], kind: 'wild', wild: o.card, hold: o.h, resume: 'world', vsName: c.name, vs: 'Wild ' + c.name, ai: { level, style: 'opportunist' } }) }));
}
/** Your own reflection, in the puddle at your feet, with your own five cards. */
export async function lookDown(region) {
  const S = G.S, M = Mr.MIRROR, lines = Mr.won(S) ? M.again : Mr.lost(S) ? M.lost : M.first; await scene(lines.map(t => [null, t]));
  E.ask(() => { const x = Mr.mirrorMatch(S, region); return { road: true, hold: region, title: M.name, rules: x.cfg.rules, level: x.ai.level, law: M, pic: 'puddle', start: () => E.begin(x) }; });
}
/** A guardian, as large as a hill. It sleeps until the region's stones are awake and its crest is yours. */
export async function knock(o) {
  const S = G.S, T = TRIALS[o.hold], m = Tr.mood(S, o.hold), lines = l => scene(l.map(t => [null, t]));
  if (m === 'asleep') return lines([...T.asleep, S.world.flags[T.wake] ? T.needCrest : T.needStones]);
  await lines(m === 'up' ? T.stirs : T.again);
  E.ask(() => { const x = Tr.trialMatch(S, o.hold); return { road: true, beast: T.card, hold: o.hold, title: T.name, rules: T.rules, board: T.board, level: x.ai.level, note: 'A Guardian Trial.', law: T, start: () => E.begin(x) }; });
}
/** A mark left by something. Reading it once puts it in the journal; if you already carry what it likes, it is close by. */
export async function readSign(o) {
  const S = G.S, x = SIGNS[o.card], first = Si.read(S, o.card); await scene([[null, x.text], ...(has(S, o.card) ? [[null, `You know who left this. ${called(S, o.card)} does not look sorry.`]] : Si.shows(S, o.card) ? [[null, 'Something is standing very still, a little way off, watching you read.']] : [[null, x.hint]])]);
  if (first) { save(); snd.play('boost'); toast(`Noted in your journal: ${x.name}. If you get stuck, there’s more in Hints.`); }
}
/** A bloom of motes beside the road, gathered once. */
export function gatherBloom(o) { const n = Gr.gather(G.S, o); save(); snd.play('boost'); toast(`${n} ${ELEMENTS[o.el].name.toLowerCase()} motes`); }
/** Passive discoveries as you walk. */
export function onArrive(S, l) { for (const q of J.autoQuests(S)) { S.world.quests[q.id] = 'done'; gift(q.give); toast(`${q.name}: done. +${q.give.shards} shards`); } void l; void $; }

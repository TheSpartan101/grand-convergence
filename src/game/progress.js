// Progression rules. Pure functions over the save document: no DOM, no timers, fully testable.
import { warm, printed, ancestors, theirChildren } from './nest.js';
import { fusedChild, hatch, isBred, parents, generation } from '../engine/breed.js';
import { earned } from './rank.js';
import { CARD, EVOLUTIONS, CONCORDS } from '../data/cards.js';
import { PEOPLE, HOLDS, SPOILS_BLOCK, ACHIEVEMENTS } from '../data/world.js';
import { CARRIED } from '../data/keepsakes.js';
import { gentle } from './gentle.js';
import { RECIPES, GIFTS, LAST_GIFT } from '../data/growth.js';
import { FOLK } from '../data/folk.js';
import { RARITIES, WEIGHT_LIMIT, rulesIn } from '../engine/constants.js';
import { createMatch, play, winner, score, handWeight, validateHand } from '../engine/rules.js';
import { onward } from '../engine/laws.js';
import { chooseMove } from '../engine/ai.js';
import { rng } from '../engine/rng.js';
import { record, add, called } from './life.js';
import { SIGNS } from '../data/signs.js';
import { readSigns } from './signs.js';
import { TRIALS } from '../data/trials.js';
import { trialWins } from './trials.js';
import { has, residents, tableFor, winBack, HEARTHS } from './home.js';
import { unlocked, lines, tooFine } from './steps.js';
import { taughtAll } from './teach.js';
import { depth, sealUp, write, TOTAL, written } from './kin.js';

const EVOLVED = new Set(Object.values(EVOLUTIONS).flatMap(e => e.into));
export const holdOf = npc => Object.keys(HOLDS).find(h => HOLDS[h].people.includes(npc));
export const isOpen = (s, id) => id === 'unwritten' ? s.turned.length >= 8 : !!(HOLDS[id].open || s.turned.includes(id) || HOLDS[id].near.some(n => s.turned.includes(n)));
export const holdsTurned = s => s.turned.length;
export function available(s, npc) {
  const n = PEOPLE[npc].needs;
  if (!n) return true;
  if (n.beat && !s.beat[n.beat]) return false;
  if (n.holds && s.turned.length < n.holds) return false;
  if (n.evolved && !s.paths[n.evolved]) return false;
  return true;
}
export function needText(npc) { const n = PEOPLE[npc].needs || {}; return n.beat ? `Beat ${PEOPLE[n.beat].name} first` : n.holds ? `Turns up once ${n.holds} Holds are yours` : 'Someone is not here yet'; }

/** The five cards you have played most, trimmed to a legal weight. Used by the First Dealer. */
export function mirrorHand(s) {
  const used = [...s.owned].sort((a, b) => (s.stats[b]?.p || 0) - (s.stats[a]?.p || 0)), out = [];
  for (const c of used) { const left = 4 - out.length; if (out.length < 5 && handWeight([...out, c]) + left <= WEIGHT_LIMIT) out.push(c); }
  return out;
}
/** Which hand an opponent brings. Adaptive ones test their hands against cards they have watched you play. */
export function opponentHand(s, npc, seed = 1) {
  const p = PEOPLE[npc];
  if (p.mirror) return mirrorHand(s);
  if (p.hands.length === 1) return p.hands[0];
  const seen = Object.entries(s.seen[npc] || {}).sort((a, b) => b[1] - a[1]).slice(0, 5).map(x => x[0]);
  if (!p.adaptive || seen.length < 5) return p.hands[(s.beat[npc] || 0) % p.hands.length];
  const R = rng(seed); let best = p.hands[0], top = -1;
  for (const h of p.hands) {
    let w = 0;
    for (let g = 0; g < 8; g++) { let m = createMatch({ hands: [h, seen], rules: HOLDS[holdOf(npc)].rules, first: g % 2 }); while (winner(m) === null) m = play(m, chooseMove(m, { level: 2, seed: R.int(1e9), maxNodes: 4000 })); if (winner(m) === 0) w++; }
    if (w > top) { top = w; best = h; }
  }
  return best;
}
/** What they actually put down: their hand, with a child or two of their own once you have beaten them. */
export function bringing(s, npc) { const p = PEOPLE[npc], h = opponentHand(s, npc, s.tally.played + 1); return p.mirror ? h : theirChildren(h, p.hands.flat(), s.beat[npc] || 0, npc, residents(s, holdOf(npc)).map(r => r.id)); }
/** The table an ordinary player in a region sits at. Champions keep theirs as it is; everyone else plays round whoever lives there. */
export function tableOf(s, npc) { const hid = holdOf(npc) || 'unwritten', H = HOLDS[hid], T = PEOPLE[npc].keeper ? { rules: H.keeperRules || H.rules, board: H.board, lights: [] } : tableFor(s, hid, H.rules, H.board); return { ...T, ...gentle(s.learnt, T.rules, T.board) }; }
export function memoryOf(s, npc) { const m = s.seen[npc] || {}, n = Math.max(1, (s.beat[npc] || 0) + (s.lostTo[npc] || 0)); return Object.fromEntries(Object.entries(m).map(([k, v]) => [k, Math.min(1, v / n)])); }

export function condProblems(cond, cards) {
  const e = [];
  if (cond?.rarity && cards.some(c => CARD[c].rarity !== cond.rarity)) e.push(`This contest allows only ${cond.rarity} cards.`);
  if (cond?.faction && cards.some(c => ![CARD[c].faction, CARD[c].faction2].includes(cond.faction))) e.push('Every card must belong to the named faction.');
  if (cond?.weight && handWeight(cards) > cond.weight) e.push(`This hand weighs ${handWeight(cards)}. The contest allows ${cond.weight}.`);
  if (cond?.plain && cards.some(c => CARD[c].ability)) e.push('This contest allows only cards without abilities.');
  return e;
}
/** The player's difficulty setting shifts how well opponents play, never their cards or their rules. */
const skill = (s, l) => Math.max(1, Math.min(5, l + (s.settings.skill || 0)));
/** Build a match. kind: story | feat | gauntlet | duel | survival | cup | draft | local | puzzle */
export function storyMatch(s, npc, { kind = 'story', level, rules, board, hand, step } = {}) {
  const p = PEOPLE[npc], hid = holdOf(npc) || 'unwritten', H = HOLDS[hid];
  const mine = hand || s.hands[s.active].cards, first = s.opener[npc] ? 1 : 0;
  s.opener[npc] = first ? 0 : 1; // whoever opened last time goes second next time
  const n = kind === 'story' && p.stages ? step || 0 : -1, G = p.stages?.[n], T = kind === 'story' && !rules && !board && !G ? tableOf(s, npc) : null; // some champions are fought in stages; only the last one counts
  return { cfg: { hands: [mine, G ? p.hands[G.hand] : bringing(s, npc)], rules: rules || T?.rules || G?.rules || (p.keeper && H.keeperRules) || H.rules, board: board || T?.board || G?.board || H.board, first, keep: [hand ? null : s.hands[s.active].keep || null, CARRIED[npc] || null] }, moves: [], kind: G && n < p.stages.length - 1 ? 'stage' : kind, npc, hold: hid, step: G ? n : step, ai: { level: skill(s, level || G?.level || Math.min(5, p.level + ((s.beat[npc] || 0) >= 2 ? 1 : 0))), style: p.style, taste: true, memory: memoryOf(s, npc) } };
}

/** Replay a finished match and gather what happened, for both rewards and the record. */
export function digest(m) {
  let st = createMatch(m.cfg); const all = [], perTurn = [];
  for (const mv of m.moves) { const log = [], who = st.turn; st = play(st, mv, log); all.push({ who, mv, log }); if (who === 0) perTurn.push(log.filter(e => e.t === 'capture' && e.to === 0)); }
  const sc = score(st), caps = {}; let tens = 0, chains = 0, deep = 0, one9 = false, biggest = 0, chainInBiggest = false;
  let idAt = {}; const giant = createMatch(m.cfg).cells.findIndex(c => c?.giant); if (giant >= 0) idAt[giant] = 'guardian'; // who lies where, as cards come down and the board moves them about
  for (const { who, mv, log } of all) { idAt[mv.cell] = mv.card; for (const e of log) if (e.t === 'haul') idAt = Object.fromEntries(Object.entries(idAt).map(([i, id]) => [onward(+i), id])); else if (e.t === 'walk') idAt[e.cell] = e.seed ? idAt[e.from] : 'guardian'; else if (e.t === 'capture' && e.to === 0) { caps[idAt[e.by]] = (caps[idAt[e.by]] || 0) + 1; if (e.how === 'ten') { tens++; if (e.at === 1 && e.df === 9) one9 = true; } if (e.depth) { chains++; deep = Math.max(deep, e.depth); } } }
  for (const t of perTurn) if (t.length > biggest) { biggest = t.length; chainInBiggest = t.some(e => e.depth); }
  return { winner: winner(st), score: sc, state: st, caps, tens, chains, deep, one9, biggest, chainInBiggest, concords: st.concords.filter(k => CONCORDS[k]), heart: sc[0] === sc[1], held: st.cells.filter(c => c && c.owner === 0 && !c.giant).map(c => c.id) };
}
const condMet = (c, d) => !(c?.margin && d.score[0] < c.margin) && !(c?.chain && d.chains < c.chain);
export function grant(s, id) { if (has(s, id)) return false; s.owned.push(id); if (!s.known.includes(id)) s.known.push(id); return true; }

/** Children of the fused pairs you brought and still hold whole. */
const keptPairs = st => st.cells.flatMap((c, i) => { if (!c || !(c.mate > i)) return []; const o = st.cells[c.mate]; return c.owner === 0 && o.owner === 0 && c.from === 0 && o.from === 0 ? [fusedChild(c.id, o.id, c.mate - i === 1 ? 1 : 2)].filter(Boolean) : []; });
/** Apply a finished match to the save. Returns what to show on the result screen. */
export function settle(s, m) {
  const d = digest(m), won = d.winner === 0, out = { won, draw: d.winner === -1, score: d.score, heart: d.heart, digest: d, shards: 0, cards: [], notes: [], spoils: [], evolve: [], concords: [], ach: [], turned: null, scenes: [] };
  const mine = m.cfg.hands[0], p = m.npc && PEOPLE[m.npc];
  const friendly = m.kind === 'local' || m.kind === 'puzzle' || m.kind === 'letter';
  s.live = null; out.eggs = friendly ? [] : warm(s); out.kept = friendly || !won || m.kind === 'show' ? [] : keptPairs(d.state).filter(id => !has(s, id) && !s.eggs.some(e => e.id === id) && unlocked(s, 'nest') && generation(id) <= lines(s) && !tooFine(s, hatch(id).rarity));
  const rec = { at: Date.now(), kind: m.kind, vs: m.npc || m.vs || null, won: d.winner, score: d.score, cfg: m.cfg, moves: m.moves };
  if (m.kind !== 'puzzle') s.history = [rec, ...s.history].slice(0, 40);
  if (friendly) return out;
  for (const k of rulesIn(m.cfg.rules, m.cfg.board)) if (!s.learnt.includes(k)) s.learnt.push(k);
  const T = s.tally; T.played++; if (won) { T.won++; T.streak++; T.best = Math.max(T.best, T.streak); } else T.streak = 0;
  for (const v of Object.values(d.caps)) T.captures += v; T.tens += d.tens; T.chains += d.chains;
  const before = Object.fromEntries(mine.map(id => [id, earned(s, id)]));
  for (const id of mine) if (s.owned.includes(id)) { const q = (s.stats[id] ??= { p: 0, w: 0, c: 0, h: 0 }); q.p++; if (won) { q.w++; if (d.held.includes(id) || !m.moves.some(x => x.card === id)) q.h++; } q.c += d.caps[id] || 0; }
  out.learnt = mine.filter(id => s.owned.includes(id)).map(id => [id, 1 + (won ? 2 : 0) + (d.caps[id] || 0)]);
  out.rose = mine.filter(id => s.owned.includes(id) && earned(s, id) > before[id]);
  for (const k of d.concords) if (!s.concords.includes(k)) { s.concords.push(k); out.concords.push(k); }
  if (m.npc) {
    const mem = (s.seen[m.npc] ??= {}); for (const mv of m.moves) if (mine.includes(mv.card)) mem[mv.card] = (mem[mv.card] || 0) + 1;
    if (won) { if (m.kind !== 'stage') s.beat[m.npc] = (s.beat[m.npc] || 0) + 1; } else s.lostTo[m.npc] = (s.lostTo[m.npc] || 0) + 1;
    if (!s.met.includes(m.npc)) s.met.push(m.npc);
  }
  const lv = m.ai?.level || 1;
  out.shards = won ? 12 + lv * 6 : 5;
  if (won && m.kind === 'stage') out.stage = m.step;
  if (won && m.kind === 'story' && p) {
    if (s.beat[m.npc] === 1) out.shards += 20;
    out.spoils = [...new Set([...m.cfg.hands[1]])].filter(c => !has(s, c) && !SPOILS_BLOCK.has(c) && !EVOLVED.has(c));
    if (p.keeper && !s.turned.includes(m.hold)) { s.turned.push(m.hold); out.turned = m.hold; out.shards += 60; if (s.turned.length === 3) out.scenes.push('afterThree'); if (s.turned.length === 8) out.scenes.push('allEight'); }
    if (m.npc === 'wren5' && s.beat.wren5 === 1) out.scenes.push('champion');
    if (m.npc === 'redactor' && s.beat.redactor === 1) out.scenes.push('redactorWin');
    if (m.npc === 'dealer' && !s.ending) out.scenes.push('ending');
  }
  if (m.kind === 'feat' && won) {
    const F = HOLDS[m.hold].feat;
    if (condMet(F.cond, d) && !s.feats.includes(m.hold)) { s.feats.push(m.hold); if (F.card && grant(s, F.card)) out.cards.push(F.card); out.shards += F.shards || 40; out.notes.push(`Feat complete: ${F.name}`); }
    else if (!condMet(F.cond, d)) out.notes.push(`You won, but the feat asks for more: ${F.text}`);
  }
  if (m.kind === 'gauntlet' && won && m.step === 2) { const G = HOLDS[m.hold].gauntlet; if (!s.gauntlets.includes(G.id)) { s.gauntlets.push(G.id); if (grant(s, G.card)) out.cards.push(G.card); out.shards += 80; } out.notes.push(`${G.name} cleared`); }
  if (m.kind === 'wild' && won && m.wild) { if (grant(s, m.wild)) out.cards.push(m.wild); }
  if (m.kind === 'trial' && won && TRIALS[m.trial]) { // the first time, a guardian leaves you its keepsake and its card; after that, your choice of whoever played for it
    const T = TRIALS[m.trial], n = trialWins(s, m.trial); s.world.flags['trial:' + m.trial] = n + 1; out.trial = n + 1;
    if (!n) { out.shards += 60; if (!s.keeps.includes(T.keep)) { s.keeps.push(T.keep); out.keepsake = T.keep; } if (grant(s, T.card)) out.cards.push(T.card); } else out.spoils = T.hand.filter(c => !has(s, c) && !EVOLVED.has(c));
  }
  if (m.kind === 'mirror') { const f = s.world.flags, k = won ? 'mirror' : 'mirrorlost'; f[k] = (f[k] || 0) + 1; if (won) { out.wet = mine.filter(id => s.owned.includes(id) && !s.stats[id].wet); for (const id of out.wet) s.stats[id].wet = 1; } }
  if (m.kind === 'home' && m.home) { const who = called(s, m.home); out.notes.push(won && winBack(s, m.home) ? `${who} is coming with you.` : `${who} stays where it is. It does not seem to hold it against you.`); }
  if (m.kind === 'survival') { if (won) s.survival = Math.max(s.survival, m.step + 1); }
  if (depth(s)) { out.wrote = write(s, [...d.held, ...mine.filter(id => !m.moves.some(x => x.card === id))]); out.sealed = sealUp(s); }
  s.shards += out.shards;
  out.deeds = record(s, m, out);
  for (const id of mine) if (canEvolve(s, id) && !out.evolve.includes(id)) out.evolve.push(id);
  const A = k => { if (!s.ach.includes(k)) { s.ach.push(k); out.ach.push(k); } };
  if (won) { A('first'); if (d.heart) A('heart'); if (d.score[0] >= 9) A('sweep'); if (lv >= 4 && mine.every(c => CARD[c].rarity === 'common')) A('humble'); }
  if (d.one9) A('ten'); if (d.biggest >= 3 && d.chainInBiggest) A('chain3'); if (d.deep >= 3) A('deep');
  if (s.survival >= 5) A('survive5'); if (['wren1', 'wren2', 'wren3', 'wren4'].every(w => s.beat[w])) A('wren'); if (Object.values(s.stats).some(q => q.w >= 12)) A('gilt');
  sweepAch(s).forEach(k => out.ach.push(k));
  return out;
}
/** Achievements that depend on the collection rather than on one match. */
export function sweepAch(s) {
  const got = [], A = (k, ok) => { if (ok && !s.ach.includes(k)) { s.ach.push(k); got.push(k); } };
  A('concord', s.concords.length > 0); A('concordAll', s.concords.length >= Object.keys(CONCORDS).length); A('half', printed(s.known).length >= 50); const kids = s.known.filter(isBred); A('bred', kids.length > 0); A('kin', kids.some(c => hatch(c).born)); A('master', Object.values(s.grow).some(l => l.length >= 4)); A('woken', kids.some(c => hatch(c).ability)); A('line', kids.some(c => generation(c) === 2)); A('blood', kids.some(c => new Set(ancestors(c).map(a => CARD[a].faction)).size >= 4)); A('evolve', Object.keys(s.paths).length > 0);
  A('taught', taughtAll(s)); A('million', written(s) >= 1e6); A('everyone', written(s) >= TOTAL); A('puzzle10', s.puzzles.length >= 10); A('cup', s.cups > 0); A('beside', s.world.flags.mirror > 0); A('end', !!s.ending); A('named', Object.keys(s.names).length > 0); A('home', s.homes.length > 0); A('rosette', Object.values(s.deeds).some(l => l.some(d => d.k === 'rosette'))); A('chose', Object.keys(s.chose).length > 0); A('hearths', HEARTHS.every(h => residents(s, h).length)); const signs = readSigns(s); A('guardian', Object.keys(TRIALS).some(h => trialWins(s, h))); A('sign', signs.some(x => x.state === 'yours')); A('signs', signs.filter(x => x.state === 'yours').length >= Object.keys(SIGNS).length); A('champion', !!s.beat.wren5);
  return got;
}
export function evolution(s, id) { const e = EVOLUTIONS[id]; if (!e || !s.owned.includes(id)) return null; const q = s.stats[id] || { p: 0, w: 0, c: 0, h: 0 }, have = { plays: q.p, wins: q.w, captures: q.c, held: q.h }[e.goal]; return { ...e, have: Math.min(have, e.need), ready: have >= e.need && !s.paths[id], chosen: s.paths[id] || null }; }
export const canEvolve = (s, id) => !!evolution(s, id)?.ready;
export function evolve(s, id, into) { const e = evolution(s, id); if (!e?.ready || !e.into.includes(into)) return false; s.paths[id] = into; grant(s, into); add(s, into, { k: 'grew', from: id, n: s.tally.played }); return true; }
export const OTHER_ROAD = 250;
export function takeOtherRoad(s, id) { const e = evolution(s, id), o = e?.chosen && e.into.find(x => x !== e.chosen); if (!o || has(s, o) || s.shards < OTHER_ROAD || !(s.turned.length >= 8 || s.habits.includes('second'))) return false; s.shards -= OTHER_ROAD; add(s, o, { k: 'grew', from: id, n: s.tally.played }); return grant(s, o); }
export function buy(s, id, price) { if (has(s, id) || s.shards < price) return false; s.shards -= price; return grant(s, id); }

/** Finishes are cosmetic and are earned by playing the card, never bought. */
export const FINISHES = { plain: { name: 'Plate', wins: 0 }, sepia: { name: 'First Print', wins: 4 }, gilt: { name: 'Gilt', wins: 12 }, noct: { name: 'Nocturne', cup: true }, wet: { name: 'Wet Ink', wet: true } };
export const finishOpen = (s, id, f) => f === 'plain' || (f === 'noct' ? !!s.stats[id]?.cup : f === 'wet' ? !!s.stats[id]?.wet : (s.stats[id]?.w || 0) >= FINISHES[f].wins);

export function chooseEnding(s, which) { s.ending ??= which; const c = which === 'write' ? 'ninth' : 'dealer'; if (which === 'write' && !s.turned.includes('unwritten')) s.turned.push('unwritten'); const g = grant(s, c); sweepAch(s); return g ? c : null; }

/** Facts for the card inspector, always computed from live data so they can never go stale. */
/** Pairs that share a history, both of whose cards are yours, and who have never been put side by side. */
export const unmet = s => Object.keys(CONCORDS).filter(k => !s.concords.includes(k) && CONCORDS[k].pair.every(c => s.owned.includes(c)));
export function analyse(id, v = CARD[id].values) {
  const c = CARD[id], D = ['north', 'east', 'south', 'west'], hi = Math.max(...v), lo = Math.min(...v), sum = v.reduce((a, b) => a + b, 0);
  const list = f => v.map((x, i) => (f(x) ? D[i] : null)).filter(Boolean).join(', ').replace(/, (\w+)$/, ' and $1');
  const strong = [], weak = [];
  strong.push(`Hits hard to the ${list(x => x === hi)} (${hi}).`); if (lo <= 3) strong.push(`Its low ${lo} topples ${lo === 2 ? 'an' : 'a'} ${10 - lo} under the Law of Ten.`);
  const corner = [[1, 2, 'top left', 0], [2, 3, 'top right', 2], [0, 1, 'bottom left', 6], [0, 3, 'bottom right', 8]].map(([a, b, n, at]) => [v[a] + v[b], n, at, [[a, v[a]], [b, v[b]]]]).sort((a, b) => b[0] - a[0])[0]; strong.push(`Best corner: ${corner[1]}.`);
  weak.push(`Exposed to the ${list(x => x === lo)}.`); weak.push(`Any ${10 - hi} turns its ${hi} under the Law of Ten.`);
  return { sum, strong, weak, seat: corner[2], inward: corner[3] };
}
/** Where a card can be had, at most three places: what to say of each, a picture to put beside it, and the two lines of it that matter. */
export function sources(id) {
  const one = (t, pic, name = t.replace(/\.$/, ''), sub = '') => [{ t, pic, name, sub }];
  if (isBred(id)) return one(`Bred from ${parents(id).map(c => hatch(c).name).join(' and ')}.`, ['card', parents(id)[0]]);
  if (id === 'ninth' || id === 'dealer') return one('Given at the end of the story.', ['place', 'unwritten']);
  const parent = Object.entries(EVOLUTIONS).find(([, e]) => e.into.includes(id)); if (parent) return one(`A path taken by ${CARD[parent[0]].name}.`, ['card', parent[0]], CARD[parent[0]].name, 'This is one of its two paths');
  if (RECIPES[id]) return one(`Bound at the binder’s bench in ${HOLDS[RECIPES[id].hold].name}, from ${RECIPES[id].from.map(c => CARD[c].name).join(' and ')}.`, ['place', RECIPES[id].hold], `The binder’s bench, ${HOLDS[RECIPES[id].hold].name}`, `Bound from ${RECIPES[id].from.map(c => CARD[c].name).join(' and ')}`);
  if (id === LAST_GIFT.card) return one('Given to someone all eight regions call their own.', ['place', 'all']);
  const gift = Object.keys(GIFTS).find(h => GIFTS[h].card === id); if (gift) return one(`Given by ${PEOPLE[HOLDS[gift].keeper].name} to someone ${HOLDS[gift].name} calls its own.`, ['who', HOLDS[gift].keeper], PEOPLE[HOLDS[gift].keeper].name, `Gives it to someone ${HOLDS[gift].name} calls its own`);
  const out = [], add = (t, pic, name, sub) => out.push({ t, pic, name, sub }); if (SIGNS[id]) { const n = HOLDS[SIGNS[id].hold].name; add(`Leaves a sign in ${n}`, ['place', SIGNS[id].hold], 'It leaves a sign', `In ${n}`); }
  for (const [k, h] of Object.entries(HOLDS)) {
    if (h.feat?.card === id) add(`Feat in ${h.name}`, ['place', k], h.feat.name, `Feat in ${h.name}`); if (h.gauntlet?.card === id) add(`${h.gauntlet.name}, ${h.name}`, ['place', k], h.gauntlet.name, h.name);
    if (h.site?.card === id || h.site?.choices?.some(c => c.card === id)) add(`Something to find in ${h.name}`, ['place', k], 'Something to find', `In ${h.name}`);
    if (!SPOILS_BLOCK.has(id)) for (const p of h.people) if (PEOPLE[p].hands.some(x => x.includes(id))) { const n = PEOPLE[p].secret ? 'someone' : PEOPLE[p].name; add(`Won from ${n} in ${h.name}`, ['who', PEOPLE[p].secret ? '' : p], n[0].toUpperCase() + n.slice(1), `Win it in ${h.name}`); }
    if (h.shop?.stock.includes(id)) add(`${h.shop.name}, ${h.name}`, ['place', k], h.shop.name, h.name);
  }
  for (const [k, F] of Object.entries(FOLK)) if (F.trade?.get === id) add(`Swapped by ${F.name} in ${HOLDS[F.trade.hold].name} for ${CARD[F.trade.give].name}`, ['who', k], F.name, `Would swap it for ${CARD[F.trade.give].name}, in ${HOLDS[F.trade.hold].name}`);
  return out.length ? out.slice(0, 3) : one('One of your first cards.', ['who', 'you']);
}
export const whereFrom = id => sources(id).map(s => s.t.replace(/\.$/, '')).join('. ') + '.';
export { ACHIEVEMENTS, RARITIES, validateHand };

/** How far through the Grand Championship: 0 to 3 finals won, in order. */
export const champ = s => (!s.beat.ansel4 ? 0 : !s.beat.magpie4 ? 1 : !s.beat.wren5 ? 2 : 3);

/** Conditions shared by errands, dialogue and world objects. */
export const beatenIn = (s, h) => HOLDS[h].people.filter(p => s.beat[p] && !PEOPLE[p].keeper).length;
export function met(s, n) {
  if (!n) return true; const w = s.world;
  return !(n.chose && s.chose[n.chose[0]] !== n.chose[1]) && !(n.unless && s.chose[n.unless[0]] === n.unless[1]) && !(n.card && !has(s, n.card)) && !(n.flag && !w.flags[n.flag]) && !(n.not && w.flags[n.not]) && !(n.beat && !s.beat[n.beat]) && !(n.holds && s.turned.length < n.holds) && !(n.turned && !s.turned.includes(n.turned)) && !(n.beatIn && beatenIn(s, n.beatIn[0]) < n.beatIn[1]) && !(n.ending && s.ending !== n.ending) && !(n.gate && !s.gate) && !(n.champ && champ(s) < n.champ && !s.gate) && !(n.quests && Object.values(w.quests).filter(q => q === 'done').length < n.quests) && !(n.clues && !n.clues.every(c => w.clues.includes(c)));
}
/** A Keeper sits down only with someone the region already knows. Older saves that turned the Hold are never locked out. */
export const KNOWN = 3;
export const keeperReady = (s, h) => s.turned.includes(h) || beatenIn(s, h) >= KNOWN;
export function reward(s, g = {}) { const out = { shards: g.shards || 0, card: null }; if (g.card) { if (grant(s, g.card)) out.card = g.card; else out.shards += 40; } s.shards += out.shards; sweepAch(s); return out; }
export function trade(s, t) { if (!s.owned.includes(t.give) || has(s, t.get) || s.owned.length <= 5) return false; s.owned = s.owned.filter(c => c !== t.give); for (const h of s.hands) h.cards = h.cards.filter(c => c !== t.give); grant(s, t.get); return true; }
/** The last card this opponent has seen most often, for dialogue that remembers you. */

// Survival: a stair with somebody living on every landing. The climb is kept in the save until it is lost.
import { CARDS } from '../data/cards.js';
import { ELEMENTS, WEIGHT_LIMIT } from '../engine/constants.js';
import { handWeight } from '../engine/rules.js';
import { STYLES } from '../engine/ai.js';
import { hatch } from '../engine/breed.js';
import { rng } from '../engine/rng.js';

const ALL = { converge: true, chain: true, abilities: true, resonance: true, kinship: true, concord: true, vow: true, fuse: true };
const LAWS = [{ converge: true }, { converge: true, chain: true }, { converge: true, chain: true, abilities: true }, { ...ALL }, { ...ALL, storm: true }, { ...ALL, eclipse: true }, { ...ALL, veiled: true }, { ...ALL, dusk: true, storm: true }];
/** Who lives on each landing, from the bottom: a card, where its feet are in its picture (of 360), what it says the first time you come by, and what it says when you have been all the way round. */
export const RESIDENTS = [
  ['whelp', 302, 'You’re the first one today! Do you want to hear my roar? It’s nearly ready.', 'You again! My roar’s better now. Listen. … Did you hear it?'],
  ['snail', 334, 'I set out for the top in spring. I don’t know which spring.', 'Oh, hello. You passed me. Everybody passes me.'],
  ['kettleknight', 340, 'Nobody passes! Unless they win. I think that’s how it goes.', 'Nobody passes twice! I looked it up this time.'],
  ['mosshog', 330, 'Mind the moss. I’ve only just got it to stay.', 'You trod on the moss last time. I’ve been waiting to bring it up.'],
  ['heron', 344, 'I hold the light up for people. My arm’s tired. Quick game?', 'I kept it lit for you. I had a feeling you’d be back.'],
  ['toad', 327, 'Sit down. Breathe in. Hold it. Lovely. Right, my go.', 'Deep breath in. Oh, that one was mine. I need a lot of them.'],
  ['mantis', 341, 'I wind myself up once a day. I’ve just done it. You’ve picked a bad time.', 'I’ve wound myself up twice today. That’s because of you.'],
  ['pyredrake', 314, 'Did they say I’d be at the top? They tell everyone that. It goes on for ages.', 'You’ve been all the way up? What’s there? No, don’t tell me.'],
  ['papercrow', 319, 'I read your last letter. It was mostly about stairs.', 'I wrote you a letter back. Then I ate it. Sorry.'],
  ['forgotten', 360, 'We’ve met, actually. No, it’s all right. People always say that.', 'You remembered me! Nobody’s ever done that. I still want to win, though.'],
  ['clock', 332, 'You’re late. Or you’re early. I’ve got no hands, so it’s hard to say.', 'Same time as before, is it? I’ll take your word for it.'],
  ['hollowstag', 338, 'It’s quiet up here. I like it quiet.', 'I heard you on the stairs again. I didn’t mind.'],
  ['sphinx', 328, 'I’m not doing riddles today. Just cards.', 'Still no riddles. All right, one. No. Cards.'],
  ['eclipse', 326, 'I ate the lamp on this landing. You can keep yours, I’m full.', 'They put in a new lamp. I ate that as well.'],
  ['colossus', 358, 'The stairs shake when I sit down. Don’t worry, they’ve held so far.', 'I’ve been standing up since you left. I didn’t want to break anything.'],
  ['walker', 353, 'There’s another floor after this. There’s always another floor. After you.', 'I did say. Shall we go round again?'],
].map(([id, foot, first, again]) => ({ id, foot, first, again }));
/** Landings on one storey: the picture shows this many at a time. */
export const STOREY = 8;
/** Where each landing of a storey is in the painted stairwell, which is 300 wide and 360 tall. The painting is built from these same places. */
export const LANDINGS = [[46, 322], [126, 301], [206, 280], [258, 216], [176, 195], [94, 174], [42, 110], [124, 89]];
export const resident = step => { const r = RESIDENTS[step % RESIDENTS.length]; return { id: r.id, foot: r.foot, says: step >= RESIDENTS.length ? r.again : r.first }; };
/** The laws on a landing. Past the eighth, the four hardest sets take turns. */
export const lawsAt = step => LAWS[step < LAWS.length ? step : (step % 4) + 4];
/** The laws that wake here and were asleep on the landing below. */
export const newAt = step => Object.keys(lawsAt(step)).filter(k => !step || !lawsAt(step - 1)[k]);
export const levelAt = step => Math.min(5, 1 + Math.floor(step / 2));

/** A hand that holds one card for certain and weighs what it should. */
function handWith(R, id, limit) { const rest = CARDS.filter(c => c.id !== id); for (let n = 0; ; n++) { const h = [id, ...R.shuffle(rest).slice(0, 4).map(c => c.id)], w = handWeight(h); if (w <= limit && (w >= limit - 1 || n > 4000)) return h; } }
/** What waits on a landing: their five, the board and how they play. Settled when you arrive, so leaving and coming back changes nothing. */
function waiting(step, R) {
  const board = { cells: Array(9).fill(null), walls: [] }; if (lawsAt(step).resonance) for (const i of R.shuffle([0, 1, 2, 3, 5, 6, 7, 8]).slice(0, 2)) board.cells[i] = R.pick(Object.keys(ELEMENTS));
  return { foe: handWith(R, resident(step).id, Math.min(WEIGHT_LIMIT, 6 + step)), board, style: R.pick(Object.keys(STYLES)) };
}
/** Set out from the bottom with these five. */
export const setOut = (s, hand, seed) => (s.stair = { step: 0, hand: hand.slice(0, 5), spoils: null, ...waiting(0, rng(seed)) });
/** The match on the landing you have reached. */
export const stairMatch = s => { const C = s.stair; return { cfg: { hands: [C.hand.slice(), C.foe.slice()], rules: lawsAt(C.step), board: C.board, first: C.step % 2 }, moves: [], kind: 'survival', step: C.step, resume: 'halls', vsName: hatch(C.foe[0]).name, vs: `Survival round ${C.step + 1}`, ai: { level: levelAt(C.step), style: C.style } }; };
/** A landing won: up you go, with the chance to trade for one of the cards you beat. Works from the match itself, so a match begun before climbs were kept carries on. */
export function goUp(s, m, seed) { const step = m.step + 1; return (s.stair = { step, hand: m.cfg.hands[0].slice(), spoils: m.cfg.hands[1].slice(), ...waiting(step, rng(seed)) }); }
/** A match left half-way from before climbs were kept: put its player back on the landing where it is being played. */
export function carryOn(s) { const m = s.live; if (m?.kind !== 'survival' || s.stair?.step === m.step) return; s.stair = { step: m.step, hand: m.cfg.hands[0].slice(), spoils: null, foe: m.cfg.hands[1].slice(), board: m.cfg.board, style: m.ai.style }; }
/** Which of your five could go in exchange for this one without breaking the weight limit. */
export const couldLeave = (C, take) => (C.spoils?.includes(take) && !C.hand.includes(take) ? C.hand.filter(x => handWeight(C.hand.map(y => (y === x ? take : y))) <= WEIGHT_LIMIT) : []);
/** Trade one of your five for one of theirs, for this climb only. Once a landing. */
export function trade(s, take, leave) { const C = s.stair; if (!C || !couldLeave(C, take).includes(leave)) return false; C.hand = C.hand.map(x => (x === leave ? take : x)); C.spoils = null; return true; }
/** A climb read from a file is only trusted if every part of it makes sense. */
export function mendStair(s) {
  const C = s.stair, five = h => Array.isArray(h) && h.length === 5 && new Set(h).size === 5 && h.every(x => typeof x === 'string' && hatch(x));
  const ok = C && typeof C === 'object' && Number.isInteger(C.step) && C.step >= 0 && C.step < 1000 && five(C.hand) && handWeight(C.hand) <= WEIGHT_LIMIT && five(C.foe) && STYLES[C.style] && Array.isArray(C.board?.cells) && C.board.cells.length === 9 && C.board.cells.every(c => c === null || ELEMENTS[c]);
  s.stair = ok ? { step: C.step, hand: C.hand, spoils: five(C.spoils) ? C.spoils : null, foe: C.foe, board: { cells: C.board.cells, walls: [] }, style: C.style } : null;
}

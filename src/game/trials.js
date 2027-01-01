// Guardian Trials: when a guardian can be woken, the match it plays, and what it gives.
import { TRIALS } from '../data/trials.js';

const key = h => 'trial:' + h;
export const trialWins = (s, h) => s.world.flags[key(h)] || 0;
/** 'asleep' until the region's stones are awake and its crest is yours; then 'up' until beaten; then 'rests', and will play again. */
export const mood = (s, h) => (trialWins(s, h) ? 'rests' : s.world.flags[TRIALS[h].wake] && s.turned.includes(h) ? 'up' : 'asleep');
export function trialMatch(s, h) {
  const T = TRIALS[h]; return { cfg: { hands: [s.hands[s.active].cards.slice(), T.hand], rules: T.rules, board: T.board, first: T.first, law: T.law, keep: [s.hands[s.active].keep || null, null] }, moves: [], kind: 'trial', trial: h, hold: h, resume: 'world', vsName: T.name, vs: T.name, ai: { level: Math.max(1, Math.min(5, T.level + (s.settings.skill || 0))), style: 'balanced' } };
}

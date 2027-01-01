// People remember: the card you keep bringing, who is ahead, a close finish. Read from the record, never invented.
import { PEOPLE } from '../data/world.js';
import { MEMORY } from '../data/memory.js';
import { called } from './life.js';
/** Somebody met in several places is still one person, and remembers all of it. */
export const selves = npc => Object.keys(PEOPLE).filter(k => PEOPLE[k].name === PEOPLE[npc].name);
/** The two of you so far. `card` is the one you bring most, if you have brought it more than once and have it with you now. */
export function between(s, npc) {
  const ids = selves(npc), sum = o => ids.reduce((a, k) => a + (o[k] || 0), 0), seen = {}; for (const k of ids) for (const [c, n] of Object.entries(s.seen[k] || {})) seen[c] = (seen[c] || 0) + n;
  return { won: sum(s.beat), lost: sum(s.lostTo), card: Object.entries(seen).filter(([c, n]) => n > 1 && s.hands[s.active]?.cards.includes(c)).sort((a, b) => b[1] - a[1])[0]?.[0] || null, last: s.history.find(h => ids.includes(h.vs)) || null };
}
/** Which of their memories comes to mind: it moves on each time you play. */
export function recallKind(s, npc) {
  const { won, lost, card, last } = between(s, npc), n = won + lost; if (!n) return null; const k = (n + npc.length) % 3;
  if (k === 0 && last && Math.abs(last.score[0] - last.score[1]) <= 1) return 'close'; if (card && (k === 1 || won === lost)) return 'card'; return won > lost ? 'up' : won < lost ? 'down' : null;
}
export function recall(s, npc) {
  const k = MEMORY[npc] && recallKind(s, npc); if (!k) return ''; const t = MEMORY[npc][['card', 'up', 'down', 'close'].indexOf(k)], c = k === 'card' ? called(s, between(s, npc).card) : ''; return t.replaceAll('{c}', npc === 'dealer' ? c.toUpperCase() : c);
}

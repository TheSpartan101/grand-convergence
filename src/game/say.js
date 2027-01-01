// What somebody says, and when. Each line is picked from the record of what the two of you have done, so it is true when it is said, and nobody says the same thing twice running.
import { PEOPLE, HOLDS } from '../data/world.js';
import { between, recall, selves } from './recall.js';
import { called } from './life.js';
const SOON = 10 * 60e3, CLOSE = 2, ROUT = 2, TOOK = 3;
const holdOf = npc => Object.keys(HOLDS).find(h => HOLDS[h].people.includes(npc)), loud = (npc, t) => (npc === 'dealer' ? t.toUpperCase() : t);
/** Hello again. Straight after a match they say so; otherwise it is one of two greetings, turn about. */
export function greeting(s, npc, now = Date.now()) {
  const A = PEOPLE[npc].again, f = s.world.flags, k = 'hi:' + npc, was = f[k], h = s.history[0], fresh = h && selves(npc).includes(h.vs) && now - h.at < SOON && was !== 2;
  return A[(f[k] = fresh ? 2 : was === 0 ? 1 : 0)];
}
/** The news that matters most to them: their own Hold has turned to you. Each of them brings it up once. */
export function aboutTurning(s, npc) { const t = PEOPLE[npc].turned, k = 'news:' + npc; if (!t || s.world.flags[k] || !s.turned.includes(holdOf(npc))) return ''; s.world.flags[k] = 1; return t; }
/** What they remember of your matches, once for each match played rather than every time you say hello. */
export function remembered(s, npc) { const b = between(s, npc), n = b.won + b.lost, k = 'mem:' + npc; if (!n || s.world.flags[k] === n) return ''; const t = recall(s, npc); if (t) s.world.flags[k] = n; return t; }
/** After a match: what they make of how it went. `r` is what settling the match returned, `mine` the hand you brought. '' if they have nothing to add. */
export function afterword(s, npc, r, mine = []) {
  const L = PEOPLE[npc], f = s.world.flags, k = 'after:' + npc; if (!L.lose || r.draw) return '';
  if (r.won && s.beat[npc] === 1) { f[k] = 'first'; return L.lose; }
  const [me, them] = r.score, star = Object.entries(r.digest?.caps || {}).filter(([id, n]) => n >= TOOK && mine.includes(id)).sort((a, b) => b[1] - a[1])[0]?.[0], said = [];
  if (r.won && star) said.push(3); if ((r.won ? them : me) <= ROUT) said.push(2); if (Math.abs(me - them) <= CLOSE) said.push(1); said.push(0);
  const T = r.won ? L.beaten : L.win, side = r.won ? 'b' : 'w', i = said.find(x => f[k] !== side + x); if (i === undefined) { delete f[k]; return ''; }
  f[k] = side + i; return T[i].replaceAll('{c}', star ? loud(npc, called(s, star)) : '');
}

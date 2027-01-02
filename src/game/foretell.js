// What a placement would do, in a form that can be shown and said before it is made. Everything is read from the engine's own account of the turn, and who has what is read from how the turn ends, not from how it starts: a card can be taken and taken back.
import { onward } from '../engine/laws.js';
const PLACE = ['the top left', 'the top', 'the top right', 'the left', 'the middle', 'the right', 'the bottom left', 'the bottom', 'the bottom right'];
/** `log` and `after` are what playing a card on `cell` gave; `me` is who played it. Cells are as the board lies now, before the Hand has turned the edge. */
export function foretell(log, after, cell, me) {
  const first = t => log.findIndex(x => x.t === t), shone = first('beam'), pulled = log.findIndex(x => x.t === 'haul' && x.cell === 4), law = Math.max(shone, pulled, first('weld')), ends = new Map(), took = new Set(); let round = 0, late = [], how = null;
  log.forEach((e, k) => { if (e.t === 'haul') round++; if (e.t !== 'capture') return; const at = onward(e.cell, -round), ev = { ...e, cell: at, law: law >= 0 && k > law }; ends.set(at, e.to); if (ev.law) late = [...late.filter(x => x.cell !== at), ev]; else if (e.to === me && at !== cell) took.add(at); if (at === cell) how = ev; });
  const walks = log.filter(x => x.t === 'walk'), at = log.reduce((i, e) => (e.t === 'haul' ? onward(i) : e.t === 'walk' && e.from === i ? e.cell : i), cell), lost = (after.cells[at]?.owner ?? (how ? how.to : me)) !== me; ends.delete(cell);
  return { me, cell, lost, by: lost ? (how?.law ? 'law' : walks.some(w => w.cell === how?.by) ? 'walk' : 'answer') : '', took: took.size, tens: log.some(x => x.t === 'capture' && x.how === 'ten'), sum: log.find(x => x.t === 'capture' && x.how === 'ten' && !x.depth) ?? null, won: [...ends].filter(q => q[1] === me).map(q => q[0]), gone: [...ends].filter(q => q[1] !== me).map(q => q[0]), round, rest: onward(cell, round), walks, walked: log.filter(x => x.t === 'capture' && walks.some(w => w.cell === x.by)).length, own: walks.length > 0 && !walks.some(w => !w.seed),
    beam: log[shone] ?? null, pulled: pulled >= 0, weld: log[first('weld')] ?? null, fuse: log.find(x => x.t === 'fuse') ?? null, mine: late.filter(x => x.to === me).length, theirs: late.filter(x => x.to !== me).length };
}
/** The same, in a line. `name` is who was played, `nm` names a card, and `ally` is the card fused with. */
export function tell(f, name, nm, ally) {
  const who = f.own ? 'your first card' : 'the Grove', w = f.weld, both = w && nm(w.to), say = [];
  const end = !f.lost ? '' : f.by === 'law' ? (w ? `, but the Forge welds it to ${both} and keeps both` : f.pulled ? ', but the Hand gathers it' : ', but the light falls and takes it') : f.by === 'walk' ? `, but ${who} walks and takes it` : ', but is answered and lost';
  say.push(`${name}: ${ally ? `fuses with ${ally}, ` : ''}${f.took ? `takes ${f.took}${f.tens ? `, by ten${f.sum ? ` (${f.sum.at} + ${f.sum.df} = 10)` : ''}` : ''}` : 'takes nothing now'}${end}.`);
  if (f.walks.length && !f.lost && f.walked) say.push(`Then ${who} walks and takes ${f.walked}.`); if (f.round && f.rest !== f.cell) say.push(`It comes to rest at ${PLACE[f.rest]}.`);
  if (w && !(f.lost && f.by === 'law')) say.push(`Then the Forge welds it to ${both}${w.mixed ? (f.lost ? ', and keeps both' : ', and both are yours') : ''}.`);
  if (!w && (f.mine || (f.theirs && !f.lost))) say.push(`Then ${f.pulled ? 'the Hand' : 'the light'} takes ${[f.mine && `${f.mine} for you`, f.theirs && `${f.theirs} for them`].filter(Boolean).join(' and ')}.`);
  return say.join(' ');
}

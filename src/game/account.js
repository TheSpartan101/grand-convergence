// A match so far, told move by move with the numbers that met. It is played again from its moves, so it can only ever say what the engine really did.
import { createMatch, play } from '../engine/table.js';
import { RING, onward } from '../engine/laws.js';
import { CONCORDS } from '../data/cards.js';
import { hatch } from '../engine/breed.js';

const plain = id => hatch(id).name;
/** [{ card, who, cell, took, notes: [{ kind, text, by, of, at, df }] }], or null if this version cannot read it. `name(id, who)` is what a card is called, and who brought it. */
export function account({ cfg, moves }, name = plain) {
  try {
    let s = createMatch(cfg); const out = [];
    for (const mv of moves) {
      const log = [], who = s.turn, before = s, on = s.cells.map(c => c && { id: c.id, from: c.from }); s = play(s, mv, log);
      const say = k => (on[k] ? name(on[k].id, on[k].from) : 'A card'), notes = [], note = (kind, text, e = {}) => notes.push({ kind, text, by: on[e.by]?.id ?? null, of: on[e.cell]?.id ?? null, at: e.at, df: e.df }); let took = 0;
      for (const e of log) {
        if (e.t === 'place') on[e.cell] = { id: e.card, from: e.owner };
        else if (e.t === 'capture') {
          took++; const chain = e.depth ? 'Chain: ' : '', a = say(e.by), b = say(e.cell);
          if (e.how === 'ten') note(e.depth ? 'chain' : 'converge', `${chain}${a} takes ${b}. ${e.at} and ${e.df} make exactly 10, which takes whatever it touches, even a higher number.`, e);
          else if (e.how === 'seam') note('fuse', `${b} goes too. Two fused cards fall together.`, { ...e, at: undefined });
          else if (e.how === 'weld') note('fuse', `${b} is taken in the weld. The Forge keeps both.`, { ...e, at: undefined });
          else if (e.how === 'riposte') note('abilities', `${a} strikes back, and takes ${b}.`, e);
          else if (e.how === 'level') note('base', `${a} takes ${b}. ${e.at} met ${e.df}, and the Lens lets a common card win a tie.`, e);
          else note(e.depth ? 'chain' : before.rules.eclipse ? 'eclipse' : 'base', `${chain}${a} takes ${b}. ${e.at} ${before.rules.eclipse ? 'is lower than' : 'beats'} ${e.df} where they touch${before.rules.eclipse ? ', and low wins here' : ''}.`, e);
        } else if (e.t === 'shield') note('abilities', `${say(e.cell)} holds. Bulwark stops the first capture, unless it is by ten.`, e);
        else if (e.t === 'ward') note('abilities', `${say(e.cell)} holds. The buckle stops one capture, unless it is by ten.`, e);
        else if (e.t === 'silence') note('abilities', `${say(e.cell)} is silenced. Its ability stops working.`, e);
        else if (e.t === 'turn') note('abilities', `${say(e.cell)} is turned a quarter clockwise, numbers and all.`, e);
        else if (e.t === 'boost') note('abilities', `${say(e.cell)} gains ${e.n || 1} on every side. ${e.why}.`, e);
        else if (e.t === 'burn') note('caldera', `${say(e.cell)} burns on the caldera, and loses 1 on every side.`);
        else if (e.t === 'fuse') note('fuse', e.why ? `The Hot Rivet joins ${say(e.cell)} to ${say(e.by)}: +${e.n} on every side of both.` : `${say(e.cell)} and ${say(e.by)} are on the same side and touch at exactly 10, so they fuse: ${e.n > 0 ? '+1' : '-1'} on every side of both.`, e);
        else if (e.t === 'weld') note('fuse', `The Forge welds ${say(e.cell)} to ${say(e.by)}: +1 on every side of both.`, e);
        else if (e.t === 'kin') note('kinship', `${say(e.cell)} knows ${say(e.by)}, its parent. +1 on every side of both.`, e);
        else if (e.t === 'concord') note('concord', `Concord: ${CONCORDS[e.key].name}. ${say(e.cell)} and ${say(e.by)} each gain 1 on every side.`, e);
        else if (e.t === 'attune') note('resonance', `${say(e.cell)} changes the ground under it to its own element.`);
        else if (e.t === 'flare') note('abilities', `${say(e.cell)} flares up and strikes again.`);
        else if (e.t === 'beam') note('base', e.on.length ? `The light falls on ${e.on.map(say).join(' and ')}.` : 'The light passes over.');
        else if (e.t === 'storm') note('storm', 'The Stormwheel turns. Every card goes round a quarter clockwise.');
        else if (e.t === 'drift') note('drift', 'The ground drifts.');
        else if (e.t === 'walk') { note('base', `${say(e.from)} walks one cell.`); on[e.cell] = on[e.from]; on[e.from] = null; }
        else if (e.t === 'haul') { note('base', 'The edge of the board goes round by one cell.'); const was = on.slice(); for (const i of RING) on[onward(i)] = was[i]; }
      }
      out.push({ card: mv.card, who, cell: mv.cell, took, notes });
    }
    return out;
  } catch { return null; }
}

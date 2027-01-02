// Homecoming on the page: choosing where a card goes to live, calling on it, and playing to have it back.
import { G, on, esc, asset, land, papered, cardHTML, sheet, closeSheet, save, toast, scene } from '../core.js';
import { view } from '../choosing.js';
import * as snd from '../audio.js';
import * as E from '../encounters.js';
import * as H from '../../game/home.js';
import * as P from '../../game/progress.js';
import { called, deedsOf } from '../../game/life.js';
import { hatch } from '../../engine/breed.js';
import { ELEMENTS } from '../../engine/constants.js';
import { HOLDS } from '../../data/world.js';
import { SETTLES, VISITS } from '../../data/hearths.js';

const say = (t, n) => t.replaceAll('{n}', n);
/** Where shall it live? Every region you have been to, as a picture, with who is there already. */
function choose(id) {
  const S = G.S, n = esc(called(S, id)), kin = H.roots(id), el = ELEMENTS[hatch(id).element].name;
  sheet(`${view(land(Object.keys(HOLDS).find(h => HOLDS[h].faction === hatch(id).faction && h !== 'unwritten')), `A home for ${called(S, id)}`)}<div class="aside moving"><div>${cardHTML(id, { plain: true })}</div><div class="onpaper" ${papered('sheet-card')}><p>It leaves your collection and your hands, and goes to live in a place you know.</p><ul><li>Ordinary tables there gain a square of ${esc(el)}, good for either side.</li><li>People talk about it, and some will breed from it.</li><li>It gathers ${esc(el.toLowerCase())} motes for you while you play.</li><li>You can visit. To have it back, you must win against it.</li></ul></div></div>
  <div class="homes">${H.HEARTHS.filter(h => S.visited.includes(h)).map(h => { const l = H.residents(S, h), bad = H.sendProblem(S, id, h); return `<button data-do="settle:${id}:${h}" ${bad ? 'disabled' : ''} style="background-image:linear-gradient(#0c061400 35%,#120a18f0),url(${asset('places', h)})"><b>${esc(HOLDS[h].name)}</b><span>${bad ? esc(bad) : kin.includes(h) ? 'Its own kind come from here' : l.length ? `${l.map(r => esc(called(S, r.id))).join(' and ')} ${l.length > 1 ? 'live' : 'lives'} here` : 'Nobody of yours lives here yet'}</span></button>`; }).join('')}</div><p><button class="btn alt" data-do="close">Keep it with you</button></p>`, { wide: true, label: 'Choose a home' });
}
/** Calling on someone who lives here: a line, what they have gathered, and the chance to play for them. */
export async function callOn(o) {
  const S = G.S, c = hatch(o.id), n = called(S, o.id), home = H.homeOf(S, o.id); if (!home) return; const V = VISITS[c.element]; await scene([[null, say(V[(S.tally.played + home.n) % V.length], n)]]);
  const got = H.collect(S, o.id), since = S.tally.played - home.n; if (got) { save(); snd.play('boost'); }
  sheet(`${E.facing(null, home.hold, '', o.id)}<h2>${esc(n)}</h2><div class="moving"><div class="onpaper" ${papered('sheet-card')}><p class="dim">Lives in ${esc(HOLDS[home.hold].name)}${since ? `, ${since} ${since === 1 ? 'match' : 'matches'} now` : ''}.</p>${got ? `<p class="gold"><b>It has put something by for you: ${got.n} ${esc(ELEMENTS[got.el].name.toLowerCase())} ${got.n > 1 ? 'motes' : 'mote'}.</b></p>` : '<p>It has nothing for you yet. Play a few matches and call again.</p>'}<section class="life"><ul>${deedsOf(S, o.id).slice(0, 4).map(t => `<li>${esc(t)}</li>`).join('')}</ul></section></div></div>
  <div class="row" style="margin-top:14px"><button class="btn alt" data-do="close">Leave it be</button><button class="btn" data-do="winHome:${o.id}">Ask it to come with you</button></div>`, { label: n });
}
/** It will come if you win. Losing costs nothing but the asking. */
function playFor(id) {
  const S = G.S, home = H.homeOf(S, id), c = hatch(id), n = called(S, id); if (!home) return; const hold = home.hold, hand = H.handOf(id, S.tally.played + n.length * 31), T = H.tableFor(S, hold, { ...HOLDS[hold].rules, abilities: true }, HOLDS[hold].board), level = Math.max(1, Math.min(5, 1 + Math.floor(S.turned.length / 2) + (S.settings.skill || 0)));
  E.ask(() => ({ road: true, beast: id, hold, title: `${n} would like to see`, rules: T.rules, board: T.board, level, note: '<br>If you win, it comes with you. If you lose, it stays, and you can ask again.', start: () => E.begin({ cfg: { hands: [E.activeHand().slice(), hand], rules: T.rules, board: T.board, first: S.tally.played % 2, keep: [S.hands[S.active].keep || null, null] }, moves: [], kind: 'home', home: id, hold, resume: 'world', vsName: n, vs: c.name, ai: { level, style: 'opportunist' } }) })); void P;
}
on({
  homeFor: id => choose(id), winHome(id) { closeSheet(); playFor(id); },
  async settle(a) {
    const at = a.lastIndexOf(':'), id = a.slice(0, at), hold = a.slice(at + 1), S = G.S, n = called(S, id), was = S.hands[S.active].cards.includes(id); if (!H.sendHome(S, id, hold)) return;
    P.sweepAch(S); save(); closeSheet(); snd.play('concord'); await scene([[null, say(SETTLES[hold], n)]]); toast(was ? `${n} has a home. Your hand is a card short now.` : `${n} lives in ${HOLDS[hold].name} now.`); G.refresh?.();
  },
});

// Everything that can happen between the player and the world: talking, shops, sites, feats, results, choices.
// Screens and the overworld both call these; none of them know where they were opened from.
import { risen, HOMES } from './reveal.js';
import { G, $, on, esc, asset, land, cardHTML, caption, nameField, sheet, closeSheet, save, toast, scene, setInspectExtra, inspect, faceOf, rulesHTML, medalsWon, keepPic } from './core.js';
import { faceHTML } from './faces.js';
import { isBred, hatch } from '../engine/breed.js';
import { addEgg } from '../game/nest.js';
import { opening, room } from '../game/steps.js';
import { openedHTML, showMe } from './primer.js';
import { countUp, wroteHTML, wroteStrip } from './kinparts.js';
import { worthHTML } from './worth.js';
import { record } from '../game/day.js';
import { written } from '../game/kin.js';
import { family } from './family.js';
import { openMatch, endTable } from './match.js'; import { curtain } from './deal.js';
import { bondWon, knows } from './bonds.js';
import { grownFor, numbers } from '../game/rank.js';
import { rankHTML, roseHTML, learnHTML } from './ranks.js';
import { askTurning } from './think.js';
import * as snd from './audio.js';
import { CARD, EVOLUTIONS } from '../data/cards.js';
import { PEOPLE, HOLDS, SCENES, ACHIEVEMENTS } from '../data/world.js';
import { RULES, TERRAIN, WEIGHT_LIMIT, rulesIn } from '../engine/constants.js';
import { handWeight, validateHand } from '../engine/rules.js';
import * as P from '../game/progress.js';
import { CRESTS } from '../data/folk.js';
import { KEEPSAKES, CARRIED } from '../data/keepsakes.js';
import * as Ch from '../game/choices.js';
import * as Say from '../game/say.js';
import { TRIALS } from '../data/trials.js'; import { MIRROR } from '../game/mirror.js';
import { crestPic } from './world/crest.js'; import { comeAlive } from './world/squares.js';
import { pass, MATCH } from '../world/hours.js';
import { ELEMENT, glyph } from './glyphs.js';
import { ELEMENTS } from '../engine/constants.js';
import * as Gr from '../game/growth.js';
import { homeOf, residents, mention, sendProblem } from '../game/home.js';
import { TALK, TABLES, CHILD } from '../data/hearths.js';
import { rename, nick, called, deedsOf, deedText } from '../game/life.js';


let back = () => G.go('world'); export const setBack = f => (back = f); export const goBack = () => { endTable(); closeSheet(); save(); back(); };
export const levelText = l => ['', 'Novice', 'Steady', 'Sharp', 'Expert', 'Master'][l] || 'Master';
export const rulesOf = h => rulesHTML(HOLDS[h].rules, HOLDS[h].board, RULES, TERRAIN);
export const activeHand = () => G.S.hands[G.S.active].cards;
export const handProblem = () => validateHand(activeHand(), { owned: G.S.owned })[0];
/** The same, for a match on the road, where a keepsake comes too. */
export const roadProblem = () => Gr.handIssues(G.S, G.S.hands[G.S.active])[0];
export const keepTag = (k, who) => (k ? `<div class="kept small">${keepPic(k)}<p><b class="gold">${esc(who)} the ${esc(KEEPSAKES[k].name)}.</b> ${esc(KEEPSAKES[k].text)}</p></div>` : '');
export const mote = (el, n) => `<span class="tag el ${el}" title="${ELEMENTS[el].name}">${glyph(ELEMENT, el)} ${n}</span>`;
/** The two players face to face, with the place behind them. Heads a challenge, a visit and a result. */
export const facing = (npc, hold, mid = '', card = null, won = null) => `<div class="facing" style="background-image:linear-gradient(#0c061400 45%,#2f1d36),url(${land(hold)})" aria-hidden="true">${faceHTML('you', { mood: won === null ? '' : won ? 'glad' : 'cross' })}${mid}${npc ? faceHTML(faceOf(npc), { cls: npc === 'you' ? 'z wet' : 'z', mood: won === null ? '' : won ? 'cross' : 'glad' }) : card ? `<span class="fc">${cardHTML(card, { plain: true })}</span>` : faceHTML('stranger', { cls: 'z' })}</div>`;
/** The table in small, as it will be laid: its board, any cell that starts with an element or special ground, and any cards already down. */
export const area = i => `grid-area:${Math.floor(i / 3) + 1}/${(i % 3) + 1}`, laid = (hold, b, down = []) => (down.length || b?.cells?.some(Boolean) || b?.walls?.length ? `<figure class="laid" aria-hidden="true" style="background-image:url(${asset('table', 'board-' + (HOLDS[hold] ? hold : 'title'))})">${b.cells.map((g, i) => `<i class="${down[i] ? 'o' + down[i].owner : ''}" style="${area(i)}${down[i] ? `;background-image:url(${asset('cards', down[i].id)})` : g ? `;background-image:url(${asset('table', 'tile-' + g)})` : ''}"></i>`).join('')}${(b.walls || []).map(w => [Math.min(...w), Math.max(...w)]).map(([a, c]) => `<b class="${c - a === 3 ? 'flat' : ''}" style="${area(a)}"></b>`).join('')}</figure>` : '');
const miniHand = (h, k = 'a') => `<div class="five felted" style="border-image-source:url(${asset('table', 'hud-tray-' + k)})">${h.map(c => cardHTML(c, { el: 'button', attrs: `data-do="inspectAny:${c}"`, plain: true })).join('')}</div>`;

/** A champion's match has more than one board: the stages in order, and which of them is next. */
const steps = (npc, n) => `<ol class="steps">${PEOPLE[npc].stages.map((s, i) => `<li class="${i < n ? 'won' : i === n ? 'now' : ''}" ${i === n ? 'aria-current="step"' : ''}>${laid(P.holdOf(npc), s.board || HOLDS[P.holdOf(npc)].board) || '<figure class="laid"></figure>'}<b>${esc(s.name)}</b><small>${i < n ? 'Won' : i === n ? 'Next' : 'After that'}</small></li>`).join('')}</ol>`;
/** What a match left behind besides its score. */
const gains = r => `${learnHTML(r.learnt)}${roseHTML(r.rose)}${r.concords.map(bondWon).join('')}${medalsWon(r.ach)}`;
/** How a match ended, on its ribbon. */
const ribbon = (t, won) => `<div class="banner ${won ? '' : 'low'}" style="--r:url(${asset('table', won ? 'hud-won' : 'hud-lost')})"><h1>${esc(t)}</h1></div>`;
const purse = r => `<p class="takings"><span><b>${r.score[0]} to ${r.score[1]}</b>${r.heart ? ', decided by the heart' : ''}</span><span class="gold"><img src="${asset('table', 'hud-shard')}" alt="">+${r.shards} shards</span>${r.mote ? mote(r.mote, '+1') : ''}</p>`;
const tally = r => `<span class="tally"><b class="${r.won ? 'up' : ''}">${r.score[0]}</b><b class="foe ${r.won || r.draw ? '' : 'up'}">${r.score[1]}</b></span>`;

/** What a champion is playing you for. */
const stake = (npc, road) => { const h = npc && road && PEOPLE[npc].keeper && P.holdOf(npc); return h && CRESTS[h] && !G.S.turned.includes(h) ? `<div class="stake">${crestPic(h)}<p>Win, and the <b>${esc(CRESTS[h])}</b> is yours.</p></div>` : ''; };
/** Ask before a match: rules, hand, start. */
export function confirmMatch({ title, npc, rules, board, level, problems = [], start, note = '', road = false, foe = null, keep = null, beast = null, hold = null, law = null, line = null, pic = '' }) {
  const S = G.S, issue = road ? roadProblem() : handProblem(), bad = issue ? [issue, ...problems] : problems, mine = S.hands[S.active].keep;
  const staged = npc && road && PEOPLE[npc].stages && !S.turned.includes(P.holdOf(npc)), terms = `<div class="terms"><div>${rulesHTML(rules, board, RULES, TERRAIN, S.learnt, showMe)}</div>${staged ? '' : laid(hold || P.holdOf(npc), board)}</div>`, fresh = rulesIn(rules, board).some(k => !S.learnt.includes(k)); // new rules come before your hand, known ones after it
  G.pending = start;
  sheet(`${law ? `<div class="facing vast" style="background-image:linear-gradient(#0c061400 62%,#2f1d36),url(${asset('places', pic || 'guard-' + hold)})" aria-hidden="true"></div>` : facing(npc, hold || P.holdOf(npc), '<b class="versus">vs</b>', beast)}<div><div><h2>${esc(title)}</h2><p class="dim">${npc ? esc(PEOPLE[npc].title) + '. ' : ''}${level ? levelText(level) + ' play.' : ''} ${note}</p></div></div>
    ${stake(npc, road)}${staged ? steps(npc, 0) : ''}${line ? `<div class="folk line">${line.foes.map((f, i) => `<figure class="${i < line.at ? 'won' : i === line.at ? 'now' : 'met'}"><img src="${asset('people', faceOf(f))}" alt=""><figcaption>${esc(PEOPLE[f].name)}<small>${i < line.at ? 'Beaten' : i === line.at ? 'Now' : 'Waiting'}</small></figcaption></figure>`).join('')}</div>` : ''}${law ? `<div class="lawbox"><h3>${esc(law.lawName)}</h3><p>${esc(law.lawText)}</p></div>` : ''}${fresh ? terms : ''}${keepTag(keep, 'They carry')}${foe ? `<h3 style="margin-top:12px">What they will bring</h3>${miniHand(foe, 'z')}` : ''}${road && npc && Gr.habit(S, 'word') ? `<div class="row" style="margin-top:12px"><h3>Who opens</h3><div class="chips"><button class="${S.opener[npc] ? '' : 'on'}" data-do="opens:${npc}:0">You</button><button class="${S.opener[npc] ? 'on' : ''}" data-do="opens:${npc}:1">They do</button></div></div>` : ''}<div class="row yours"><h3>Your hand</h3><select id="hsel" aria-label="Choose a hand">${S.hands.map((h, i) => `<option value="${i}" ${i === S.active ? 'selected' : ''}>${esc(h.name)} (${road ? Gr.loadWeight(h) : handWeight(h.cards)} of ${WEIGHT_LIMIT})</option>`).join('')}</select><button class="btn alt sm" data-do="toHands" aria-label="Edit hands">Edit</button></div>
    ${miniHand(activeHand())}${road ? keepTag(mine, 'You carry') : ''}${fresh ? '' : terms}${bad.length ? `<p class="gold">${bad.map(esc).join(' ')}</p>` : ''}<div class="row" style="margin-top:16px"><button class="btn hot" data-do="startMatch" ${bad.length ? 'disabled' : ''}>Deal</button><button class="btn alt" data-do="close">Not now</button></div>`, { label: title });
  G.reask = () => confirmMatch(G.lastAsk()); $('#hsel').onchange = e => { S.active = +e.target.value; save(); G.reask(); };
}
/** `make` rebuilds the question, so changing hands re-checks every condition. */
export function ask(make) { G.lastAsk = make; confirmMatch(make()); }
on({ opens(a) { const [n, v] = a.split(':'); G.S.opener[n] = +v; save(); G.reask(); }, stageLeave() { closeSheet(); goBack(); }, startMatch() { const f = G.pending; closeSheet(); f(); }, toHands() { closeSheet(); G.go('hands'); } });

/** Play a story-side match and then show its outcome. */
/** New matches are played by the rules as they stand now. */
export const modern = m => {
  if (m.moves.length) return m; if (m.cfg.rules?.concord) m.cfg = { ...m.cfg, rules: { ...m.cfg.rules, concord: 2 } };
  if (!['draft', 'book', 'local', 'day', 'mirror'].includes(m.kind)) { const grown = grownFor(G.S, m.cfg.hands[0], m.cfg.hands[1], m.ai?.level); if (grown) m.cfg = { ...m.cfg, grown }; } return m; // drafted cards are nobody's yet, the book's ten and the day's table are lent, and a friend beside you plays with the same cards as you
};
export function begin(m, after) { modern(m); save(); curtain(() => openMatch(m, (mm, how) => conclude(mm, how, after))); }
export async function conclude(m, how, after) {
  const S = G.S;
  if (how === 'away') { S.live ??= { ...m, onEnd: undefined }; save(); return goBack(); }
  if (how === 'forfeit') { if (m.kind === 'day') record(S, m, true); S.live = null; S.tally.played++; S.tally.streak = 0; if (m.npc) S.lostTo[m.npc] = (S.lostTo[m.npc] || 0) + 1; save(); after?.({ won: false, forfeit: true }, m); return goBack(); }
  pass(S, MATCH); const r = P.settle(S, m); if (m.kind === 'day') record(S, m); if (r.won && m.npc && ['story', 'feat', 'gauntlet'].includes(m.kind)) r.mote = Gr.winMote(S, m.npc); r.level = Gr.risen(S); save(); if (m.npc && PEOPLE[m.npc]) { const L = PEOPLE[m.npc]; const word = ['story', 'feat'].includes(m.kind) && Say.afterword(S, m.npc, r, m.cfg.hands[0]); if (word) { save(); await scene([[m.npc, word]]); } }
  if (m.kind === 'stage' && r.won) { await stageOn(m, r); return; }
  if (m.kind === 'trial') { const T = TRIALS[m.trial]; await scene((r.trial === 1 ? T.won : r.won ? T.wonAgain : T.lost).map(t => [null, t])); }
  if (m.kind === 'mirror' && !r.draw) await scene((r.won ? (S.world.flags.mirror > 1 ? MIRROR.wonAgain : MIRROR.won) : MIRROR.beaten).map(t => [null, t]));
  showResult(m, r, after);
}
/** Between the stages of a champion's match: their word, then a breath to change hands, then the next stage. */
async function stageOn(m, r) {
  const st = PEOPLE[m.npc].stages; G.onClose = null; endTable(); await scene([[m.npc, st[m.step + 1].line]]);
  stageSheet(m.npc, m.step + 1, r, `${ribbon(`${st[m.step].name}: won`, true)}${purse(r)}${gains(r)}${r.level ? levelNote() : ''}`);
}
/** Offer one stage of a champion's match. Losing it offers the same stage again; only walking away starts from the first. */
function stageSheet(npc, n, r = null, head = '') {
  const st = PEOPLE[npc].stages, h = P.holdOf(npc), H = HOLDS[h]; G.pending = () => begin(Object.assign(P.storyMatch(G.S, npc, { step: n }), { again: () => (G.S.turned.includes(h) ? challenge(npc) : stageSheet(npc, n)) }));
  sheet(`${facing(npc, h, r ? tally(r) : '<b class="versus">vs</b>')}${head}${steps(npc, n)}<h2>${esc(st[n].name)}</h2><p>Stage ${n + 1} of ${st.length}. The rules change; your hand can too.</p>${rulesHTML(st[n].rules || H.keeperRules || H.rules, st[n].board || H.board, RULES, TERRAIN, G.S.learnt)}${keepTag(CARRIED[npc], 'They carry')}<div class="row" style="margin:14px 0 8px"><h3>Your hand</h3><select id="ssel" aria-label="Choose a hand">${G.S.hands.map((x, i) => `<option value="${i}" ${i === G.S.active ? 'selected' : ''} ${Gr.handIssues(G.S, x).length ? 'disabled' : ''}>${esc(x.name)} (${Gr.loadWeight(x)} of ${WEIGHT_LIMIT})</option>`).join('')}</select></div><div id="shand">${miniHand(activeHand())}</div><div class="row" style="margin-top:16px"><button class="btn hot" data-do="startMatch">Deal</button><button class="btn alt" data-do="stageLeave">Leave it there</button></div>`, { hold: true, label: 'Next stage' });
  $('#ssel').onchange = e => { G.S.active = +e.target.value; save(); $('#shand').innerHTML = miniHand(activeHand()); };
}
/** After two losses to a Keeper, say plainly what their board rewards. */
const tip = m => { const t = m.npc && PEOPLE[m.npc]?.keeper && (G.S.lostTo[m.npc] || 0) >= 2 && !G.S.beat[m.npc] && HOLDS[m.hold]?.tip; return t ? `<p><b class="gold">Worth trying.</b> ${esc(t)}</p>` : ''; };
const levelNote = () => { const t = Gr.traveller(G.S); return `<p class="mid"><b class="gold">Renown ${t.level}: ${esc(t.rank)}.</b> You have ${t.points} ${t.points === 1 ? 'habit' : 'habits'} to choose. Open the journal and look under You.</p>`; };
/** Say so when renown rises away from the table. */
export function announce() { if (Gr.risen(G.S)) { const t = Gr.traveller(G.S); save(); setTimeout(() => toast(`Renown ${t.level}: ${t.rank}. A new habit is waiting in your journal, under You.`), 900); } }
const S_room = () => G.S.eggs.length < room(G.S);
on({ keepEgg(id, t) { const r = G.result?.r; if (!r?.kept?.includes(id)) return; r.kept = r.kept.filter(x => x !== id); if (!addEgg(G.S, id)) return toast('There is no room in the nest.'); save(); snd.play('concord'); t.disabled = true; t.textContent = 'In the nest'; } });
/** A card that has just become yours, in its own light, on the page after a match. */
const won = (id, after) => risen(id, { sky: land(HOMES[CARD[id].faction]), cls: 'reveal inset', after });
function showResult(m, r, after) {
  G.result = { m, r, after }; const again = m.again, now = opening(G.S); if (now.length) save();
  sheet(`${facing(m.npc || m.face, m.hold, tally(r), m.home || m.wild || (m.trial ? TRIALS[m.trial].card : null), r.draw ? null : !!r.won)}${m.kind === 'day' ? worthHTML(m) : ''}${ribbon(m.trial && r.won ? 'The Guardian lies down' : r.won ? 'The board is yours' : r.draw ? 'No one holds it' : 'The board turns away', r.won)}${purse(r)}${r.level ? levelNote() : ''}
    ${r.turned ? `<div class="prize"><div class="alive" role="img" aria-label="${esc(HOLDS[r.turned].name)}, in colour on the map now"><div class="square"></div>${crestPic(r.turned)}</div><div><h2>${esc(CRESTS[r.turned] || HOLDS[r.turned].name)}</h2><p>${esc(HOLDS[r.turned].turned || '')}</p><p><b>The roads beyond ${esc(HOLDS[r.turned].name)} are open.</b> ${{ 1: 'It is your first of eight.', 8: 'You have all eight.' }[G.S.turned.length] || `You have ${G.S.turned.length} of the eight.`}</p><p><button class="btn alt sm" data-do="hum" data-quiet="1">Hear its note join the tune</button></p></div></div>` : ''}${openedHTML(now)}${m.kind === 'book' ? wroteHTML(r, written(G.S)) : ''}<div id="spoil">${r.spoils.length ? `<div class="offered"><h3>Choose one to keep</h3><p class="dim">${esc(PEOPLE[m.npc].name)} slides their hand across the table.</p></div><div class="tray offer n${r.spoils.length}" style="border-image-source:url(${asset('table', 'board-tray')})">${r.spoils.map(c => `<div>${cardHTML(c, { el: 'button', attrs: `data-do="spoil:${c}"` })}<div class="nm">${esc(CARD[c].name)}</div></div>`).join('')}</div>` : ''}</div>${r.notes.map(n => `<p>${esc(n)}</p>`).join('')}${r.keepsake ? `<div class="kept new">${keepPic(r.keepsake)}<div><h3>${esc(KEEPSAKES[r.keepsake].name)}, a keepsake</h3><p>${esc(KEEPSAKES[r.keepsake].text)}</p><p class="dim">Carry it with a hand from the Hands page. It weighs ${KEEPSAKES[r.keepsake].weight || 'nothing'}.</p></div></div>` : ''}${gains(r)}
    ${r.wet?.length ? `<div id="inked"><h3>${r.wet.length > 1 ? 'These may' : 'This one may'} wear Wet Ink now</h3><div class="five">${r.wet.map(c => cardHTML(c, { el: 'button', attrs: `data-do="inspect:${c}"`, cls: 'fin-wet' })).join('')}</div><p><button class="btn alt sm" data-do="wearWet">Wear it now</button></p></div>` : ''}
    ${r.cards.length ? `<h3>A new Vestige</h3>${r.cards.map(c => won(c, `<h3>${esc(CARD[c].name)}</h3><p><em>${esc(CARD[c].lore)}</em></p><p><button class="btn alt sm" data-do="inspect:${c}">Look closer</button></p>`)).join('')}` : ''}
    ${r.kept?.length ? `<div id="kept"><h3>${r.kept.length > 1 ? 'Your fused pairs held' : 'Your fused pair held'}</h3>${S_room() ? `<p class="dim">${r.kept.length > 1 ? 'Each has' : 'It has'} left an egg, free of charge. It hatches after two more matches, or four for a second generation.</p><div class="kin">${r.kept.map(c => `<div>${cardHTML(c, { veil: true, plain: true })}<button class="btn sm" style="width:100%;margin-top:6px" data-do="keepEgg:${c}">Keep it</button></div>`).join('')}</div>` : '<p class="dim">There is an egg here, and nowhere to put it: every nest you have is full.</p>'}</div>` : ''}${r.eggs?.length ? `<p class="gold"><b>${r.eggs.length > 1 ? 'Two or more eggs are' : 'An egg is'} ready to hatch.</b> <button class="btn sm" data-do="go:nest">Go to the nest</button></p>` : ''}${r.won ? '' : tip(m)}${deedsHTML(r.deeds)}${m.kind === 'book' ? '' : wroteStrip(r, written(G.S))}
    <div id="turnp"></div><div class="row mid"><button class="btn" data-do="resultDone" ${r.spoils.length ? 'disabled id="rd"' : ''}>${r.spoils.length ? 'Choose a card first' : 'Continue'}</button>${again ? `<button class="btn alt" data-do="again" ${r.spoils.length ? 'disabled id="ra"' : ''}>Play again</button>` : ''}<button class="btn alt" data-do="turning">Where did it turn?</button></div>`, { hold: true, label: 'Result' }); if (r.turned) comeAlive($('.alive .square'), r.turned); countUp($('.wrote .count'));
}
on({
  wearWet(_, t) { for (const c of G.result?.r.wet || []) G.S.finish[c] = 'wet'; save(); snd.play('concord'); t.parentNode.textContent = 'Done. They’ll drip a bit. You can change it on each card.'; },
  spoil(id) { const S = G.S; if (!G.result?.r.spoils.includes(id)) return; P.grant(S, id); G.result.r.spoils = []; save(); snd.play('concord'); $('#spoil').innerHTML = won(id, `<h3>${esc(CARD[id].name)} is yours</h3><p><em>${esc(CARD[id].lore)}</em></p>`); $('#spoil').scrollIntoView({ block: 'nearest', behavior: S.settings.motion ? 'smooth' : 'auto' }); for (const q of ['#rd', '#ra']) if ($(q)) $(q).disabled = false; if ($('#rd')) $('#rd').textContent = 'Continue'; },
  async turning(_, t) {
    t.disabled = true; const box = $('#turnp'); box.innerHTML = '<p class="dim">Replaying the end of the match.</p>'; const { m } = G.result; let x; try { x = await askTurning(m.cfg, m.moves); } catch { x = null; } if (!box.isConnected) return;
    if (!x) box.innerHTML = '<p>This one is too tangled to solve exactly.</p>';
    else if (x.none) box.innerHTML = `<p>${G.result.r.won ? 'You kept it won all the way through the last six cells.' : 'By the last six cells no move could have saved it. Look to the opening.'}</p>`;
    else { const same = x.played.card === x.better.card && x.played.cell === x.better.cell, pos = ['top left', 'top centre', 'top right', 'middle left', 'the heart', 'middle right', 'bottom left', 'bottom centre', 'bottom right']; box.innerHTML = same || G.result.r.won ? `<p>With ${m.moves.length - x.index} cards left to play, ${esc(CARD[x.better.card].name)} at ${pos[x.better.cell]} was a winning move${same ? ', and you found it' : ''}.</p>` : `<p><b class="gold">The turning point.</b> With ${m.moves.length - x.index} cards left you were winning. You played ${esc(CARD[x.played.card].name)} at ${pos[x.played.cell]}. ${esc(CARD[x.better.card].name)} at ${pos[x.better.cell]} would have held it.</p>`; }
  },
  async resultDone() { const { m, r, after } = G.result; closeSheet(); for (const e of r.evolve) await evolveSheet(e); for (const s of r.scenes) if (s !== 'ending') await once(s); if (r.scenes.includes('ending')) await endingSheet(); save(); if (after?.(r, m) === true) return; goBack(); },
  async again() { const { m, r } = G.result; closeSheet(); for (const e of r.evolve) await evolveSheet(e); for (const s of r.scenes) await once(s); m.again(); },
});
export async function once(id) { if (G.S.scenes.includes(id)) return; G.S.scenes.push(id); save(); await scene(SCENES[id]); }

export function evolveSheet(id) {
  return new Promise(done => {
    const e = EVOLUTIONS[id]; G.evo = { id, done };
    sheet(`<h2>${esc(CARD[id].name)} is ready to change</h2><p>${esc(e.prompt)}</p><div class="cards big" style="justify-content:start">${e.into.map((x, i) => `<div>${cardHTML(x)}<div class="nm">${esc(CARD[x].name)}</div><button class="btn sm" style="width:100%;margin-top:8px" data-do="evolve:${x}">${esc(e.paths[i])}</button></div>`).join('')}</div><p class="dim">Neither path is stronger. The choice is for keeps, though much later there may be a way to walk the other road. You keep ${esc(CARD[id].name)} either way.</p><button class="btn alt sm" data-do="evolveLater">Not yet</button>`, { hold: true, label: 'Choose a path' });
  });
}
on({ evolve(x) { const { id, done } = G.evo; P.evolve(G.S, id, x); P.sweepAch(G.S); save(); snd.play('concord'); closeSheet(); toast(`${CARD[x].name} joins your collection`); done(); }, evolveLater() { closeSheet(); G.evo.done(); }, evoOpen(id) { closeSheet(); evolveSheet(id).then(() => G.refresh?.()); } });
export async function endingSheet() {
  await scene(SCENES.ending);
  await new Promise(done => { G.endDone = done; sheet(`<div class="penned"><img src="${asset('table', 'plate-pen')}" alt="A pen lying across a square of blank paper. Its shadow falls two ways: a city on one side, an empty chair and a hat on the other."><div><h2>What will you write?</h2><p>This choice stands. The other card can be won later by arguing the other side with the Dealer.</p><div class="row"><button class="btn" data-do="end:write">Write the Ninth Hold back</button><button class="btn alt" data-do="end:hide">Put down the pen, take the chair</button></div></div></div>`, { hold: true, label: 'Ending' }); });
}
on({ async end(w) { closeSheet(); const c = P.chooseEnding(G.S, w); save(); snd.hum([1, 2, 3, 4, 5, 6, 7, 8, 9]); /* the missing note, at last */ await scene(SCENES[w === 'write' ? 'endWrite' : 'endHide']); if (c) toast(`${CARD[c].name} joins your collection`); G.endDone(); } });

/** Talk to someone: greeting first time, then offer a match, gossip and their other business. */
export async function talk(npc, opts = {}) {
  const S = G.S, L = PEOPLE[npc], first = !S.met.includes(npc), hello = first ? L.intro : Say.greeting(S, npc); if (first) S.met.push(npc);
  const more = first ? '' : Ch.remark(S, P.holdOf(npc), npc) || Say.aboutTurning(S, npc) || neighbours(npc) || Say.remembered(S, npc); save(); // one thing at a time: the newest, and the rest will keep
  await scene([[npc, hello], ...(more ? [[npc, more]] : [])]);
  if (opts.direct) return challenge(npc);
  if (L.keeper) for (let g; (g = Gr.giftFrom(S, P.holdOf(npc)));) { await scene([[npc, g.text]]); Gr.acceptGift(S, g); P.sweepAch(S); save(); snd.play('concord'); toast(g.keep ? `${KEEPSAKES[g.keep].name}: a keepsake. Put it in a hand to carry it.` : `${CARD[g.card].name} joins your collection`); }
  if (L.keeper && !P.keeperReady(S, P.holdOf(npc))) { const need = P.KNOWN - P.beatenIn(S, P.holdOf(npc)); return scene([[npc, `Not yet. Beat ${need} more of our players first, then come and find me.`]]); }
  const won = S.beat[npc] || 0, lost = S.lostTo[npc] || 0, h = P.holdOf(npc), H = HOLDS[h], shop = H?.shop?.keeper === npc, feat = H?.feat?.vs === npc && won, g = H?.gauntlet && npc === 'sable' && won;
  sheet(`${facing(npc, h)}<div><div><h2>${esc(L.name)}</h2><p class="dim">${esc(L.title)}. ${levelText(L.level)} player.</p>${won + lost ? `<p>You have won ${won} and lost ${lost}.</p>` : ''}</div></div>
    <div class="list" style="margin-top:12px"><button class="btn hot" data-do="challenge:${npc}">Play a match</button>${feat ? `<button class="btn" data-do="feat:${h}">Attempt the feat: ${esc(H.feat.name)}${S.feats.includes(h) ? ' (done)' : ''}</button>` : ''}${g ? `<button class="btn" data-do="gauntlet:${h}">${esc(H.gauntlet.name)}${S.gauntlets.includes(H.gauntlet.id) ? ' (cleared)' : ''}</button>` : ''}${shop ? `<button class="btn" data-do="shop:${h}">See what is for sale</button>` : ''}${L.gossip ? `<button class="btn alt" data-do="gossip:${npc}">Ask for news</button>` : ''}${L.keeper && S.turned.includes(h) ? `<button class="btn alt" data-do="testimony:${h}">Hear their testimony</button>` : ''}<button class="btn alt" data-do="close">Take your leave</button></div>`, { label: L.name });
}
/** What someone says about a creature of yours that has come to live nearby. Each of them mentions each creature once. */
function neighbours(npc) {
  const S = G.S, h = P.holdOf(npc); if (!h || npc === 'tacet' || npc === 'dealer' || !residents(S, h).length) return ''; const m = mention(S, h, npc); if (!m) return '';
  const k = [...npc + m.id].reduce((a, c) => a + c.charCodeAt(0), 0), theirs = !PEOPLE[npc].keeper && P.bringing(S, npc).some(c => c.includes(m.id) && c !== m.id), L = k % 3 === 0 && !PEOPLE[npc].keeper ? TABLES : TALK; return (theirs ? CHILD : L[k % L.length]).replaceAll('{n}', m.name);
}
export function challenge(npc) { ask(() => { const L = PEOPLE[npc], h = P.holdOf(npc) || 'unwritten', H = HOLDS[h]; const Q = L.stages?.[0]; return { road: true, keep: CARRIED[npc], foe: Gr.habit(G.S, 'scout') ? (Q ? L.hands[Q.hand] : P.opponentHand(G.S, npc, G.S.tally.played + 1)) : null, title: L.name, npc, rules: Q?.rules || (L.keeper && H.keeperRules) || H.rules, board: Q?.board || H.board, level: L.level, note: Q ? `<br><b class="gold">A match in ${L.stages.length} stages. This is the first: ${esc(Q.name)}.</b>` : '', start: () => begin(Object.assign(P.storyMatch(G.S, npc), { again: () => challenge(npc) })) }; }); }
export function feat(h) { const F = HOLDS[h].feat; ask(() => ({ road: true, keep: CARRIED[F.vs], title: F.name, npc: F.vs, rules: HOLDS[h].keeperRules || HOLDS[h].rules, board: HOLDS[h].board, level: F.level, note: `<br><b class="gold">${esc(F.text)}</b>`, problems: P.condProblems(F.cond, activeHand()), start: () => begin(Object.assign(P.storyMatch(G.S, F.vs, { kind: 'feat', level: F.level }), { again: () => feat(h) })) })); }
export function gauntlet(h, step = 0) { const g = HOLDS[h].gauntlet, npc = g.foes[step]; ask(() => ({ road: true, keep: CARRIED[npc], title: `${g.name}, match ${step + 1} of 3`, line: { foes: g.foes, at: step }, hold: h, npc, rules: HOLDS[h].rules, board: HOLDS[h].board, level: 3 + (step > 1 ? 1 : 0), note: esc(g.text), start: () => { const m = P.storyMatch(G.S, npc, { kind: 'gauntlet', rules: HOLDS[h].rules, board: HOLDS[h].board, level: 3 + (step > 1 ? 1 : 0), step }); m.hold = h; begin(m, r => { if (r.won && step < 2) { gauntlet(h, step + 1); G.onClose = () => { G.onClose = null; if (!$('.match') || !$('.ov')) goBack(); }; return true; } }); } })); }
export async function site(h) {
  const S = G.S, s = HOLDS[h].site; if (S.sites[s.id]) return scene([[null, 'Nothing more here. You leave it the way you found it, more or less.']]);
  if (s.after && !S.beat[s.after]) return scene([[null, s.text], [null, 'There is nothing to go on yet. Someone nearby must know what is missing.']]);
  await scene([[null, s.text]]);
  if (s.needsCard) { if (S.owned.includes(s.needsCard)) return siteDone(h, s.then, s.card); return scene([[null, s.wrong]]); }
  const o = s.answer ? s.answer.options.map((x, i) => [x, i]) : s.choices.map((c, i) => [c.label, i]);
  sheet(`<h2>${esc(s.name)}</h2><p>${esc(s.answer?.ask || 'What do you do?')}</p><div class="row">${o.map(([t, i]) => `<button class="btn" data-do="siteGo:${h}:${i}">${esc(t)}</button>`).join('')}</div>`, { label: s.name });
}
async function siteDone(h, text, card) { const S = G.S; await scene([[null, text]]); S.sites[HOLDS[h].site.id] = true; const isNew = P.grant(S, card); if (!isNew) S.shards += 60; P.sweepAch(S); save(); snd.play('concord'); toast(isNew ? `${CARD[card].name} joins your collection` : 'You already know this one. +60 shards'); G.refresh?.(); }
export function shop(h) { const S = G.S, s = HOLDS[h].shop; sheet(`<header class="sign" style="background-image:linear-gradient(90deg,#1c0f22f0,#1c0f2266 60%,#1c0f2200),url(${asset('places', h)})"><div><h2>${esc(s.name)}</h2><p>Every card is on view and sold once. No packs, no chance.</p></div><b>${S.shards} shards</b></header><div class="cards">${s.stock.map(c => { const p = Gr.price(S, c), own = S.owned.includes(c); return `<div>${cardHTML(c, { el: 'button', attrs: `data-do="inspectAny:${c}"`, plain: true })}<div class="nm">${esc(CARD[c].name)}</div><button class="btn sm" style="width:100%;margin-top:6px" data-do="buy:${h}:${c}" ${own || S.shards < p ? 'disabled' : ''}>${own ? 'Owned' : p + ' shards'}</button></div>`; }).join('')}</div>`, { wide: true, label: s.name }); }
/** The door in the middle of the map. */
export async function gate() {
  if (G.S.gate) return true;
  await scene([[null, 'A door, standing by itself. Where the lock should be there is a dial, from one to nine.']]);
  sheet(`<h2>The door in the middle of the map</h2><p>Every Keeper gave you a number. The door wants the one nobody gave you.</p><div class="row">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button class="btn" data-do="gateTry:${n}">${n}</button>`).join('')}</div>`, { label: 'The door' }); return false;
}
on({
  talk: n => talk(n), challenge: n => { closeSheet(); challenge(n); }, feat: h => feat(h), gauntlet: h => gauntlet(h), site: h => site(h), shop: h => shop(h), buy(a) { const [h, c] = a.split(':'); if (P.buy(G.S, c, Gr.price(G.S, c))) { P.sweepAch(G.S); save(); snd.play('coin'); shop(h); } },
  async gossip(n) { closeSheet(); await scene([[n, PEOPLE[n].gossip]]); }, async testimony(h) { closeSheet(); await scene([[HOLDS[h].keeper, HOLDS[h].testimony]]); },
  siteGo(a) { const [h, i] = a.split(':'), s = HOLDS[h].site; closeSheet(); if (s.answer) return +i === s.answer.right ? siteDone(h, s.then, s.card) : scene([[null, s.wrong]]); const c = s.choices[+i]; return c.card ? siteDone(h, c.then, c.card) : scene([[null, c.then]]); },
  async gateTry(n) { closeSheet(); if (n !== '5') { snd.play('hush'); return scene([[null, `The dial turns to ${n}, considers it, and turns itself back.`]]); } snd.play('concord'); G.S.gate = true; save(); await scene(SCENES.gateRight); G.refresh?.(); G.onGate?.(); },
});
/** What it has done with you, and what you call it. */
const lifeHTML = id => { const l = deedsOf(G.S, id); return `<section class="life">${nameField(id, 'insp')}${l.length ? `<h3>What it has done</h3><ul>${l.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : '<p class="dim">Nothing to its name yet. Take it to a table.</p>'}</section>`; };
on({ nameSet(id, t) {
  const box = t.closest('.naming'), had = nick(G.S, id); if (!box || !rename(G.S, id, box.querySelector('input').value)) return; const now = nick(G.S, id), got = P.sweepAch(G.S); save();
  if (now !== had) snd.play(now ? 'concord' : 'hush'); if (got.length) toast(`Achievement: ${got.map(a => ACHIEVEMENTS[a].name).join(', ')}`); if (box.dataset.where === 'insp') { G.refresh?.(); return inspect(id); } if (now) box.innerHTML = `<b class="gold">${esc(now)} it is.</b>`;
} });
/** New lines in your cards' histories, with the chance to name one that has just earned it. */
const deedsHTML = l => { if (!l?.length) return ''; const big = { turn: 4, many: 3, close: 3, nine: 3, pair: 2, first: 1 }, all = l.slice().sort((a, b) => big[b[1].k] - big[a[1].k]), best = all.filter(([id], i) => all.findIndex(x => x[0] === id) === i), show = best.slice(0, G.S.tally.played > 1 ? 3 : 1), ask = show.find(([id]) => !nick(G.S, id)); return `<section class="life"><h3>They will remember this</h3><ul class="deeds">${show.map(([id, d]) => `<li><span aria-hidden="true">${cardHTML(id, { plain: true })}</span><span><b class="gold">${esc(called(G.S, id))}.</b> ${esc(deedText(G.S, d))}</span></li>`).join('')}</ul>${all.length > show.length ? `<p class="dim">And ${all.length - show.length} more, in your cards’ own pages.</p>` : ''}${ask ? `<div class="row"><span>Give ${esc(hatch(ask[0]).name)} a name?</span>${nameField(ask[0])}</div>` : ''}</section>`; };
// Extra detail for the inspector: how the card has served you, where it is found, how it changes.
setInspectExtra((id, hidden) => {
  if (hidden) return `Not yet found. ${P.whereFrom(id)}`;
  const S = G.S, own0 = S.owned.includes(id), q = S.stats[id], a = P.analyse(id, own0 ? numbers(S, id) : undefined), e = P.evolution(S, id), own = S.owned.includes(id), home = homeOf(S, id), no = own && sendProblem(S, id);
  const other = e?.chosen && e.into.find(x => x !== e.chosen), f = Object.entries(P.FINISHES);
  return `${home ? `<p class="gold"><b>Lives in ${esc(HOLDS[home.hold].name)}.</b> Visit it there. Win a match against it and it comes back with you.</p>` : ''}${own ? rankHTML(id) : ''}${own || home ? lifeHTML(id) : ''}${knows(S, id)}<div class="cols" style="gap:4px 20px"><div><h3>Strengths</h3><ul>${a.strong.map(x => `<li>${x}</li>`).join('')}</ul></div><div><h3>Weaknesses</h3><ul>${a.weak.map(x => `<li>${x}</li>`).join('')}</ul></div></div><p class="dim">${esc(P.whereFrom(id))}</p>
  ${own ? `<p>${q ? `Played ${q.p}, won ${q.w}, captured ${q.c} with its own edges.` : 'You have not played this card yet.'}</p><div class="chips">${f.map(([k, v]) => { const ok = P.finishOpen(S, id, k); return `<button class="${(S.finish[id] || 'plain') === k ? 'on' : ''}" ${ok ? '' : 'disabled style="opacity:.5"'} data-do="finish:${id}:${k}">${v.name}${ok ? '' : v.cup ? ' (win the Cup with it)' : v.wet ? ' (beat your reflection with it)' : ` (${v.wins} wins)`}</button>`; }).join('')}</div>` : ''}
  ${own ? `<p class="row"><button class="btn alt sm" data-do="homeFor:${id}" ${no ? 'disabled' : ''}>Find it a home</button><span class="dim small">${no ? esc(no) : 'It would leave your hands and live in a region you know.'}</span></p>` : ''}${isBred(id) ? family(id, own) : own ? `<p><button class="btn alt sm" data-do="pairWith:${id}">Breed this card</button></p>` : ''}${e && own ? `<h3 style="margin-top:12px">Two paths</h3>${e.chosen ? `<p>You chose ${esc(CARD[e.chosen].name)}.</p>${S.owned.includes(other) ? '' : S.turned.length >= 8 || Gr.habit(S, 'second') ? `<button class="btn sm" data-do="road:${id}" ${S.shards < P.OTHER_ROAD ? 'disabled' : ''}>Walk the other road, ${P.OTHER_ROAD} shards</button>` : ''}` : `<p>${esc(e.ask)}: ${e.have} of ${e.need}</p><div class="meter"><i style="width:${100 * e.have / e.need}%"></i></div>${e.ready ? `<button class="btn sm" style="margin-top:8px" data-do="evoOpen:${id}">Choose its path</button>` : ''}`}` : ''}`;
});
on({ finish(a) { const [id, f] = a.split(':'); if (!P.finishOpen(G.S, id, f)) return; G.S.finish[id] = f; save(); inspect(id); G.refresh?.(); }, road(id) { if (P.takeOtherRoad(G.S, id)) { save(); snd.play('concord'); inspect(id); G.refresh?.(); } } });
/** A binder's bench: two bindings each, known only there. */
export function bench(h) {
  const S = G.S, own = Object.keys(ELEMENTS).filter(e => S.motes[e]); const side = (id, how, tag) => `<figure class="${how}">${cardHTML(id, { el: 'button', attrs: `data-do="inspectAny:${id}"`, plain: true })}<figcaption>${tag}</figcaption></figure>`;
  sheet(`<header class="sign" style="background-image:linear-gradient(90deg,#1c0f22f0,#1c0f2270 60%,#1c0f2220),url(${asset('cards', 'weaver')})"><div><h2>The binder’s bench</h2><p>Two cards laid edge to edge, a little of what holds the world together, and a third card where they meet. You keep the first two.</p></div></header><p class="row">${own.map(e => mote(e, S.motes[e])).join('') || '<span class="dim">You have no motes yet. Look for blooms beside the road, and win matches.</span>'}<span class="gold"><b>${S.shards} shards</b></span></p>
  <div class="binds">${Gr.recipesAt(h).map(id => { const r = Gr.recipe(S, id); return `<article class="${r.done ? 'done' : ''}"><div class="edge">${r.cards.map(c => side(c.id, c.have ? '' : 'lack', c.have ? 'Yours' : 'Not yours yet')).join('')}<i aria-hidden="true"></i>${side(id, 'out', r.done ? 'Bound' : 'Where they meet')}</div><h3>${esc(CARD[id].name)}</h3><p>${r.cards.map(c => esc(CARD[c.id].name)).join(' and ')}</p>${r.done ? '' : `<p class="row cost">${r.motes.map(m => mote(m.el, m.have >= m.need ? m.need : `${m.have} of ${m.need}`)).join('')}<span>${r.shards} shards</span></p><button class="btn ${r.ready ? 'hot' : ''}" data-do="bind:${h}:${id}" ${r.ready ? '' : 'disabled'}>Bind it</button>`}</article>`; }).join('')}</div>`, { wide: true, label: 'Binder’s bench' });
}
on({ bind(a) { const [h, id] = a.split(':'); if (!Gr.bind(G.S, id)) return; P.sweepAch(G.S); save(); snd.play('concord'); toast(`${CARD[id].name} joins your collection`); bench(h); announce(); } });

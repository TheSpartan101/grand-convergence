// The day's table: what is laid today, what you scored, and the board of scores.
import { behind, G, $, on, esc, asset, papered, cardHTML, sheet, closeSheet, save, toast, faceOf, rulesHTML } from './core.js';
import { register, bar, app } from './screens.js';
import * as E from './encounters.js';
import * as snd from './audio.js';
import { askFollow } from './think.js';
import { inMatch, endTable } from './match.js';
import { num } from './kinparts.js';
import { tally } from './worth.js';
import { RULES, TERRAIN } from '../engine/constants.js';
import { PEOPLE } from '../data/world.js';
import * as D from '../game/day.js';
import { far, farBox, farWall, farLook, onFar, siteBox } from './far.js';

const now = () => D.dayAt(Date.now()), dayName = d => D.WEEKDAYS[D.weekday(d)], dated = d => new Date(Date.UTC(2027, 0, d)).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });
const wait = () => { const m = Math.ceil(D.untilNext(Date.now()) / 6e4), h = Math.floor(m / 60); return h ? `${h} ${h > 1 ? 'hours' : 'hour'}` : `${m} ${m > 1 ? 'minutes' : 'minute'}`; };
/** What the people of the Ninefold scored, worked out a match at a time while the page is open, and kept until it is closed. */
const guests = {}; let busy = false;
async function seatGuests() {
  if (busy) return; busy = true; try {
    for (;;) {
      const days = G.at === 'day' && !inMatch() ? [now(), ...(G.dayTab === 'week' ? D.weekTo(now()) : [])] : [], next = days.flatMap(d => D.GUESTS.map(g => [d, g])).find(([d, g]) => guests[g]?.[d] === undefined); if (!next) return;
      const [d, g] = next, T = D.tableOf(d), L = PEOPLE[g], moves = await askFollow(T.cfg, { level: L.level, style: L.style, seed: 1 + D.GUESTS.indexOf(g) * 97 + d, maxNodes: 6000 }, T.ai, T.seed); (guests[g] ??= {})[d] = D.points({ cfg: T.cfg, moves }).total; wall();
    }
  } finally { busy = false; }
}
const face = r => asset('people', r.kind === 'you' ? 'you' : r.kind === 'guest' ? faceOf(r.who) : 'stranger');
function wall() {
  const e = $('#wall'); if (!e) return; if (G.dayTab === 'world') return farWall(); const S = G.S, t = now(), week = G.dayTab === 'week', days = week ? D.weekTo(t) : [t], rows = D.standings(S, days, guests), here = new Set(rows.filter(r => r.kind === 'guest').map(r => r.who)), still = D.GUESTS.filter(g => !here.has(g)).length, mine = rows.some(r => r.kind === 'you');
  e.innerHTML = rows.map(r => `<li class="by-${r.kind}"><b class="nth">${r.place}</b><img src="${face(r)}" alt=""><span><b>${esc(r.name)}</b><small>${[r.kind === 'you' ? 'You' : r.kind === 'friend' ? 'Friend' : PEOPLE[r.who].title, week ? `${r.days} ${r.days > 1 ? 'tables' : 'table'}` : ''].filter(Boolean).map(esc).join(', ')}</small></span><b class="pts">${num(r.points)}</b></li>`).join('') + (mine ? '' : `<li class="by-you unplayed"><b class="nth"></b><img src="${asset('people', 'you')}" alt=""><span><b>${esc(D.tidy(S.daily.name) || 'You')}</b><small>Not played yet</small></span><b class="pts"></b></li>`);
  $('#still').textContent = still ? `${still} of the Ninefold’s own ${still > 1 ? 'are' : 'is'} still playing.` : '';
}
/** My first go at a table, replayed so that what it was worth can be read line by line. */
async function breakdown(d, moves) { try { const T = D.tableOf(d), p = D.points({ cfg: T.cfg, moves: await askFollow(T.cfg, D.long(d, moves), T.ai, T.seed) }), e = $('#worth'); if (e && p.total === G.S.daily.mine[d]?.[1]) e.innerHTML = tally(p); } catch { /* played by another version of the game: the score stands, without its sum */ } }
function dayScreen() {
  const S = G.S, t = now(), T = D.tableOf(t), go = S.daily.mine[t], on = S.live?.kind === 'day', host = PEOPLE[T.host], friends = Object.keys(S.daily.friends), run = D.running(S, t); snd.music('cup'); E.setBack(() => G.go('day')); G.at = 'day'; G.seeAll = T.cfg.hands.flat(); G.dayTab ??= 'today'; if (!far && G.dayTab === 'world') G.dayTab = 'today';
  app().innerHTML = `<div ${behind('halls')}>${bar('halls')}<div class="wrap"><header class="sign hall dial" style="background-image:linear-gradient(90deg,#1c0f22f0 30%,#1c0f2280 70%,#1c0f2226),url(${asset('table', 'room-day')})"><div><h1>The Day’s Table</h1><p>One table a day, and the same five cards for everyone who sits down at it. Your first go is the one that counts.</p></div><img src="${asset('cuts', 'sandclerk')}" alt=""></header>
    <div class="dayset"><section class="todays posted onpaper" ${papered('sheet-notice')}><h2>${dayName(t)}: ${T.name}</h2><p class="dim">${T.text} The next one is laid in ${wait()}.</p>
      ${go ? `<div class="scored"><b class="big">${num(go[1])}</b><span>${go[0] ? 'Your score today' : 'You gave today’s match up'}</span></div><div id="worth"></div><div class="row">${go[0] ? '<button class="btn hot" data-do="dayCopy">Copy my score to send</button>' : ''}<button class="btn alt" data-do="${on ? 'dayBack' : 'dayPlay:again'}">${on ? 'Back to the match' : 'Play it again for practice'}</button></div>${farBox()}`
      : `<div class="row"><button class="btn hot" data-do="${on ? 'dayBack' : 'dayPlay'}">${on ? 'Back to the match' : 'Play today’s table'}</button></div>`}
      <div class="across"><img src="${asset('people', faceOf(T.host))}" alt=""><p><b>${esc(host.name)}</b> sits across from you. ${T.cfg.first ? 'They play first.' : 'You play first.'}</p>${E.laid('unwritten', T.cfg.board) || ''}</div>
      <h3 class="same">Everyone plays these five</h3><div class="five">${T.cfg.hands[0].map(c => cardHTML(c, { el: 'button', attrs: `data-do="inspectAny:${c}"`, plain: true })).join('')}</div>${rulesHTML(T.cfg.rules, T.cfg.board, RULES, TERRAIN, S.learnt)}</section>
    <section class="names framed" ${papered('sheet-board')}><h2>The board</h2><div class="chips" role="group" aria-label="Which scores">${[['today', 'Today'], ['week', 'This week'], ...(far ? [['world', 'The world']] : [])].map(([k, n]) => `<button class="${G.dayTab === k ? 'on' : ''}" aria-pressed="${G.dayTab === k}" data-do="dayTab:${k}">${n}</button>`).join('')}</div><ol id="wall"></ol><p class="dim" id="still" role="status"></p>${G.dayTab === 'world' ? '<div id="bygone"></div>' : '<p class="dim">You, and friends whose scores you have added. The others are people in the game: it plays today’s table for each of them, by the same laws.</p>'}${siteBox()}</section></div>
    <dl class="sofar">${[['Your score, all told', num(S.daily.all)], ['Best day', num(S.daily.best)], ['Tables played', num(S.daily.n)], ['Days in a row', num(run)]].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
    <div class="panels"><section class="framed" ${papered('sheet-board')}><h2>Your name on the board</h2><p class="dim">A nickname is best. Whoever you send your score to will see it.</p><input type="text" id="dname" maxlength="16" autocomplete="off" aria-label="Your name on the board" placeholder="You" value="${esc(S.daily.name)}"></section>
    <section class="framed" ${papered('sheet-board')}><h2>Add a friend’s score</h2><p class="dim">Paste what they sent, or a whole conversation. Every score is played through before it goes up, so a made-up one is turned away.</p><textarea id="dcode" aria-label="Scores your friends sent" placeholder="Paste here"></textarea><p class="row"><button class="btn" data-do="dayAdd">Add to the board</button></p><p id="dsaid" role="status"></p>${friends.length ? `<h3>Friends on your board</h3><div class="chips">${friends.map((f, i) => `<button data-do="dayDrop:${i}" aria-label="Take ${esc(f)} off the board">${esc(f)} <span aria-hidden="true">×</span></button>`).join('')}</div>` : ''}</section></div>
    <p><button class="btn alt" data-do="go:halls">Back to the Halls</button></p></div></div>`;
  $('#dname').onchange = e => { S.daily.name = e.target.value = D.tidy(e.target.value); save(); wall(); }; wall(); if (G.dayTab === 'world') farLook(); seatGuests(); if (go?.[0]) breakdown(t, go[0]);
}
register({ day: dayScreen });
const keep = () => { const y = $('.screen').scrollTop; G.go('day'); $('.screen').scrollTop = y; }; onFar(keep);
const done = (r, m) => { G.dayTab = 'today'; if (!r.forfeit) { endTable(); G.go('day'); } return true; };
G.dayDone = done;
on({
  dayPlay: again => { closeSheet(); const d = now(); E.begin(D.dayMatch(d, again || G.S.daily.mine[d]), done); }, dayBack: () => G.resumeHall(G.S.live), dayTab: k => { G.dayTab = k; keep(); },
  async dayCopy() {
    const S = G.S, d = now(), c = D.code(S, d); if (!c) return; const t = `The Grand Convergence, ${dated(d)}. ${D.tableOf(d).name}: ${num(S.daily.mine[d][1])} points.\n${c}`;
    try { await navigator.clipboard.writeText(t); toast('Copied. Send it to a friend, and they can add it to their board.'); } catch { sheet(`<h2>Your score</h2><p>Select all of this and send it to a friend. They add it to their board.</p><textarea id="dout" aria-label="Your score, to send" readonly>${esc(t)}</textarea><div class="row"><button class="btn alt" data-do="close">Done</button></div>`, { label: 'Your score' }); $('#dout').select(); }
  },
  async dayAdd(_, b) {
    const S = G.S, list = D.codes($('#dcode').value), said = { new: [], had: [], mine: [] }, bad = []; if (!list.length) { $('#dsaid').textContent = 'There is no score in that. A score has a code in it that starts with GCS1.'; return; }
    b.disabled = true; for (const [i, c] of list.entries()) { if ($('#dsaid')) $('#dsaid').textContent = list.length > 1 ? `Playing through score ${i + 1} of ${list.length}.` : 'Playing it through.'; const why = await D.doubt(c, now(), askFollow); if (why) bad.push([c.name, why]); else said[D.befriend(S, c)].push(c.name); }
    save(); if (G.at !== 'day') return; const join = l => (l = [...new Set(l)], l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l.at(-1)}` : l[0]);
    keep(); $('#dsaid').textContent = [said.new.length ? `${join(said.new)} ${new Set(said.new).size > 1 ? 'are' : 'is'} on the board.` : '', said.had.length ? `You already had a score from ${join(said.had)} for that day, and the first one stands.` : '', said.mine.length ? 'One of those is your own.' : '', ...bad.map(([n, w]) => `The score from ${n} ${w}, so it was left off.`)].filter(Boolean).join(' '); if (said.new.length) snd.play('concord');
  },
  dayDrop(i) { const n = Object.keys(G.S.daily.friends)[i]; if (!n) return; delete G.S.daily.friends[n]; save(); keep(); toast(`${n} is off your board.`); },
});

// Your own page: who you are so far, what you carry, which cards you trust, and what you have won.
import { behind, G, $, on, esc, asset, land, papered, cardHTML, save, toast, keepPic, medalHTML, faceOf } from './core.js';
import { picture } from './pictures.js';
import * as snd from './audio.js';
import { bar, register } from './screens.js';
import { mote } from './encounters.js';
import { crestPic } from './world/crest.js';
import { HOLDS, HOLD_ORDER, PEOPLE, ACHIEVEMENTS } from '../data/world.js';
import { CRESTS } from '../data/folk.js';
import { TRAVELLERS, CALLS, ORIGINS } from '../data/travellers.js';
import { KEEPSAKES } from '../data/keepsakes.js';
import { HABITS } from '../data/growth.js';
import { traveller } from '../game/growth.js';
import { called, tidy } from '../game/life.js';
import { storySoFar, look, call, said } from '../game/who.js';
import { hatch } from '../engine/breed.js';

/** Somebody you could be, whoever you are now. */
const portrait = k => picture('people', k, k), num = n => n.toLocaleString('en-GB'), REAL = HOLD_ORDER.filter(h => h !== 'unwritten');
/** The cards you have put down most often. */
const trusted = S => Object.entries(S.stats).filter(([id, q]) => q?.p && hatch(id) && S.owned.includes(id)).sort((a, b) => b[1].p - a[1].p || (b[1].c || 0) - (a[1].c || 0)).slice(0, 3);
function youScreen() {
  const S = G.S, t = traveller(S), T = S.tally, name = S.name || 'You', hand = S.hands[S.active], trust = trusted(S), won = S.ach.filter(k => ACHIEVEMENTS[k]), last = won.slice(-6).reverse(), wears = k => S.hands.filter(h => h.keep === k).map(h => h.name), motes = Object.entries(S.motes).filter(([, n]) => n > 0), keeps = Object.keys(KEEPSAKES);
  $('#app').innerHTML = `<div ${behind('journal')}>${bar('you')}<div class="wrap whoami">
    <header class="idcard" style="background-image:linear-gradient(90deg,#1c0f22f2 34%,#1c0f2290 70%,#1c0f2240),url(${land(S.visited.at(-1) || 'lanternquay')})"><span class="bust"><img src="${asset('people', 'you')}" alt=""></span><div><h1>${esc(name)}</h1><p class="lead gold">${esc(t.rank)}</p><div class="meter"><i style="width:${t.next ? 100 * (t.renown - t.from) / (t.next - t.from) : 100}%"></i></div><p class="dim">Renown ${t.level}. ${t.next ? `${t.next - t.renown} more to the next.` : 'There is nowhere higher to go.'}</p></div></header>
    <details class="framed dressup" id="wardrobe" ${papered('sheet-board')} ${G.dressing || !S.name ? 'open' : ''}><summary><h2>Your name and looks</h2></summary>
      <div class="myself"><label><span>Name</span><input type="text" id="myname" maxlength="16" autocomplete="off" placeholder="What are you called?" value="${esc(S.name)}"></label><div><span id="l-call">People say</span><div class="chips" role="group" aria-labelledby="l-call">${Object.entries(CALLS).map(([k, c]) => `<button class="${call(S) === k ? 'on' : ''}" aria-pressed="${call(S) === k}" data-do="myCall:${k}">${c.name}</button>`).join('')}</div></div><label><span>Grew up in</span><select id="myfrom"><option value="">You’d rather not say</option>${Object.keys(ORIGINS).map(h => `<option value="${h}" ${S.from === h ? 'selected' : ''}>${esc(HOLDS[h].name)}</option>`).join('')}</select></label></div>
      <div class="guises" role="group" aria-label="Your looks">${Object.entries(TRAVELLERS).map(([k, [n]]) => `<button class="${look(S) === k ? 'on' : ''}" aria-pressed="${look(S) === k}" data-do="myLook:${k}"><img src="${portrait(k)}" alt=""><b>${esc(n)}</b></button>`).join('')}</div><p class="dim small">Any look goes with any name. You can change your mind whenever you like, and no card or rule is different for it. It all stays in your save.</p></details>
    <div class="selfcols"><section class="posted onpaper" ${papered('sheet-notice')}><h2>Who you are</h2>${storySoFar(S).map(x => `<p>${esc(x)}</p>`).join('')}${said(S).map(([p, w]) => `<figure class="sayso"><img src="${asset('people', faceOf(p))}" alt=""><blockquote>${esc(w)}<cite>${esc(PEOPLE[p].name)}</cite></blockquote></figure>`).join('')}</section>
    <section class="framed" ${papered('sheet-board')}><h2>So far</h2><dl class="deedlist">${[['Matches played', num(T.played)], ['Won', T.played ? `${num(T.won)} (${Math.round(100 * T.won / T.played)}%)` : '0'], ['Cards taken', num(T.captures)], ['Taken by ten', num(T.tens)], ['Longest winning run', num(T.best)], ['Vestiges found', num(S.known.length)], ['Landings climbed', num(S.survival)], ['Cups won', num(S.cups)]].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></section></div>
    <section class="drawer" style="border-image-source:url(${asset('table', 'hud-tray-p')})"><header><h2>Crests</h2><b>${REAL.filter(h => S.turned.includes(h)).length} of 8</b></header><div class="crests">${REAL.map(h => { const has = S.turned.includes(h); return `<div class="${has ? '' : 'none'}">${crestPic(h, has)}<span>${has ? esc((CRESTS[h] || HOLDS[h].name).replace('Crest of the ', '')) : 'Not yet'}</span></div>`; }).join('')}</div></section>
    <section class="drawer" style="border-image-source:url(${asset('table', 'hud-tray-a')})"><header><h2>What you carry</h2><b>${S.keeps.length} of ${keeps.length} keepsakes</b></header><p class="purseline"><span class="tag"><img src="${asset('table', 'hud-shard')}" alt=""> ${num(S.shards)} shards</span>${motes.map(([el, n]) => mote(el, n)).join('')}${S.eggs.length ? `<span class="tag">${S.eggs.length} ${S.eggs.length === 1 ? 'egg' : 'eggs'} in the nest</span>` : ''}</p>${S.keeps.length ? `<div class="pockets">${S.keeps.filter(k => KEEPSAKES[k]).map(k => `<article>${keepPic(k)}<div><h3>${esc(KEEPSAKES[k].name)}</h3><p>${esc(KEEPSAKES[k].text)}</p><p class="dim small">${wears(k).length ? `Goes with ${esc(wears(k).join(' and '))}.` : 'In your pocket. Give it to a hand on the Hands page.'}</p></div></article>`).join('')}</div>` : '<p class="dim">No keepsakes yet. Every Keeper has one to give, and so do a few people who are not Keepers.</p>'}</section>
    <section class="drawer" style="border-image-source:url(${asset('table', 'hud-tray-z')})"><header><h2>${trust.length ? 'The cards you trust' : 'Your hand'}</h2><button class="btn alt sm" data-do="go:hands">Your hands</button></header><div class="trusted">${(trust.length ? trust.map(([id, q]) => [id, `${q.p} ${q.p === 1 ? 'match' : 'matches'}, ${q.c || 0} taken`]) : hand.cards.map(id => [id, ''])).map(([id, s]) => `<div>${cardHTML(id, { el: 'button', attrs: `data-do="inspect:${id}"` })}<b>${esc(called(S, id))}</b><small>${s}</small></div>`).join('')}</div></section>
    <section class="drawer" style="border-image-source:url(${asset('table', 'hud-tray-p')})"><header><h2>Medals</h2><b>${won.length} of ${Object.keys(ACHIEVEMENTS).length}</b></header>${last.length ? `<div class="medals" style="--row:${last.length}">${last.map(k => `<article class="got">${medalHTML(ACHIEVEMENTS[k].of)}<h3>${esc(ACHIEVEMENTS[k].name)}</h3><p>${esc(ACHIEVEMENTS[k].text)}</p></article>`).join('')}</div>` : '<p class="dim">None yet. Your first win will see to that.</p>'}<p><button class="btn alt sm" data-do="codex:feats">${last.length < won.length ? `All ${won.length} of them, and what comes next` : 'The whole cabinet'}</button></p></section>
    <section class="framed" ${papered('sheet-board')}><h2>Habits</h2>${S.habits.length ? `<ul>${S.habits.map(h => `<li><b class="gold">${esc(HABITS[h].name)}.</b> ${esc(HABITS[h].text)}</li>`).join('')}</ul>` : '<p class="dim">You haven’t picked any up yet.</p>'}${t.points ? `<p><b class="gold">You have ${t.points} to choose.</b></p>` : ''}<p><button class="btn ${t.points ? '' : 'alt'} sm" data-do="myHabits">${t.points ? 'Choose a habit' : 'All the habits'}</button></p></section>
  </div></div>`; snd.music('journal');
  $('#myname').onchange = e => change(S => { S.name = tidy(e.target.value).slice(0, 16).trim(); if (S.name) toast(`${S.name}. It suits you.`); }); $('#myfrom').onchange = e => change(S => { S.from = e.target.value; }, '#myfrom'); $('#wardrobe').ontoggle = e => { G.dressing = e.target.open; };
}
register({ you: youScreen });
/** Change something about yourself, and stay where you were on the page. */
const change = (f, at) => { const y = $('.screen')?.scrollTop || 0; f(G.S); G.dressing = true; save(); G.go('you'); $('.screen').scrollTop = y; $(at)?.focus({ preventScroll: true }); };
on({
  myCall: k => CALLS[k] && change(S => { S.call = k; }, `[data-do="myCall:${k}"]`),
  myLook: k => TRAVELLERS[k] && change(S => { S.look = k; snd.play('pick'); }, `[data-do="myLook:${k}"]`),
  myHabits() { G.jtab = 'you'; G.go('journal'); },
});

// The player's side of the world's board, for when the page has one to ask: see board/ and docs/WORLDWIDE.md. Nothing is sent until the button that says so is pressed.
import { G, $, on, esc, asset, save, toast } from './core.js';
import * as snd from './audio.js';
import { num } from './kinparts.js';
import { called, NAMES } from '../game/names.js';
import * as D from '../game/day.js';

const BASE = document.querySelector('meta[name="board"]')?.content || '', F = { day: null, past: null, shut: false, busy: false, said: '', at: 0 };
/** Is there a board to ask? Not on a page that may not go online. */
export const far = !!BASE;
/** Where the game lives by itself and has a board for the whole world. A copy that may not go online points there, and one that is there already says nothing. */
const SITE = 'https://grand-convergence.grandconvergence.workers.dev/', away = (words, c = '') => `<a${c} href="${SITE}" target="_blank" rel="noopener">${words}</a>`;
export const siteLine = () => (far ? '' : `<p class="elsewhere">${away('One new table a day, the same for everyone. See how you did against the world')}</p>`);
export const siteSave = () => (far ? '' : `<p class="dim">To carry on at ${away('the game’s own address')}, copy a code here and paste it into Settings there.</p>`);
export const siteBox = () => (far ? '' : `<section class="abroad"><h3>The world’s board</h3><p>This copy of the game cannot go online, so the scores here are only yours and your friends’. At the game’s own address there is a board for everybody who plays.</p><div class="row">${away('Open it', ' class="btn alt"')}<button class="btn alt" data-do="copySave">Copy my save code</button></div><p class="dim">A new game starts there. To carry this one on, today’s score and all, copy your save code and paste it into Settings there.</p></section>`);
let redraw = () => {}; export const onFar = f => (redraw = f);
const t = () => D.dayAt(Date.now()), nth = n => num(n) + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'), dated = d => new Date(Date.UTC(2027, 0, d)).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
async function ask(what, body) { const stop = new AbortController(), late = setTimeout(() => stop.abort(), 9000); try { const r = await fetch(BASE + what, { signal: stop.signal, ...(body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {}) }); return await r.json(); } finally { clearTimeout(late); } }
const NO = { late: 'That table has been cleared away. The board takes today’s scores only.', early: 'This device’s clock is ahead of the board’s, so the board has not laid that table yet.', false: 'The board played it through and made it something else. This page may be an old one: load it again, and try once more.', slow: 'That was a lot of knocking. Wait a minute, and try again.', full: 'The board has taken all the scores it can today.' };
const AWAY = 'The world’s board could not be reached. Your score is safe here, and you can try again later.', LINK = `<a href="${BASE}privacy" target="_blank" rel="noopener">What is kept, for how long, and by whom</a>`;
const fresh = () => Math.floor(Math.random() * NAMES);

/** Under today's score: put it on the world's board, or see how it did there. */
export function farBox() {
  const A = G.S.daily.far, d = t(), s = A.sent[d]; if (!far || !G.S.daily.mine[d]?.[0]) return ''; if (A.name < 0) A.name = fresh(); const as = `<img src="${asset('cards', called(s ? s[1] : A.name).card)}" alt=""><b>${esc(called(s ? s[1] : A.name).name)}</b>`, said = `<p class="dim" id="farsaid" role="status">${esc(F.said)}</p>`, off = F.busy ? ' disabled' : '';
  if (s?.[2]) { const r = F.came; return `<section class="abroad"><h3>The world’s board</h3>${s[2] === 1 ? `<p class="as">${as}</p><p>${r ? `You came ${nth(r.place)} of ${num(r.of)} so far.` : 'Your score is on it.'}</p><div class="row"><button class="btn alt" data-do="farDown:${d}"${off}>Take it down</button></div>` : `<p>${r ? `You came ${nth(r.place)} of ${num(r.of)} so far. ` : ''}Your score was counted. Only the first hundred are listed, so no name was kept with it.</p>`}${said}</section>`; }
  return `<section class="abroad"><h3>The world’s board</h3><p class="dim">Everybody who plays today’s table can put a score here. You would be on it as</p><p class="as">${as}</p><div class="row"><button class="btn alt" data-do="farSend"${off}>Put my score on it</button>${s ? '' : `<button class="btn alt" data-do="farName"${off}>Another name</button>`}</div>${said}<p class="dim">Only that name and your points are shown. ${LINK}.</p></section>`;
}
const row = ([name, points], place, mine) => `<li class="${mine ? 'by-you' : 'by-far'} of-card"><b class="nth">${place}</b><img src="${asset('cards', called(name).card)}" alt=""><span><b>${esc(called(name).name)}</b>${mine ? '<small>You</small>' : ''}</span><b class="pts">${num(points)}</b></li>`;
/** The list itself, on its own tab beside the friends' one. */
export function farWall() {
  const e = $('#wall'), more = $('#still'), A = G.S.daily.far; if (!e) return; if (F.shut) { e.innerHTML = ''; more.textContent = 'The world’s board is shut just now. Everything else plays as usual.'; return; } if (!F.day) { e.innerHTML = ''; more.textContent = 'Asking.'; return; }
  let place = 0; const me = A.sent[F.day.day]?.[2] === 1 && [A.sent[F.day.day][1], G.S.daily.mine[F.day.day]?.[1]]; e.innerHTML = F.day.top.map((r, i, a) => { if (!i || r[1] !== a[i - 1][1]) place = i + 1; return row(r, place, me && r[0] === me[0] && r[1] === me[1]); }).join('');
  more.innerHTML = `${F.day.of ? `${num(F.day.of)} ${F.day.of > 1 ? 'scores' : 'score'} so far today.` : 'Nobody has put a score up yet today.'} Each was played through before it went up. ${LINK}.`;
  const old = Object.keys(A.sent).filter(d => +d !== t() && A.sent[d][2] === 1).length, p = $('#bygone'); if (p) p.innerHTML = `${F.past?.length ? `<h3>Days gone by</h3><dl class="bygone">${F.past.map(([d, pts, of, names]) => `<div><dt>${dated(d)}</dt><dd>${names.length ? esc(names.map(n => called(n).name).join(', ')) : 'Somebody'}<small>Best of ${num(of)}</small></dd><dd class="pts">${num(pts)}</dd></div>`).join('')}</dl>` : ''}${old ? `<div class="row"><button class="btn alt" data-do="farDown:old">Take my ${old > 1 ? `${old} older scores` : 'older score'} down</button></div>` : ''}`;
}
/** Ask for the lists, at most every quarter of a minute unless something has just changed. */
export async function farLook(now) { if (!now && F.day?.day === t() && Date.now() - F.at < 15e3) return farWall(); farWall(); try { const [d, p] = await Promise.all([ask('day'), ask('past')]); F.shut = !Array.isArray(d.top) || !Array.isArray(p.days); if (!F.shut) { F.day = d; F.past = p.days; F.at = Date.now(); } } catch { F.shut = true; } if (G.at === 'day' && G.dayTab === 'world') farWall(); if (F.shut) setTimeout(() => (F.shut = false), 2e4); }
const tell = said => { F.busy = false; F.said = said; if (G.at === 'day') redraw(); };
on({
  farName() { G.S.daily.far.name = fresh(); F.said = ''; redraw(); },
  async farSend() {
    const S = G.S, A = S.daily.far, d = t(), go = S.daily.mine[d]; if (F.busy || !go?.[0]) return; A.sent[d] ??= [btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16)))).replace(/\+/g, '-').replace(/\//g, '_').slice(0, 22), A.name, 0]; save(); // written down first: if the answer is lost, the next try is known for the same score
    const [key, name] = A.sent[d]; F.busy = true; F.said = 'The board is playing it through.'; redraw(); let r; try { r = await ask('score', { day: d, moves: go[0], points: go[1], name, key }); } catch { return tell(AWAY); } if (r.shut) { return tell('The world’s board is shut just now. Your score is safe here, and you can try again later.'); }
    if (r.no || !r.place) { if (r.no !== 'slow') delete A.sent[d]; save(); return tell(NO[r.no] || AWAY); } A.sent[d][2] = r.listed ? 1 : 2; F.came = r; save(); snd.play('concord'); tell(''); if (G.dayTab === 'world') farLook(true);
  },
  async farDown(which) { const S = G.S, A = S.daily.far, l = which === 'old' ? Object.keys(A.sent).filter(d => +d !== t()) : [which]; if (F.busy) return; F.busy = true; try { for (const d of l) { if (!A.sent[d]) continue; const r = await ask('remove', { key: A.sent[d][0] }); if (!r.gone) { save(); return tell(r.no === 'slow' ? NO.slow : 'It could not be taken down just now. Try again in a little while.'); } delete A.sent[d]; } } catch { save(); return tell('It could not be taken down just now. Try again in a little while.'); } F.came = null; save(); tell(''); toast(l.length > 1 ? 'They are down.' : 'It is down.'); if (G.dayTab === 'world') farLook(true); },
});

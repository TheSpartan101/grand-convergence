// Hints: for when you are stuck. Each one starts as a nudge, and says more only if it is asked to. Asking costs nothing.
// What applies, and what it says, is worked out in game/hints.js.
import { G, $, on, esc, asset, papered, faceOf, sheet, save, behind } from './core.js';
import { register, bar, app } from './screens.js';
import { HOLDS } from '../data/world.js';
import { PIM } from '../data/hints.js';
import { puzzleOf } from '../world/index.js';
import * as WD from '../world/index.js';
import * as P from '../game/progress.js';
import * as H from '../game/hints.js';
import { traceFlat } from './world/traces.js';
import { drawChart } from './world/chart.js';
import { painted, pics } from './world/squares.js';
import * as snd from './audio.js';

const ASK = ['Give me a hint', 'A bit more', 'Just tell me'];
const here = () => { const w = G.S.world; return w.map === 'over' ? WD.regionAt(w.x, w.y) : WD.CAVES[w.map]?.region; };
const picture = ([kind, id]) => {
  if (kind === 'trace') return `<img class="tracep" src="${traceFlat(id).toDataURL()}" alt="">`;
  if (kind === 'order') return `<span class="four" aria-hidden="true">${puzzleOf(id).colors.map(c => `<i style="--c:${c}"></i>`).join('')}</span>`;
  return `<img src="${kind === 'people' ? asset('people', faceOf(id)) : kind === 'myst' ? asset('places', 'myst-' + id) : asset(kind, id)}" alt="">`;
};
/** One thing to be stuck on, and as much about it as has been asked for. */
function hintHTML(h) {
  const n = H.asked(G.S, h.id);
  return `<article class="hint onpaper told${n}" id="hint-${h.id.replace(/\W/g, '-')}" ${papered('hud-note')}><figure class="of-${h.pic[0]}">${picture(h.pic)}</figure><div><h3>${esc(h.name)}</h3>${n ? `<div class="says" aria-live="polite">${h.says.slice(0, n).map((t, i) => `<p class="${i === n - 1 ? 'last' : ''}">${esc(t)}</p>`).join('')}${h.now && n >= (h.counts || 1) ? `<p class="now">${esc(h.now)}</p>` : ''}</div>` : ''}<p class="row">${n < 3 ? `<button class="btn sm ${n === 2 ? 'alt' : ''}" data-do="hintMore:${h.id}">${ASK[n]}</button>` : ''}${h.at && (h.known || n === 3) ? `<button class="btn alt sm" data-do="hintWhere:${h.id}">Show me where</button>` : ''}</p></div></article>`;
}
let shown = {}; // the hints on the page now, by id
const all = l => l.map(h => ((shown[h.id] = h), hintHTML(h))).join('');
register({
  hints() {
    const S = G.S; shown = {}; const at = here(), L = H.stuckIn(S, at), hold = L.includes(G.hintIn) ? G.hintIn : L[0], next = H.nextHint(S), pairs = H.pairHints(S), n = Object.keys(S.world.flags).filter(k => k.startsWith('ask:')).length;
    app().innerHTML = `<div ${behind('hints')}>${bar('hints')}<div class="wrap hints"><header class="sign pimsays" style="background-image:linear-gradient(90deg,#1c0f22f0 34%,#1c0f2290 74%,#1c0f2240),url(${asset('places', 'lanternquay')})"><img src="${asset('people', 'pim')}" alt=""><div><h1>Stuck?</h1><blockquote>“${esc(PIM[n ? 1 + (n % (PIM.length - 1)) : 0])}”</blockquote></div></header>
    <h2>Where to go next</h2>${all([next])}
    ${L.length ? `<h2>Things you’ve come across</h2>${L.length > 1 ? `<div class="chips" role="group" aria-label="Which Hold">${L.map(h => `<button class="${h === hold ? 'on' : ''}" aria-pressed="${h === hold}" data-do="hintIn:${h}">${esc(HOLDS[h].name.replace(/^The /, ''))}</button>`).join('')}</div>` : `<p class="dim">In ${esc(HOLDS[hold].name.replace(/^The /, 'the '))}.</p>`}<div class="hintlist">${all(H.holdHints(S, hold))}</div>` : '<p class="dim">Anything you come across and can’t work out will be on this page.</p>'}
    ${pairs.length ? `<h2>Cards that know each other</h2><p class="dim">Two of these side by side are both stronger.${pairs.length > 4 ? ` There are ${pairs.length} you could look for. Here are four.` : ''}</p><div class="hintlist">${all(pairs.slice(0, 4))}</div>` : ''}
    <h2>Good to know</h2>${H.tipsFor(S).map(([name, l]) => `<h3 class="tiphead">${name}</h3><div class="tips">${l.map(([t, x]) => `<details><summary>${esc(t)}</summary><p>${esc(x)}</p></details>`).join('')}</div>`).join('')}
    <p class="row" style="margin-top:22px"><button class="btn" data-do="go:world">Back to the road</button><button class="btn alt" data-do="hintLessons">Lessons with the Archive Moth</button></p></div></div>`;
    const to = G.hintTo; G.hintTo = null; if (to) { const e = $('#hint-' + to.replace(/\W/g, '-')); e?.scrollIntoView({ block: 'center' }); e?.querySelector('button')?.focus({ preventScroll: true }); }
  },
});
on({
  hintMore(id) {
    const h = shown[id]; if (!h) return; H.ask(G.S, id); save(); snd.play('tap'); const e = $('#hint-' + id.replace(/\W/g, '-')); if (!e) return; e.outerHTML = hintHTML(h); const b = $('#hint-' + id.replace(/\W/g, '-')).querySelector('button'); b?.focus({ preventScroll: true });
  },
  hintIn(h) { G.hintIn = h; const y = scrollY; G.go('hints'); scrollTo(0, y); document.querySelector(`[data-do="hintIn:${h}"]`)?.focus({ preventScroll: true }); },
  /** From somewhere else in the game, straight to one of them. */
  hintOn(id) { G.hintTo = id; G.hintIn = id.startsWith('sign:') ? Object.keys(HOLDS).find(h => H.holdHints(G.S, h).some(x => x.id === id)) : G.hintIn; G.go('hints'); },
  hintLessons() { G.codex = 'lessons'; G.go('codex'); },
  /** The Hold's square of the map, with a ring round the place. */
  hintWhere(id) {
    const h = shown[id], a = h?.at, S = G.S; if (!a) return; const H1 = HOLDS[a.hold], been = S.visited.includes(a.hold), stood = here() === a.hold, cave = S.world.map !== 'over';
    const o = sheet(`<h2>${esc(h.name)}</h2><div class="square ringed"></div><p>${a.cave ? `Go in here. It’s ${esc(a.place || 'inside')}.` : stood ? 'You’re in the right Hold. It’s here.' : `In ${esc(H1.name.replace(/^The /, 'the '))}.`}</p><div class="row" style="margin-top:14px">${been && !stood ? `<button class="btn" data-do="coach:${a.hold}" ${cave ? 'disabled' : ''}>Take the coach there</button>` : '<button class="btn" data-do="hintGo">Back to the road</button>'}<button class="btn alt" data-do="close">Close</button></div>${been && !stood && cave ? '<p class="dim">No coach stops underground.</p>' : ''}`, { label: 'Where it is' });
    const box = o.querySelector('.square'), ink = () => painted(S, () => box.isConnected && ink()).then(() => { box.replaceChildren(drawChart(S, x => P.isOpen(S, x), box.clientWidth / WD.W, Math.min(2, devicePixelRatio || 1), a.hold, pics)); box.insertAdjacentHTML('beforeend', `<i class="ring" style="left:${((a.x + 0.5) / WD.W) * 100}%;top:${((a.y + 0.5) / WD.H) * 100}%"></i>`); }); ink();
  },
  hintGo() { document.querySelector('.sheet [data-do="close"]')?.click(); G.go('world'); },
});

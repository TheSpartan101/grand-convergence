// Journal and map pages. Both only show what journal.js works out from the save.
import { G, on, esc, asset, cardHTML, sheet, closeSheet, faceOf, toast } from '../core.js';
import { register, bar, app } from '../screens.js';
import { CARD } from '../../data/cards.js';
import { PEOPLE, HOLDS, HOLD_ORDER } from '../../data/world.js';
import * as J from '../../game/journal.js';
import * as P from '../../game/progress.js';
import * as WD from '../../world/index.js';
import { openWorld, closeWorld, moveTo } from './walk.js';
import { E as crestSVG } from './crest.js';
const page = (at, html) => { app().innerHTML = `<div class="screen">${bar(at)}<div class="wrap">${html}</div></div>`; };
register({
  world() { closeWorld(); openWorld(); },
  journal() {
    const j = J.journal(G.S), tab = G.jtab || 'now', n = j.regions.filter(r => r.crest).length, T = [['now', 'Now'], ['places', 'Places'], ['people', 'Rivals'], ['mysteries', 'Mysteries']];
    const crests = `<div class="crests">${j.regions.map(r => `<div class="${r.crest ? '' : 'none'}" title="${r.crest ? esc(r.crest) : 'Not yet earned'}">${crestSVG(r.id, !!r.crest)}<span>${r.crest ? esc(r.crest.replace('Crest of the ', '')) : r.open ? esc(r.name) : 'Unknown'}</span></div>`).join('')}</div>`;
    const body = { now: () => `<p class="lead">${esc(j.goal)}</p><h2 style="margin-top:18px">Crests of Mastery, ${n} of 8</h2>${crests}<h2 style="margin-top:22px">Errands</h2><div class="list">${j.quests.sort((a, b) => (a.state === 'done') - (b.state === 'done')).map(q => `<div class="item ${q.state === 'done' ? 'shut' : ''}"><div class="grow"><h3>${esc(q.name)}</h3><p>${esc(q.goal)}</p></div><span class="tag ${q.state === 'done' ? 'done' : ''}">${q.state === 'done' ? 'Done' : esc(HOLDS[q.hold].name)}</span></div>`).join('') || '<p class="dim">Nobody has asked you for anything yet.</p>'}</div>`,
      places: () => `<div class="cols">${j.regions.map(r => (r.open ? `<div class="item" style="align-items:start"><img src="${asset('places', r.id)}" alt="" style="width:96px;height:72px"><div class="grow"><h3>${esc(r.name)}</h3><p>${[...r.found.map(esc), ...(r.places.length > r.found.length ? [`<span class="dim">${r.places.length - r.found.length} ${r.places.length - r.found.length > 1 ? 'places' : 'place'} unexplored</span>`] : [])].join(', ')}</p><p>Beaten: ${r.beaten.map(p => esc(PEOPLE[p].name)).join(', ') || 'nobody yet'}.${r.known.length ? ` Still to beat: ${r.known.map(p => esc(PEOPLE[p].name)).join(', ')}.` : ''}${r.unknown ? ` <span class="dim">${r.unknown} not met.</span>` : ''}</p>${r.crest ? `<p class="gold">${esc(r.crest)}${r.feat ? ', feat done' : `. ${esc(r.champion)} has set you a feat`}</p>` : `<p>Champion: ${esc(r.champion)}</p>`}</div></div>` : `<div class="item shut"><div><h3>${esc(r.name)}</h3><p>The road is not open yet.</p></div></div>`)).join('')}</div>`,
      people: () => `<div class="list">${j.rivals.map(r => `<div class="item" style="align-items:start"><img src="${asset('people', faceOf(r.meets[0].id))}" alt=""><div class="grow"><h3>${esc(PEOPLE[r.meets[0].id].name)}</h3>${r.meets.map(m => (m.met ? `<p><b>${esc(HOLDS[m.where].name)}.</b> ${m.won + m.lost ? `Won ${m.won}, lost ${m.lost}.` : 'Met, not yet played.'} <em class="dim">“${esc(PEOPLE[m.id].gossip || PEOPLE[m.id].intro).slice(0, 150).replace(/\s\S*$/, '')}…”</em></p>` : '')).join('')}</div></div>`).join('') || '<p>Some people will keep turning up. You have not met them yet.</p>'}</div>`,
      mysteries: () => `<div class="list">${j.mysteries.map(m => `<div class="item"><div class="grow"><h3>${esc(m.name)}</h3><p>${esc(m.about)}</p><p class="dim">${m.pieces.map(esc).join('. ')}.</p></div><span class="tag ${m.solved ? 'done' : ''}">${m.solved ? 'Understood' : `${m.have} of ${m.clues.length} pieces`}</span></div>`).join('') || '<p>Look closely at things that seem out of place, and listen to people who remember them. The pieces are never all in one spot.</p>'}</div>` }[tab]();
    page('journal', `<h1>Journal</h1><div class="chips" style="margin:12px 0 18px">${T.map(([k, t]) => `<button class="${k === tab ? 'on' : ''}" data-do="jtab:${k}">${t}</button>`).join('')}</div>${body}<p style="margin-top:20px"><button class="btn" data-do="go:world">Back to the road</button></p>`);
  },
  map() {
    const S = G.S, w = S.world, here = w.map === 'over' ? WD.regionAt(w.x, w.y) : WD.CAVES[w.map].region, o = WD.origin(here), mx = w.map === 'over' ? (w.x - o[0]) / WD.W : 0.5, my = w.map === 'over' ? (w.y - o[1]) / WD.H : 0.5;
    page('map', `<h1>The Ninefold</h1><p class="dim">${esc(J.nextGoal(S))}</p><div class="map">${HOLD_ORDER.map(id => { const H = HOLDS[id], open = P.isOpen(S, id), been = S.visited.includes(id), mine = S.turned.includes(id), blank = id === 'unwritten' && !been; return `<button data-do="mapAt:${id}" class="${mine ? 'mine' : ''} ${been ? '' : 'far'} ${blank ? 'blankcell' : ''}" style="${blank ? '' : `background-image:url(${asset('places', id)})`}" aria-label="${esc(been || open ? H.name : 'Unknown')}"><span>${blank ? '&nbsp;' : been ? esc(H.name) : open ? `${esc(H.name)}, road open` : 'Undiscovered'}</span>${mine && id !== 'unwritten' ? `<i>${H.number}</i>` : ''}${id === here ? `<em class="you" style="left:${mx * 100}%;top:${my * 100}%" title="You are here"></em>` : ''}</button>`; }).join('')}</div><p><button class="btn" data-do="go:world">Back to the road</button></p>`);
  },
});
on({
  jtab: k => { G.jtab = k; G.go('journal'); },
  mapAt(id) { const S = G.S, H = HOLDS[id]; if (!S.visited.includes(id)) return toast(P.isOpen(S, id) ? `The road to ${H.name} is open. You have to walk it the first time.` : id === 'unwritten' ? 'The paper goes quiet here.' : 'Nobody has told you about this place yet.'); const r = J.journal(S).regions.find(x => x.id === id), cave = S.world.map !== 'over'; sheet(`<h2>${esc(H.name)}</h2><p>${esc(H.blurb)}</p>${r ? `<p>${r.found.length} of ${r.places.length} places found. ${r.beaten.length} players beaten.${r.unknown ? ` ${r.unknown} not met.` : ''}</p>` : ''}<h3>The local game</h3>${PEOPLE_RULES(id)}<div class="row" style="margin-top:14px"><button class="btn" data-do="coach:${id}" ${cave ? 'disabled' : ''}>Take the coach there</button><button class="btn alt" data-do="close">Close</button></div>${cave ? '<p class="dim">No coach stops underground.</p>' : ''}`, { label: H.name }); },
  coach(id) { closeSheet(); moveTo(...WD.arrival(id)); G.go('world'); },
});
let PEOPLE_RULES = () => ''; export const setRules = f => (PEOPLE_RULES = f); void CARD; void cardHTML;

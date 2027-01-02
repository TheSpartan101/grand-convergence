// "Look around": the view put into words, with a way to walk to anything in it. Useful to anyone lost, and the only view there is for someone who cannot see the picture.
import { view } from '../choosing.js';
import { comes } from '../../game/mirror.js';
import { G, $, esc, on, land, sheet, closeSheet } from '../core.js';
import { around, where, list } from '../../world/look.js';
import { goTo } from './walk.js';
import { regionAt, CAVES } from '../../world/index.js';
import { when } from '../../world/hours.js';
import { sky } from '../../world/weather.js';

const TURN = { north: 0, 'north-east': 45, east: 90, 'south-east': 135, south: 180, 'south-west': 225, west: 270, 'north-west': 315 };
const needle = way => `<svg class="needle" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18"/>${way ? `<path transform="rotate(${TURN[way]} 20 20)" d="M20 5 29 31 20 25 11 31z"/>` : '<circle class="dot" cx="20" cy="20" r="5"/>'}</svg>`;
const said = id => { const t = sky(G.S, id); return t && t + '. '; };
const up = t => t[0].toUpperCase() + t.slice(1);
const row = t => `<button class="item look" data-do="walkto:${t.to[0]}.${t.to[1]}" ${t.steps === null ? 'disabled' : ''}>${needle(t.way)}<span><b>${esc(t.name)}</b><small>${esc([t.note, where(t)].filter(Boolean).map(up).join('. '))}</small></span></button>`;

export function lookRound() {
  const w = G.S.world, v = around(G.S, w.map, w.x, w.y); if (!v) return;
  const can = v.free.length === 4 ? 'The ground is open all round you.' : v.free.length ? `You can step ${list(v.free)}.` : 'There is nowhere to step from here.';
  sheet(`${view(land(w.map === 'over' ? regionAt(w.x, w.y) : CAVES[w.map].region), v.place)}<p>It is ${when(G.S, w.map === 'over' ? regionAt(w.x, w.y) : CAVES[w.map].region)}. ${w.map === 'over' ? said(regionAt(w.x, w.y)) : ''}${v.region && v.region !== v.place ? `In ${esc(v.region)}. ` : ''}${v.ground ? `You are standing on ${v.ground}. ` : ''}${w.map === 'over' && comes(G.S, w.map, regionAt(w.x, w.y)) ? 'There’s a puddle at your feet, and you’re in it. Stand still a moment. ' : ''}${can}</p>${v.things.length ? `<h3>In sight</h3><div class="list looks">${v.things.map(row).join('')}</div>` : '<p>Nothing in sight but the ground.</p>'}${v.ways.length ? `<h3>Further off</h3><div class="list looks">${v.ways.map(row).join('')}</div>` : ''}<p class="dim small">Choose one to walk there.</p>`, { wide: true, label: 'Looking around' });
}
on({ look: () => lookRound(), walkto(to) { const [x, y] = to.split('.').map(Number); closeSheet(); goTo(x, y); } });
/** Say what is in reach when it changes, for someone listening. The button itself is silent. */
export function saying(t) { const e = $('#ws'); if (e && e.textContent !== t) e.textContent = t; }

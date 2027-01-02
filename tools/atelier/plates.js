// Every card's picture, by name. paint(id) gives the whole scene; paint(id, 'body') only its subject, for bred cards and the beasts of the world.
import { Canvas2, varnish, margin } from './brush.js';
import legends from './legends.js';
import lantern from './lantern.js';
import kiln from './kiln.js';
import choir from './choir.js';
import root from './root.js';
import storm from './storm.js';
import lost from './lost.js';
import eight from './eight.js';
import grand from './grand.js';
import faces from './faces.js';
import table from './table.js';
import nursery from './nursery.js';
import honours from './honours.js';
import crests from './crests.js';
import seals from './seals.js';
import desk from './desk.js';
import cup from './cup.js';
import rooms from './rooms.js';
import rumours from './rumours.js';
import stairwell from './stairwell.js';
import world, { WIDE } from './world.js';
import hollow from './hollow.js';
import parlours from './parlours.js';
import lands from './lands.js'; import atlas from './atlas.js';
import guardians from './guardians.js';
import mysteries from './mysteries.js';
import concords from './concords.js';
import keeps from './keeps.js';
import brass from './brass.js';
import strikes from './strikes.js';
import papers from './papers.js';
import puddle from './puddle.js';
import thresholds from './thresholds.js'; import counters from './counters.js';
import story from './story.js';
import endings from './endings.js';
export const PLATES = { ...counters, ...legends, ...lantern, ...kiln, ...choir, ...root, ...storm, ...lost, ...eight, ...grand, ...faces, ...table, ...nursery, ...honours, ...crests, ...seals, ...desk, ...cup, ...rooms, ...rumours, ...stairwell, ...world, ...hollow, ...parlours, ...lands, ...atlas, ...guardians, ...mysteries, ...concords, ...keeps, ...brass, ...strikes, ...papers, ...puddle, ...thresholds, ...story, ...endings };
/** One layer of the first page: 'back', 'far', 'mid' or 'near'. Wide glows are left out of all but the sky: soft transparency is most of what a picture weighs, and the page lights its own lamps. */
export function layer(name) { margin(WIDE); try { return paint('wide-title', name, 34); } finally { margin(0); } }
/** A picture wider than a card, for a whole screen: painted with room to either side. */
export function wide(id) { margin(WIDE); try { return paint(id); } finally { margin(0); } }
/** The subject alone and whole, with nothing cut off at the edge of the card: for its entrance at the table. */
export function stand(id) { margin(80); try { return paint(id, 'body'); } finally { margin(0); } }
export function paint(id, only, lamps = 0) { let n = 7; for (const c of id.replace(/^mood-\w+-/, 'who-')) n = (n * 31 + c.charCodeAt(0)) % 9973; const C = new Canvas2(n + 1); C.split = !!only; if (lamps && only !== 'back') { const light = C.light; C.light = (x, y, r, ...o) => { if (r < lamps) light.call(C, x, y, r, ...o); }; } const o = PLATES[id](C) || {}; if (only) { C.layers = C.layers.filter(l => l.name === only); C.to(only); varnish(C, { ...o, vig: 0, bloom: 0 }); return C; } C.flat(); varnish(C, o); return C; }

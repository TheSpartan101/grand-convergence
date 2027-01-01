// The painted squares of the Ninefold: loading them, and the moment one comes into colour because its Hold has turned.
import { G, asset } from '../core.js';
import { here, have } from '../pictures.js';
import { HOLDS } from '../../data/world.js';
import * as P from '../../game/progress.js';
import * as WD from '../../world/index.js';
import { drawChart, bleed } from './chart.js';

export const pics = {}; /** The painted squares of the Holds that have turned, ready to draw. One that will not load is left to the ink. One still on its way is ink for now, and `again` is called when it comes. */
export const painted = async (S, again) => { await Promise.all(S.turned.filter(id => HOLDS[id] && !(id in pics)).map(async id => { if (!here('table', 'atlas-' + id)) { if (again) have('table', 'atlas-' + id).then(src => src && again()); return; } const i = new Image(); i.src = asset('table', 'atlas-' + id); pics[id] = await i.decode().then(() => i, () => null); })); return pics; };

const TAKES = 3000, WAITS = 900;
/** In `box`, the square as it was in ink; then the paint runs out from the landmark over all of it. With animation off it is simply painted. */
export async function comeAlive(box, id) {
  const S = G.S; await have('table', 'atlas-' + id); await painted(S); if (!box.isConnected || !pics[id]) return; const css = box.clientWidth / WD.W, dpr = Math.min(2, devicePixelRatio || 1), was = { ...S, turned: S.turned.filter(h => h !== id), visited: [...new Set([...S.visited, id])] }, open = h => P.isOpen(S, h);
  const after = drawChart(S, open, css, dpr, id, pics), run = S.settings.motion && bleed(drawChart(was, open, css, dpr, id, pics), after, id); if (!run) { box.dataset.done = 1; return box.replaceChildren(after); }
  run.at(0); box.replaceChildren(run.cv); const long = TAKES / S.settings.speed, t0 = performance.now() + WAITS / S.settings.speed; await new Promise(done => { const go = now => { const t = (now - t0) / long; if (!box.isConnected) return done(); run.at(Math.max(0, Math.min(1, t))); t < 1 ? requestAnimationFrame(go) : done(); }; requestAnimationFrame(go); }); box.dataset.done = 1;
}

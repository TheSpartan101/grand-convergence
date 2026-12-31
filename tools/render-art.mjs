// Renders vector plates to finished WebP: Chromium rasterises, Pillow adds the print finish.
// usage: node tools/render-art.mjs [cards|places|people] [id,id,...]
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { PAL } from './art/kit.mjs';
import { CARDS } from '../src/data/cards.js';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch { pw = require('/opt/node22/lib/node_modules/playwright'); }
const root = new URL('..', import.meta.url).pathname, cache = root + '.cache/';
const [, , kind, only] = process.argv, want = only && only.split(',');
const sets = { cards: [300, 360, 1.4], places: [640, 400, 1.6], people: [300, 300, 1.2] };
const load = async f => existsSync(root + 'tools/art/' + f) ? (await import('./art/' + f)).default : {};
const load2 = f => import('./art/' + f);
const jobs = [];
if (!kind || kind === 'cards') { const P = { ...await load('plates-1.mjs'), ...await load('plates-2.mjs'), ...await load('plates-3.mjs'), ...await load('plates-4.mjs') }; for (const c of CARDS) if (P[c.id]) jobs.push(['cards', c.id, () => P[c.id](PAL[c.faction])]); else console.log('missing plate', c.id); }
if (!kind || kind === 'places') for (const [id, f] of Object.entries(await load('places.mjs'))) jobs.push(['places', id, f]);
if (!kind || kind === 'people') for (const [id, f] of Object.entries(await load('people.mjs'))) jobs.push(['people', id, f]);
if (!kind || kind === 'people') { const { fromLook } = await load2('people.mjs'), { ROAD_PLAYERS, ROAD_LOOKS } = await import('../src/data/roads.js'); for (const [id, p] of Object.entries(ROAD_PLAYERS)) if (!p.face) jobs.push(['people', id, () => fromLook(id, ROAD_LOOKS[id], p.hold)]); }
const list = jobs.filter(j => !want || want.includes(j[1]));
const b = await pw.chromium.launch();
await Promise.all([0, 1, 2, 3].map(async k => {
  const ctxs = {};
  for (let i = k; i < list.length; i += 4) {
    const [set, id, f] = list[i], [w, h, s] = sets[set];
    const pg = ctxs[set] ??= await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: s });
    mkdirSync(cache + set, { recursive: true });
    await pg.setContent(`<style>*{margin:0}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${f()}</svg>`);
    await pg.screenshot({ path: `${cache}${set}/${id}.png` });
  }
}));
await b.close();
writeFileSync(cache + 'list.json', JSON.stringify(list.map(j => [j[0], j[1]])));
execFileSync('python3', [root + 'tools/finish.py', root], { stdio: 'inherit' });
console.log('rendered', list.length);

// Cuts every card's subject out of its scene, for the pictures of bred cards. The plates are drawn again with the
// scenery functions of the kit switched off, so what is left is the creature on nothing. usage: node tools/cutouts.mjs [id,id]
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { CARDS } from '../src/data/cards.js';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require('/opt/node22/lib/node_modules/playwright'); }
const root = new URL('..', import.meta.url).pathname, art = root + 'tools/art/', tmp = art + '.cut/', want = process.argv[2]?.split(',');
const OFF = ['sky', 'disc', 'glow', 'rays', 'stars', 'hills', 'waves', 'crest', 'cloud', 'peak', 'rain', 'bubbles', 'embers'];
mkdirSync(tmp, { recursive: true }); mkdirSync(root + '.cache/cut', { recursive: true });
let kit = readFileSync(art + 'kit.mjs', 'utf8'); writeFileSync(tmp + 'real.mjs', kit);
writeFileSync(tmp + 'kit.mjs', `export * from './real.mjs';\n${OFF.map(f => `export const ${f} = () => '';`).join('\n')}\n`);
const plates = {}; for (const n of [1, 2, 3, 4]) { writeFileSync(`${tmp}plates-${n}.mjs`, readFileSync(`${art}plates-${n}.mjs`, 'utf8')); Object.assign(plates, (await import(`${tmp}plates-${n}.mjs`)).default); }
const { PAL } = await import(tmp + 'real.mjs'); rmSync(tmp, { recursive: true });
const list = CARDS.filter(c => !want || want.includes(c.id)), b = await pw.chromium.launch();
await Promise.all([0, 1, 2, 3].map(async k => { const p = await b.newPage({ viewport: { width: 300, height: 360 } }); for (let i = k; i < list.length; i += 4) { const c = list[i]; let s = plates[c.id](PAL[c.faction]); s = s.replace(/<rect[^>]*(width="300"|y="\d+" width="300")[^>]*\/>/g, ''); await p.setContent(`<style>*{margin:0;background:none}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" width="300" height="360" viewBox="0 0 300 360">${s}</svg>`); await p.screenshot({ path: `${root}.cache/cut/${c.id}.png`, omitBackground: true }); } }));
await b.close(); writeFileSync(root + '.cache/cut.json', JSON.stringify(list.map(c => c.id)));
execFileSync('python3', ['-c', `
import json,os
from PIL import Image
r='${root}'; os.makedirs(r+'assets/cuts',exist_ok=True); n=0
for i in json.load(open(r+'.cache/cut.json')):
    im=Image.open(r+'.cache/cut/%s.png'%i).convert('RGBA'); im.save(r+'assets/cuts/%s.webp'%i,quality=72,method=6,alpha_quality=80); n+=os.path.getsize(r+'assets/cuts/%s.webp'%i)
print('cut',n//1024,'KB')`], { stdio: 'inherit' });

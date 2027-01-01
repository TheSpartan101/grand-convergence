// Builds dist/index.html: one self-contained, readable file that runs from a web host or straight from disk.
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { build } from 'esbuild';
const R = new URL('..', import.meta.url).pathname, js = async (e, o = {}) => (await build({ entryPoints: [R + e], bundle: true, write: false, format: 'iife', target: 'es2021', charset: 'utf8', legalComments: 'none', ...o })).outputFiles[0].text;
const safe = s => s.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--');
const assets = {}; for (const k of ['cards', 'cuts', 'stand', 'frames', 'places', 'people', 'table']) for (const f of readdirSync(`${R}assets/${k}`)) assets[`${k}/${f.replace('.webp', '')}`] = readFileSync(`${R}assets/${k}/${f}`).toString('base64');
const font = (n, f, w) => `@font-face{font-family:'${n}';font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${readFileSync(`${R}assets/fonts/${f}.woff2`).toString('base64')}) format('woff2')}`;
const css = font('Grenze Gotisch', 'gotisch', '100 900') + font('Alegreya Sans', 'as400', 400) + font('Alegreya Sans', 'as700', 700) + readFileSync(R + 'src/ui/style.css', 'utf8');
const [app, worker] = await Promise.all([js('src/ui/main.js'), js('src/ui/worker.js')]);
const html = readFileSync(R + 'src/index.html', 'utf8').replace('/*CSS*/', () => css).replace('/*DATA*/', () => safe(`window.GC_ASSETS=${JSON.stringify(assets).replace(/","/g, '",\n"')};\nwindow.GC_WORKER=${JSON.stringify(worker)};`)).replace('/*APP*/', () => safe(app));
mkdirSync(R + 'dist', { recursive: true }); writeFileSync(R + 'dist/index.html', html);
console.log(`dist/index.html ${(html.length / 1e6).toFixed(2)} MB`);

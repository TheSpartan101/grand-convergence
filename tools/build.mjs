// Builds dist/: a small index.html, the game, and the pictures in eight parts beside it. It runs from a web host or straight from disk:
// every part is an ordinary script, because a page opened from disk may not fetch files. Each part is named after its contents, so a
// browser never mixes two versions, and a part that did not change need not be downloaded again.
import { readFileSync, writeFileSync, readdirSync, mkdirSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { build } from 'esbuild';
const R = new URL('..', import.meta.url).pathname, D = R + 'dist/', b64 = p => readFileSync(R + 'assets/' + p).toString('base64');
const js = async (e, o = {}) => (await build({ entryPoints: [R + e], bundle: true, write: false, format: 'iife', target: 'es2021', charset: 'utf8', legalComments: 'none', ...o })).outputFiles[0].text;
const font = (n, f, w) => `@font-face{font-family:'${n}';font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${b64(`fonts/${f}.woff2`)}) format('woff2')}`;
const css = font('Grenze Gotisch', 'gotisch', '100 900') + font('Alegreya Sans', 'as400', 400) + font('Alegreya Sans', 'as700', 700) + readFileSync(R + 'src/ui/style.css', 'utf8');

/** Every picture, in one of eight parts. Its name decides which, so a new picture changes one part and not all of them. */
const pics = ['cards', 'cuts', 'stand', 'frames', 'places', 'people', 'table'].flatMap(k => readdirSync(`${R}assets/${k}`).filter(f => f.endsWith('.webp')).map(f => [`${k}/${f.slice(0, -5)}`, b64(`${k}/${f}`)]));
const sha = t => createHash('sha256').update(t).digest('hex'), parts = Array.from({ length: 8 }, () => ({ size: 0, of: [] })); for (const p of pics) { const t = parts[parseInt(sha(p[0]).slice(0, 6), 16) % 8]; t.size += p[1].length; t.of.push(p); }
const [app, worker] = await Promise.all([js('src/ui/main.js'), js('src/ui/worker.js')]);

rmSync(D + 'parts', { recursive: true, force: true }); mkdirSync(D + 'parts', { recursive: true });
const put = (name, text) => { const f = `parts/${name}-${sha(text).slice(0, 10)}.js`; writeFileSync(D + f, text); return f; };
const files = parts.map((p, i) => put('art' + (i + 1), `Object.assign(window.GC_ASSETS ??= {}, {\n${p.of.map(([k, d]) => `${JSON.stringify(k)}:"${d}"`).join(',\n')}\n});\n`)), game = put('game', `window.GC_WORKER=${JSON.stringify(worker)};\n${app}`);

/** The grid on the coins. A square lights as each part of the pictures arrives; the middle one is blank, as it always was. */
const GRID = ['hollowmere', 'cairn', 'skarnspire', 'rootholm', null, 'cindermarch', 'lanternquay', 'ossuary', 'gloamgate'], wait = GRID.map(id => `<i${id ? '' : ' class="blank"'}>${id ? `<img src="data:image/webp;base64,${b64(`wait/${id}.webp`)}" alt="">` : ''}</i>`).join('\n');
const html = readFileSync(R + 'src/index.html', 'utf8').replace('/*CSS*/', () => css).replace('<!--GRID-->', () => wait).replace('/*FILES*/', () => JSON.stringify(files)).replace('/*GAME*/', () => JSON.stringify(game));
writeFileSync(D + 'index.html', html);
const mb = n => (n / 1e6).toFixed(2) + ' MB'; console.log(`dist/index.html ${mb(html.length)}, game ${mb(app.length + worker.length)}, pictures ${mb(parts.reduce((n, p) => n + p.size, 0))} in ${files.length} parts of at most ${mb(Math.max(...parts.map(p => p.size)))}`);

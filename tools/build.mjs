// Builds dist/: a small index.html, the game, and the pictures in parts beside it: a few that must be here before play begins, and the rest, which come while it goes on. It runs from a web host or straight from disk:
// every part is an ordinary script, because a page opened from disk may not fetch files. Each part is named after its contents, so a
// browser never mixes two versions, and a part that did not change need not be downloaded again.
import { readFileSync, writeFileSync, readdirSync, mkdirSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { build } from 'esbuild';
import { first } from './first.mjs';
const R = new URL('..', import.meta.url).pathname, WEB = process.argv.includes('--board'), D = R + (process.argv.find(a => a.startsWith('--out='))?.slice(6) || 'dist') + '/', b64 = p => readFileSync(R + 'assets/' + p).toString('base64');
const js = async (e, o = {}) => (await build({ entryPoints: [R + e], bundle: true, write: false, format: 'iife', target: 'es2021', charset: 'utf8', legalComments: 'none', ...o })).outputFiles[0].text;
const font = (n, f, w) => `@font-face{font-family:'${n}';font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${b64(`fonts/${f}.woff2`)}) format('woff2')}`;
const css = font('Grenze Gotisch', 'gotisch', '100 900') + font('Alegreya Sans', 'as400', 400) + font('Alegreya Sans', 'as700', 700) + readFileSync(R + 'src/ui/style.css', 'utf8');

/** Every picture, in one of ten parts. Its name decides which, so a new picture changes one part and not all of them. */
const pics = ['cards', 'cuts', 'fore', 'stand', 'frames', 'places', 'people', 'moods', 'table'].flatMap(k => readdirSync(`${R}assets/${k}`).filter(f => f.endsWith('.webp')).map(f => [`${k}/${f.slice(0, -5)}`, b64(`${k}/${f}`)]));
const sha = t => createHash('sha256').update(t).digest('hex'), FIRST = 4, REST = 6, parts = Array.from({ length: FIRST + REST }, () => ({ size: 0, of: [] })); for (const p of pics) { const n = parseInt(sha(p[0]).slice(0, 6), 16), t = parts[first(p[0]) ? n % FIRST : FIRST + (n % REST)]; t.size += p[1].length; t.of.push(p); }
const [app, worker] = await Promise.all([js('src/ui/main.js'), js('src/ui/worker.js')]);

rmSync(D + 'parts', { recursive: true, force: true }); mkdirSync(D + 'parts', { recursive: true });
const put = (name, text) => { const f = `parts/${name}-${sha(text).slice(0, 10)}.js`; writeFileSync(D + f, text); return f; };
// On a web host the rest are ordinary files, fetched when something shows them; an opened page cannot do that as surely, and gets them in parts.
const names = {}; if (WEB) { rmSync(D + 'pics', { recursive: true, force: true }); for (const p of parts.slice(FIRST)) for (const [k, d] of p.of) { const b = Buffer.from(d, 'base64'); names[k] = createHash('sha256').update(b).digest('hex').slice(0, 8); mkdirSync(D + 'pics/' + k.split('/')[0], { recursive: true }); writeFileSync(`${D}pics/${k}.${names[k]}.webp`, b); } parts.length = FIRST; }
const files = parts.map((p, i) => put(i < FIRST ? 'first' + (i + 1) : 'art' + (i - FIRST + 1), `Object.assign(window.GC_ASSETS ??= {}, {\n${p.of.map(([k, d]) => `${JSON.stringify(k)}:"${d}"`).join(',\n')}\n});\n`)), game = put('game', `${WEB ? `window.GC_PICS=${JSON.stringify(names)};\n` : ''}window.GC_WORKER=${JSON.stringify(worker)};\n${app}`);

/** The grid on the coins. The squares light as the first pictures arrive; the middle one is blank, as it always was. */
const GRID = ['hollowmere', 'cairn', 'skarnspire', 'rootholm', null, 'cindermarch', 'lanternquay', 'ossuary', 'gloamgate'], wait = GRID.map(id => `<i${id ? '' : ' class="blank"'}>${id ? `<img src="data:image/webp;base64,${b64(`wait/${id}.webp`)}" alt="">` : ''}</i>`).join('\n');
const html = readFileSync(R + 'src/index.html', 'utf8').replace('/*CSS*/', () => css).replace('<!--GRID-->', () => wait).replace('/*FIRST*/', () => JSON.stringify(files.slice(0, FIRST))).replace('/*REST*/', () => JSON.stringify(files.slice(FIRST))).replace('/*GAME*/', () => JSON.stringify(game)).replace('<head>', h => (WEB ? h + '\n<meta name="board" content="/board/">' : h)); // where the world's board can be asked for: see docs/WORLDWIDE.md
writeFileSync(D + 'index.html', html); writeFileSync(D + '_headers', '/parts/*\n  Cache-Control: public, max-age=31536000, immutable\n/pics/*\n  Cache-Control: public, max-age=31536000, immutable\n'); // a part is named after what is in it, so a browser may keep it for good
const mb = n => (n / 1e6).toFixed(2) + ' MB'; console.log(`dist/index.html ${mb(html.length)}, game ${mb(app.length + worker.length)}, pictures ${mb(parts.reduce((n, p) => n + p.size, 0))} (${mb(parts.slice(0, FIRST).reduce((n, p) => n + p.size, 0))} before play) in ${files.length} parts of at most ${mb(Math.max(...parts.map(p => p.size)))}`);

// Photographs each region's landmark in the game's own 3D view, through a longer lens. They go to .cache/scenes, to look at; the game itself shows the paintings in tools/atelier/lands.js.
// usage: node tools/scenes.mjs [region,region]   (build first)
import { execFileSync } from 'node:child_process'; import { mkdirSync, writeFileSync } from 'node:fs';
import { launch, open } from './e2e-lib.mjs';
const root = new URL('..', import.meta.url).pathname, out = root + '.cache/scenes'; mkdirSync(out, { recursive: true });
/** Where the camera looks (a tile of the region), and how: width of the view in tiles, tilt, how soon things go soft. */
const SHOT = {
  lanternquay: [9, 18, 17, 0.36], rootholm: [14, 17, 17, 0.5], ossuary: [31, 11, 17, 0.4], hollowmere: [14, 14, 18, 0.4], gloamgate: [14, 15, 18, 0.4],
  cairn: [12, 14, 17, 0.5], cindermarch: [31, 15, 18, 0.4], skarnspire: [14, 14, 18, 0.4], unwritten: [22, 16, 20, 0.45],
  title: [13, 17, 25, 0.3], // the harbour, for the first screen and for tables that are nowhere in particular
};
const AT = { title: 'lanternquay' }, want = process.argv[2]?.split(',') || Object.keys(SHOT), b = await launch();
await Promise.all([0, 1, 2].map(async k => {
  for (let i = k; i < want.length; i += 3) {
    const id = want[i], [x, y, wide, pitch] = SHOT[id], p = await open(b, { w: 1024, h: 640 });
    const all = ['lanternquay', 'rootholm', 'ossuary', 'hollowmere', 'gloamgate', 'cairn', 'cindermarch', 'skarnspire'];
    const url = await p.evaluate(async ({ at, x, y, wide, pitch, all }) => {
      const S = __GC.S, [ox, oz] = __GC.world.origin(at); Object.assign(S, { turned: all, visited: [...all, 'unwritten'], scenes: ['opening', 'afterThree', 'allEight'], gate: true }); Object.assign(S.world, { map: 'over', x: ox + x, y: oz + y }); S.settings.motion = true; __GC.fine = 1;
      __GC.go('world'); const R = __GC.walk, fov = 0.5, a = 1.6; R.shot = { lens: { wide, fov, pitch, dist: wide / a / 2 / Math.tan(fov / 2), deep: 5, reach: 22 } };
      const cv = document.querySelector('#wc'); for (let t = 0; t < 400; t++) { await new Promise(r => requestAnimationFrame(r)); if (R.lit?.ready && t > 6) break; } return new Promise(r => requestAnimationFrame(() => r(cv.toDataURL('image/png'))));
    }, { at: AT[id] || id, x, y, wide, pitch, all });
    writeFileSync(`${out}/${id}.png`, Buffer.from(url.split(',')[1], 'base64')); if (p.errors.length) console.log(id, p.errors[0]); await p.context().close();
  }
}));
await b.close(); execFileSync('python3', ['-c', `
import sys
from PIL import Image
r=sys.argv[1]; n=0
for i in sys.argv[2].split(','):
    im=Image.open(r+'.cache/scenes/%s.png'%i).convert('RGB').resize((1024,640),Image.LANCZOS); p=r+'.cache/scenes/%s.webp'%i; im.save(p,'WEBP',quality=70,method=6)
    import os; n+=os.path.getsize(p)
print(n//1024,'KB')`, root, want.join(',')], { stdio: 'inherit' }); console.log(want.length, 'scenes');

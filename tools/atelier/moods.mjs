// The faces people pull. Each portrait is painted five more times (see MOODS in folk.js), and only what changed is kept, side by side, as assets/moods/<person>.
// usage: node tools/atelier/moods.mjs [person,person]   (none: everybody; paint the portraits first with make.mjs)
import { execFileSync } from 'node:child_process'; import { mkdirSync } from 'node:fs'; import { FACES, MOODY } from './faces.js'; import { MOODS } from './folk.js';
const root = new URL('../..', import.meta.url).pathname, out = root + '.cache/atelier', who = process.argv[2]?.split(',') || MOODY; mkdirSync(out, { recursive: true }); mkdirSync(root + 'assets/moods', { recursive: true });
const jobs = who.flatMap(w => ['who-' + w, ...MOODS.map(m => `mood-${m}-${w}`)]), said = execFileSync('node', [root + 'tools/atelier/pull.mjs', out, jobs.join(',')], { encoding: 'utf8', maxBuffer: 1e8 }); if (/FAIL|rror/.test(said)) console.log(said);
execFileSync('python3', ['-c', `
import sys,os
from PIL import Image,ImageOps,ImageFilter,ImageChops
from concurrent.futures import ProcessPoolExecutor
r,who,moods,left=sys.argv[1],sys.argv[2].split(','),sys.argv[3].split(','),sys.argv[4].split(',')
BOX=(78,102,246,258) # the face, in a portrait 360 across; the page lays it back at the same place (.face i in style.css)
def see(j,w):
    im=Image.open(r+'.cache/atelier/%s.png'%j).convert('RGB'); im=im.crop((0,0,im.width,im.width)); im=ImageOps.mirror(im) if w in left else im; return im.resize((360,360),Image.LANCZOS).crop(BOX)
def go(w):
    a=see('who-'+w,w); W,H=a.size; o=Image.new('RGBA',(W*len(moods),H),(0,0,0,0))
    for k,m in enumerate(moods):
        b=see('mood-%s-%s'%(m,w),w); d=ImageChops.difference(a,b).split(); d=ImageChops.lighter(ImageChops.lighter(d[0],d[1]),d[2]).point(lambda v:255*(v>16)).filter(ImageFilter.MedianFilter(3)).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(1.5)); b=b.convert('RGBA'); b.putalpha(d); o.paste(b,(W*k,0))
    p=r+'assets/moods/%s.webp'%w; o.save(p,'WEBP',method=6,quality=66,alpha_quality=50); return os.path.getsize(p)
with ProcessPoolExecutor() as ex: n=list(ex.map(go,who))
print('%d people, %d KB'%(len(n),sum(n)//1024))`, root, who.join(','), MOODS.join(','), Object.keys(FACES).filter(i => /\bf: -1/.test(FACES[i])).join(',')], { stdio: 'inherit' });

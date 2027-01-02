// Paints the cards and writes them into assets: cards, cut-out subjects for bred cards and the world's beasts, frames and the card back.
// A legendary's subject is also painted whole, as stand-<card>, for its entrance at the table.
// Portraits are the plates called who-<person>, boards board-<region>, squares tile-<element>, eggs egg-<faction>, the nest nest-back and nest-front, crests crest-<region>, the laws' seals seal-<rule>, the rooms of the Halls room-<name>, the map's hearsay rumour-<region>, the prologue plate-<name>, the chart's squares wide-atlas-<region>, what lies over the world hud-<name>, and the papers of the Halls sheet-<name>.
// usage: node tools/atelier/make.mjs [ids] [--frames] [--again]   (no ids: every plate there is; --again only saves what was last painted, at a new size)
import { execFileSync } from 'node:child_process'; import { mkdirSync } from 'node:fs'; import { FACES } from './faces.js'; import { PANES } from './panes.js'; import { CARDS } from '../../src/data/cards.js';
const root = new URL('../..', import.meta.url).pathname, out = root + '.cache/atelier', frames = process.argv.includes('--frames'), want = process.argv.slice(2).find(a => !a.startsWith('--')); mkdirSync(out, { recursive: true });
// Everyone looks right once saved, towards their own words; the far seat at a table is turned round by the page.
const left = Object.keys(FACES).filter(i => /\bf: -1/.test(FACES[i])).map(i => 'who-' + i);
const grand = new Set(CARDS.filter(c => c.rarity === 'legendary').map(c => c.id));
const list = want ? want.split(',') : execFileSync('node', [root + 'tools/atelier/pull.mjs', out, '--list'], { encoding: 'utf8' }).trim().split(','), jobs = [...(frames ? ['frame-lantern', 'frame-choir', 'frame-root', 'frame-kiln', 'frame-storm', 'frame-lost', 'frame-none', 'frame-back'] : []), ...(want === 'none' ? [] : list.flatMap(i => (/^(who|board|tile|plate|room|rumour|wide|fore|title)-/.test(i) ? [i] : /^(egg-|nest-|keep-|hud-|sheet-|crest-|seal-|lamp-|medal$|rosette$|bough$|hand-arms$|forge-rail$)/.test(i) ? ['cut-' + i] : [i, 'cut-' + i, 'fore-' + i, ...(grand.has(i) ? ['stand-' + i] : [])])))];
if (!process.argv.includes('--again')) console.log(execFileSync('node', [root + 'tools/atelier/pull.mjs', out, jobs.map(j => (j === 'title-dealer' ? 'cut-dealer' : j)).join(',')], { encoding: 'utf8', maxBuffer: 1e8 }).split('\n').filter(l => /FAIL|rror/.test(l)).join('\n') || `${jobs.length} painted`);
execFileSync('python3', ['-c', `
import sys,os,json
from PIL import Image,ImageOps,ImageDraw,ImageFilter,ImageChops
from concurrent.futures import ProcessPoolExecutor
r,jobs,left,panes=sys.argv[1],sys.argv[2].split(','),sys.argv[3].split(','),json.loads(sys.argv[4])
def glaze(im,p): # cut the panes out of a room's window, and leave the bars; a breath of paint stays on the glass
    m=Image.new('L',im.size,255); d=ImageDraw.Draw(m); k=im.width/640; at=lambda q:((q[0]+170)*k,q[1]*k)
    for o in p['open']: d.polygon([at(q) for q in o],fill=26)
    for x0,y0,x1,y1,w in p['bars']: d.line([at((x0,y0)),at((x1,y1))],fill=255,width=max(2,round(w*2*k+2)))
    im=im.convert('RGBA'); im.putalpha(m); return im
def graphite(im,size): # a painting as somebody would have sketched it: the lines, a little hatching where it is dark, the tooth of the paper, and nothing at the edges
    import random; g=ImageOps.grayscale(im.convert('RGB')).resize((size[0]*2,size[1]*2),Image.LANCZOS); w,h=g.size; soft=ImageOps.invert(g).filter(ImageFilter.GaussianBlur(9))
    line=ImageChops.invert(Image.frombytes('L',g.size,bytes(min(255,a*255//(256-b)) for a,b in zip(g.tobytes(),soft.tobytes()))))
    hatch=Image.new('L',g.size,0); d=ImageDraw.Draw(hatch); q=random.Random(4)
    for x in range(-h,w,7): k=q.randint(-2,2); d.line([(x+k,h),(x+h*.62+k,0)],fill=q.randint(130,220),width=2)
    dark=g.filter(ImageFilter.GaussianBlur(2)).point(lambda v:max(0,min(255,int((196-v)*1.5)))); tone=ImageChops.multiply(hatch,dark).point(lambda v:int(v*.62)); wash=dark.point(lambda v:int(v*.26))
    a=ImageChops.lighter(line.point(lambda v:min(255,int(v*1.25))),ImageChops.lighter(tone,wash)); tooth=Image.effect_noise(g.size,70).filter(ImageFilter.GaussianBlur(.8)).point(lambda v:max(0,min(255,int(226+(v-128)*1.1)))); a=ImageChops.multiply(a,tooth)
    edge=Image.new('L',(w//8,h//8),0); ImageDraw.Draw(edge).rounded_rectangle((3,1,w//8-4,h//8-3),9,fill=255); a=ImageChops.multiply(a,edge.filter(ImageFilter.GaussianBlur(2.4)).resize(g.size,Image.BICUBIC))
    out=Image.new('RGBA',g.size,(74,64,58,0)); out.putalpha(a); return out
def go(j):
    im=Image.open(r+'.cache/atelier/%s.png'%('cut-dealer' if j=='title-dealer' else j))
    if j.startswith('frame-'): kind,i,size,o='frames',j[6:],(720,864),dict(quality=60,alpha_quality=74)
    elif j.startswith('cut-egg-'): kind,i,size,o='table',j[4:],(360,432),dict(quality=74,alpha_quality=86)
    elif j.startswith('cut-keep-'): kind,i,size,o='table',j[4:],(240,288),dict(quality=78,alpha_quality=86)
    elif j.startswith(('cut-crest-','cut-seal-')): kind,i,size,o='table',j[4:],(300,300) if 'crest' in j else (176,176),dict(quality=78,alpha_quality=86); b=im.getchannel('A').point(lambda a:255*(a>10)).getbbox(); q=max(b[2]-b[0],b[3]-b[1])//2+6; x,y=(b[0]+b[2])//2,(b[1]+b[3])//2; im=im.crop((x-q,y-q,x+q,y+q))
    elif j.startswith('cut-lamp-'): kind,i,size,o='table',j[4:],((380,432) if j.endswith('cup') else (176,384)),dict(quality=80,alpha_quality=88); im=im.crop((40,120,1160,1393) if j.endswith('cup') else (336,60,864,1212))
    elif j.startswith('cut-hud-'): b=im.getchannel('A').point(lambda a:255*(a>10)).getbbox(); im=im.crop(b); kind,i,o='table',j[4:],dict(quality=84,alpha_quality=90); m={'won':760,'lost':760,'scroll':600,'page':600,'strap':700,'rail':120,'dial':232,'sky':208,'needle':44,'note':560,'beam':1000,'tray-a':480,'tray-z':480,'gem-a':72,'gem-z':72,'point':80,'tray-p':480,'disc':300,'vane':92}.get(j[8:],440 if 'silk' in j else 340 if 'blow' in j else 144); size=(m,m if j=='cut-hud-sky' else round(m*im.height/im.width))
    elif j.startswith('cut-sheet-'): b=im.getchannel('A').point(lambda a:255*(a>10)).getbbox(); im=im.crop(b); kind,i,o='table',j[4:],dict(quality=80,alpha_quality=88); m={'flap':760,'post':480,'card':480,'hand':150}.get(j[10:],600); size=(m,round(m*im.height/im.width))
    elif j in ('cut-hand-arms','cut-forge-rail'): kind,i,size,o='table',j[4:],(750,900),dict(quality=74,alpha_quality=84)
    elif j=='cut-bough': kind,i,size,o='table','bough',(1500,330),dict(quality=74,alpha_quality=84); im=im.crop((0,590,1200,854))
    elif j=='cut-rosette': kind,i,size,o='table','rosette',(200,260),dict(quality=78,alpha_quality=86); im=im.crop((212,136,988,1145))
    elif j=='title-dealer': # his light is painted in, so that no phone has to work it out again sixty times a second
      kind,i,size,o='table',j,(1000,1060),dict(quality=60,alpha_quality=80)
      fig=im.resize((800,960),Image.LANCZOS); im=Image.new('RGBA',size,(0,0,0,0)); al=Image.new('L',size,0); al.paste(fig.getchannel('A'),(100,100))
      for blur,c,k in ((30,(255,176,80),.9),(6,(255,226,160),1)): g=Image.new('RGBA',size,c+(0,)); g.putalpha(al.filter(ImageFilter.GaussianBlur(blur)).point(lambda v,k=k:int(v*k))); im.alpha_composite(g)
      im.alpha_composite(fig,(100,100)) # the First Dealer over the first page: the card's own figure, cut-dealer, at a size to tower
    elif j=='cut-medal': kind,i,size,o='table','medal',(360,432),dict(quality=76,alpha_quality=86)
    elif j.startswith('cut-nest-'): kind,i,size,o='table',j[4:],(720,456),dict(quality=70,alpha_quality=80); im=im.crop((0,520,1200,1280))
    elif j.startswith('cut-'): kind,i,size,o='cuts',j[4:],(300,360),dict(quality=74,alpha_quality=84)
    elif j.startswith('title-'): kind,i,size,o='table',j,(1600,900),dict(quality=60,alpha_quality=86) if j=='title-back' else dict(quality=40,alpha_quality=70,method=6); im=im.crop((0,680,2560,2120))
    elif j.startswith('fore-'): kind,i,size,o='fore',j[5:],(300,360),dict(quality=1,alpha_quality=52); a=im.getchannel('A').point(lambda v:0 if v<22 else v); im=Image.new('RGBA',im.size,(0,0,0,0)); im.putalpha(a) # only where there is something before the creature: its colours are the painting's
    elif j.startswith('stand-'): im=im.crop(im.getchannel('A').point(lambda a:255*(a>10)).getbbox()); k=min(760/im.width,760/im.height); kind,i,size,o='stand',j[6:],(round(im.width*k),round(im.height*k)),dict(quality=72,alpha_quality=80)
    elif j.startswith('who-'): kind,i,size,o='people',j[4:],(360,360),dict(quality=76); im=im.crop((0,0,im.width,im.width)); im=ImageOps.mirror(im) if j in left else im
    elif j.startswith('board-'): kind,i,size,o='table',j,(900,1080),dict(quality=66)
    elif j.startswith('plate-'): kind,i,size,o='table',j,(900,1080),dict(quality=67)
    elif j.startswith('wide-atlas-'): kind,i,size,o='table',j[5:],(800,582),dict(quality=70); im=im.crop((0,472,2560,2334))
    elif j.startswith('wide-') and not j.startswith('wide-in-'): kind,i,size,o=('table',j,(1920,1080),dict(quality=74)) if j in ('wide-title','wide-hollow') else ('places',j[5:],(420,504) if j.startswith('wide-kin-') else (1200,675) if j.startswith('wide-pair-') else (1440,810),dict(quality=66 if j.startswith('wide-pair-') else 72)); im=im.crop((680,680,1880,2120)) if j.startswith('wide-kin-') else im.crop((0,680,2560,2120))
    elif j.startswith('wide-in-'): kind,i,size,o='places',j[5:],(1440,810),dict(quality=72,alpha_quality=80); im=glaze(im.crop((0,680,2560,2120)),panes[j[8:]])
    elif j.startswith('room-'): kind,i,size,o='table',j,(1100,440),dict(quality=72); im=im.crop((0,480,1200,960))
    elif j.startswith('rumour-'): kind,i,size,o='table',j,(400,278),dict(quality=50,alpha_quality=46); im=graphite(im.crop((0,232,1200,1066)),size)
    elif j.startswith('tile-'): kind,i,size,o='table',j,(300,360),dict(quality=66)
    else: kind,i,size,o='cards',j,(600,720),dict(quality=70)
    im=im.convert('RGBA' if (kind not in ('cards','people','table') or j.startswith(('cut-','rumour-','title-'))) and j not in ('frame-back','title-back') else 'RGB').resize(size,Image.LANCZOS); os.makedirs(r+'assets/'+kind,exist_ok=True); p=r+'assets/%s/%s.webp'%(kind,i); im.save(p,'WEBP',method=6,**o); return kind,os.path.getsize(p)
with ProcessPoolExecutor() as ex:
    n={}
    for k,s in ex.map(go,jobs): n[k]=n.get(k,0)+s
print({k:str(v//1024)+' KB' for k,v in n.items()})`, root, jobs.join(','), left.join(','), JSON.stringify(PANES)], { stdio: 'inherit' });

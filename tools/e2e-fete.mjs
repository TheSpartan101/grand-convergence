// The flags of a Hold that has been won: they go up once, while you watch and walk about, and after that they are simply there.
import { open } from './e2e-lib.mjs';
const need = (ok, why) => { if (!ok) throw new Error(why); }, S = (p, f, a) => p.evaluate(f, a);
export const feteSuites = b => ({
  async fete(o) {
    const p = await open(b, o); await S(p, () => { window.said = []; new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(e => e.classList?.contains('toast') && said.push(e.textContent)))).observe(document.body, { childList: true }); });
    const go = (hold, x, y) => S(p, ([hold, x, y]) => { const S = __GC.S, [i, j] = __GC.world.origin(hold); if (!S.scenes.includes('opening')) S.scenes.push('opening'); S.beat.pim = 1; if (!S.met.includes('pim')) S.met.push('pim'); S.visited = ['lanternquay', 'rootholm']; Object.assign(S.world, { map: 'over', x: i + x, y: j + y, min: 1290, dir: 2 }); __GC.go('halls'); __GC.go('world'); }, [hold, x, y]), up = () => S(p, () => [__GC.walk.lit.hung, Object.keys(__GC.S.world.flags).filter(k => k.startsWith('fete:')), said.filter(t => /flags/.test(t)).length]);
    await go('lanternquay', 22, 16); await p.waitForFunction(() => __GC.walk?.lit?.ready); need((await up()).flat().join() === '0,0', 'nobody hangs out flags before the Hold is won');
    await S(p, () => { __GC.S.turned = ['lanternquay']; }); await p.waitForFunction(() => __GC.walk.lit.hung === 1); need((await up())[2] === 0 && !(await up())[1].length, 'with Animation off they are up at once, and the show is kept for later');
    await S(p, () => { __GC.S.settings.motion = true; document.documentElement.classList.remove('still'); document.body.classList.remove('still'); }); await go('lanternquay', 22, 16); await p.waitForFunction(() => said.some(t => /harbour is hanging out its flags/.test(t))); need(!(await up())[1].length, 'it has only begun');
    const from = await S(p, () => [__GC.S.world.x, __GC.S.world.y]); await p.keyboard.down('ArrowUp'); await p.waitForFunction(y => __GC.S.world.y < y, from[1]); await p.keyboard.up('ArrowUp'); // you can walk about in the middle of it
    await p.waitForFunction(() => __GC.S.world.flags['fete:lanternquay'] && __GC.walk.lit.hung === 1, null, { timeout: 20000 }); await go('rootholm', 20, 16); await p.waitForTimeout(500); await go('lanternquay', 22, 16); await p.waitForFunction(() => __GC.walk.lit.hung === 1); await p.waitForTimeout(700); const t = await up(); need(t[2] === 1 && t[1].join() === 'fete:lanternquay', 'it happens once: ' + JSON.stringify(t));
    await S(p, () => { __GC.S.settings.flat = true; }); await go('lanternquay', 22, 16); await p.waitForTimeout(300); need(await S(p, () => !__GC.walk.lit), 'the flat view does without'); return p;
  },
});

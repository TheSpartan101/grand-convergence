// The flags of a Hold that has been won: they go up once, while you watch and walk about, and after that they are simply there. And the caves, each with its own things in it.
import { open } from './e2e-lib.mjs';
const need = (ok, why) => { if (!ok) throw new Error(why); }, S = (p, f, a) => p.evaluate(f, a);
export const feteSuites = b => ({
  /** A chest with a card in it, moving and still: the chest opens, the card is shown and taken, and you can look closer and come back to it. One with only shards just says so. */
  async finds(o) {
    const p = await open(b, o), chest = (id, moving) => S(p, ([id, moving]) => { const S = __GC.S, W = __GC.world, q = W.area('lanternquay').objs.find(q => q.id === id), [i, j] = W.origin('lanternquay'), [dx, dy, dir] = [[0, 1, 2], [1, 0, 3], [-1, 0, 1], [0, -1, 0]].find(([a, c]) => W.walkable(S, 'over', i + q.x + a, j + q.y + c)); if (!S.scenes.includes('opening')) { S.scenes.push('opening'); S.beat.pim = 1; S.met.push('pim'); S.visited = ['lanternquay']; } S.owned = S.owned.filter(c => c !== 'tollgull'); S.known = S.known.filter(c => c !== 'tollgull'); delete S.world.flags['chest:' + id]; S.settings.motion = moving; if (moving) document.querySelectorAll('.still').forEach(e => e.classList.remove('still')); Object.assign(S.world, { map: 'over', x: i + q.x + dx, y: j + q.y + dy, dir, min: 900 }); window.__n = S.shards; __GC.go('cards'); __GC.go('world'); }, [id, moving]);
    for (const moving of [false, true]) {
      await chest('lq_wood', moving); await p.waitForFunction(() => __GC.walk?.lit?.ready, null, { timeout: 30000 }); await p.locator('[data-do="wact"]').first().click(); await p.waitForSelector('.reveal .babe .card', { timeout: 20000 }); need(/Toll Gull/.test(await p.locator('.reveal h1').innerText()) && /30 shards/.test(await p.locator('.reveal').innerText()), 'what it is, and what came with it'); need(await S(p, () => __GC.S.owned.includes('tollgull') && __GC.S.shards === window.__n + 30 && __GC.S.world.flags['chest:lq_wood'] === 1), 'it is yours already');
      await p.waitForTimeout(moving ? 1900 : 100); await p.locator('.reveal [data-do="inspect:tollgull"]').click(); await p.waitForSelector('.insp'); await p.locator('.ov:not(.under) .x').click(); await p.waitForFunction(() => !document.querySelector('.insp')); need(await p.locator('.reveal').isVisible(), 'back to where you were'); await p.locator('.reveal [data-do="close"]').click(); await p.waitForFunction(() => !document.querySelector('.ov') && !__GC.walk.busy); need(!p.errors.length, p.errors.join(' '));
    }
    await chest('lq_pond', true); await p.waitForFunction(() => __GC.walk?.lit?.ready, null, { timeout: 30000 }); await p.locator('[data-do="wact"]').first().click(); await p.waitForFunction(() => [...document.querySelectorAll('.toast')].some(t => /shards/.test(t.textContent)), null, { timeout: 20000 }); need(!await p.locator('.ov').count(), 'nothing to take'); await p.waitForFunction(() => !__GC.walk.busy); return p;
  },
  /** An egg opens along its gold, whichever way its parents were laid, and the card that was in it is left standing there with its name and its buttons. */
  async hatching(o) {
    const p = await open(b, o);
    for (const [id, how] of [['x1.wickmoth.pyredrake', 'beside'], ['x2.leviathan.hollowstag', 'under']]) {
      await S(p, id => { const S = __GC.S; S.tally.played = 40; S.scenes.push('opening', 'afterThree'); for (const k of ['pyredrake', 'hollowstag', 'leviathan', 'wickmoth']) if (!S.owned.includes(k)) S.owned.push(k); S.eggs = [{ id, had: 5, need: 5 }]; S.settings.motion = true; document.querySelectorAll('.still').forEach(e => e.classList.remove('still')); __GC.go('nest'); }, id);
      await p.locator(`[data-do="hatch:${id}"]`).first().click(); await p.waitForSelector(`.ov .shells.${how} > div:nth-child(2) svg`); need(await p.locator('.ov .shells svg').count() === 2, 'two halves of shell');
      await p.waitForFunction(() => getComputedStyle(document.querySelector('.ov .eggy')).visibility === 'hidden' && getComputedStyle(document.querySelector('.ov .after .btn')).opacity === '1'); await p.waitForTimeout(700); need(await S(p, id => __GC.S.owned.includes(id) && !__GC.S.eggs.length, id), 'it is yours'); need(await S(p, () => { const q = document.querySelector('.ov .sheet'); return q.scrollWidth - q.clientWidth; }) <= 0, 'nothing runs off the side');
      const r = await p.locator('.ov [data-do="close"].btn').boundingBox(); need(r && r.width > 40, 'you can welcome it'); await p.locator('.ov [data-do="close"].btn').click(); await p.waitForSelector('.ov', { state: 'detached' }); need(!p.errors.length, p.errors.join(' '));
    }
    return p;
  },
  /** Into all eight caves, at the finest drawing and the plainest, moving and still: each is furnished, you can walk in it, and nothing goes wrong. */
  async caves(o) {
    const p = await open(b, o); await S(p, () => { const S = __GC.S; S.scenes.push('opening'); S.beat.pim = 1; S.met.push('pim'); __GC.keepLit = 1; }); const ids = await S(p, () => Object.keys(__GC.world.CAVES)); need(ids.length === 8, 'eight caves');
    for (const [n, id] of ids.entries()) {
      await S(p, ([id, n]) => { const S = __GC.S, W = __GC.world, out = W.area(id).objs.find(q => q.k === 'cave'); __GC.fine = n % 2; S.settings.motion = n % 4 < 2; if (!S.visited.includes(W.CAVES[id].region)) S.visited.push(W.CAVES[id].region); Object.assign(S.world, { map: id, x: out.x, y: out.y - 1, dir: 0, exit: null }); __GC.go('halls'); __GC.go('world'); }, [id, n]);
      await p.waitForFunction(() => __GC.walk?.lit?.ready, null, { timeout: 30000 }); const [x, y, key] = await S(p, () => { const w = __GC.S.world, W = __GC.world, d = [[0, -1, 'ArrowUp'], [1, 0, 'ArrowRight'], [-1, 0, 'ArrowLeft']].find(([a, b]) => W.walkable(__GC.S, w.map, w.x + a, w.y + b)); return [w.x, w.y, d[2]]; }); await p.keyboard.down(key); await p.waitForFunction(([x, y]) => __GC.S.world.x !== x || __GC.S.world.y !== y, [x, y]); await p.keyboard.up(key); need(await S(p, id => __GC.S.world.map === id, id), 'still inside ' + id); need(!p.errors.length, id + ': ' + p.errors.join(' '));
    }
    return p;
  },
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

// Never stuck: wherever a card can be opened there is a way back on the screen, however far down you have read, and it leads where you were.
import { open, act, place, playMatch, talkThrough, overflow, covered } from './e2e-lib.mjs';
const need = (ok, why) => { if (!ok) throw new Error(why); }, S = (p, f, a) => p.evaluate(f, a), wait = (p, ms) => p.waitForTimeout(ms);
/** Call an action the way a button somewhere on the page would. */
const call = (p, a) => S(p, a => { const e = document.createElement('button'); e.dataset.do = a; document.querySelector('#app').append(e); e.click(); e.remove(); }, a);
/** Which ways out can be seen and pressed, at the top of the page on top and at its foot. */
const ways = p => S(p, async () => {
  const s = document.querySelector('.ov .sheet'), see = q => { const b = s.querySelector(q); if (!b) return false; const r = b.getBoundingClientRect(), e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !!e && b.contains(e) && r.height >= 40 && r.width >= 40 && r.top >= 0 && r.bottom <= innerHeight; }, out = [];
  for (const y of [0, s.scrollHeight / 2, s.scrollHeight]) { s.scrollTop = y; await new Promise(r => requestAnimationFrame(r)); out.push([see('.x'), see('.wayout [data-do="close"]'), see('.wayout [data-do="go:world"]')]); } return out.map(l => l.map(Number).join('')).join(' ');
});
/** Move through a page by keyboard: whatever is reached must lie clear of the bar at its foot. */
const reach = p => S(p, async () => {
  const s = document.querySelector('.ov .sheet'), out = [], foot = s.querySelector('.wayout'); s.scrollTop = 0;
  for (const b of s.querySelectorAll('button:not([disabled])')) { if (!b.offsetWidth || foot.contains(b)) continue; b.focus(); await new Promise(r => requestAnimationFrame(r)); const r = b.getBoundingClientRect(); if (r.height < innerHeight / 2 && r.bottom > foot.getBoundingClientRect().top + 1) out.push(b.innerText || b.getAttribute('aria-label')); }
  s.scrollTop = 0; return out;
});
const top = p => S(p, () => document.querySelector('.ov .sheet')?.getAttribute('aria-label') || ''), at = p => S(p, () => __GC.G?.at ?? __GC.at), pages = p => p.locator('.ov').count();
/** The phone's own button. */
const back = async p => { await S(p, () => history.back()); await wait(p, 120); };
export const waySuites = b => ({
  async wayout(o) {
    const p = await open(b, o); await S(p, () => { const S = __GC.S; S.scenes.push('opening'); S.tally.played = 3; S.shards = 900; S.turned = ['lanternquay', 'rootholm']; for (const c of ['heron', 'pyredrake', 'x1.wickmoth.lampling']) { S.owned.push(c); S.known.push(c); } });
    // Every page that shows cards: open one, read to the foot of it, go back, and go to the world.
    for (const [page, sel, where] of [['cards', '[data-do^="inspect:"]', 'Back to your cards'], ['cards', '[data-do="inspect:x1.wickmoth.lampling"]', 'Back to your cards'], ['halls', null, 'Back']]) {
      await S(p, k => __GC.go(k), page); const down = () => S(p, () => document.querySelector('.screen').scrollTop); if (sel) await act(p, sel); else await call(p, 'inspect:heron'); const y = await down();
      need(await ways(p) === '111 111 111', `${page}: a way out can always be seen (${await ways(p)})`); need(!(await covered(p)).length && await overflow(p) <= 0, page + ' fits'); need(!(await reach(p)).length, `${page}: hidden behind the bar when reached by keyboard: ${await reach(p)}`); need((await p.locator('.wayout').innerText()).startsWith('‹') && (await p.locator('.wayout').innerText()).includes(where), 'it says where it leads');
      await act(p, '.wayout [data-do="close"]'); need(await pages(p) === 0 && await p.locator('.screen').count() === 1, page + ' is there again'); need(Math.abs(await down() - y) < 2, 'and where you left it');
      if (sel) await act(p, sel); else await call(p, 'inspect:heron'); await act(p, '.wayout [data-do="go:world"]'); await p.waitForSelector('#wc'); need(await pages(p) === 0, page + ': one press leads to the world');
    }
    // A card pressed while somebody waits across the table: the offer is not thrown away.
    await call(p, 'challenge:hesper'); await p.waitForSelector('.scene,.ov'); await talkThrough(p); await p.waitForSelector('.ov [data-do="startMatch"]'); const offer = await top(p); await act(p, '.ov [data-do^="inspectAny:"]'); need(await pages(p) === 2 && /^1[01]1 1[01]1 1[01]1$/.test(await ways(p)), 'the card lies on the offer'); await act(p, '[data-do^="plate:"]'); need(await pages(p) === 2, 'its painting takes its place'); await act(p, '.plate [data-do^="inspect:"]');
    await act(p, '.ov .wayout [data-do="close"]'); need(await pages(p) === 1 && await top(p) === offer, 'and the offer is there again');
    await act(p, '.ov [data-do^="inspectAny:"]'); await p.keyboard.press('Escape'); need(await pages(p) === 1 && await top(p) === offer, 'Escape shuts only the page on top'); await act(p, '[data-do="startMatch"]'); await p.waitForFunction(() => __GC.table?.());
    // The page after a match waits for its answer, so a card on it leads back to it and nowhere else.
    await playMatch(p, 5); await p.waitForSelector('.scene,[data-do="resultDone"]'); await talkThrough(p); await p.waitForSelector('[data-do="resultDone"]'); await S(p, () => { const b = document.createElement('button'); b.id = 'won'; b.textContent = 'x'; b.dataset.do = 'inspect:heron'; document.querySelector('.ov .sheet').prepend(b); }); await act(p, '#won');
    need(await pages(p) === 2 && await ways(p) === '110 110 110', `only back, from a page that is waiting (${await ways(p)})`); need(await S(p, () => [...document.querySelectorAll('.ov .insp [data-do^="pairWith:"],.ov .insp [data-do^="homeFor:"]')].every(e => !e.getClientRects().length)), 'and nothing on it leads away');
    await act(p, '.ov .wayout [data-do="close"]'); need(await pages(p) === 1 && await p.locator('[data-do="resultDone"]').count() === 1, 'the page after the match is there again'); while (await p.locator('.ov [data-do^="spoil:"]').count()) await act(p, '.ov [data-do^="spoil:"]'); await act(p, '[data-do="resultDone"]'); await wait(p, 100); await talkThrough(p); await p.waitForSelector('#wc');
    // The phone's own button steps back through the game instead of closing it.
    need(await S(p, () => !!history.state?.spare), 'a spare step is kept'); await act(p, '[data-do="go:cards"]'); await act(p, '[data-do^="inspect:"]'); await back(p); need(await pages(p) === 0 && await p.locator('.screen').count() === 1, 'first the card shuts'); await back(p); await p.waitForSelector('#wc'); need(await S(p, () => !!history.state?.spare), 'then the world, with a step still spare');
    await back(p); need(/once more/.test(await p.locator('.toast').innerText()) && !await S(p, () => !!history.state?.spare), 'and in the world it says so before you leave'); await act(p, '[data-do="go:cards"]'); need(await S(p, () => !!history.state?.spare), 'playing on keeps another'); return p;
  },
  /** The world from further away: by button, by key, by wheel and by two fingers, and it is remembered. */
  async distance(o) {
    const p = await open(b, o); await S(p, () => { __GC.S.scenes.push('opening'); __GC.go('world'); }); await p.waitForFunction(() => __GC.walk?.lit?.at || __GC.walk?.cam); const far = () => S(p, () => __GC.walk.far), usual = o.touch ? 1.35 : 1, gap = () => S(p, () => { const L = __GC.walk.lit, w = __GC.S.world; return L.place(w.x + 1, w.y)[0] - L.place(w.x, w.y)[0]; });
    need(await far() === usual && await S(p, () => __GC.S.settings.zoom === undefined), 'it stands where it suits the screen until you say'); await wait(p, 300); const before = await gap(); await act(p, '[data-do="zoom:1"]'); await wait(p, 300); need(await far() > usual && await gap() < before * 0.9, 'out shows more'); for (let i = 0; i < 3 && await p.locator('[data-do="zoom:1"]').isEnabled(); i++) await act(p, '[data-do="zoom:1"]'); need(await far() === 1.8 && await p.locator('[data-do="zoom:1"]').isDisabled(), 'as far as it goes');
    await p.keyboard.press('+'); need(await far() === 1.35, 'a key brings it nearer'); await p.keyboard.press('-'); need(await far() === 1.8, 'and another takes it back'); await wait(p, 300); need(await S(p, () => __GC.walk.lit.need) <= 72, 'there is ground enough');
    if (o.touch) { await S(p, () => { const c = document.querySelector('#wc'), f = (t, id, x, y) => c.dispatchEvent(new PointerEvent(t, { pointerId: id, pointerType: 'touch', isPrimary: id === 1, clientX: x, clientY: y, bubbles: true })); f('pointerdown', 1, 150, 420); f('pointerdown', 2, 250, 420); f('pointermove', 1, 100, 420); f('pointermove', 2, 300, 420); f('pointerup', 1, 100, 420); f('pointerup', 2, 300, 420); }); need(Math.abs(await far() - 0.9) < 0.02 && await S(p, () => !__GC.walk.path.length && !__GC.walk.goto), `two fingers apart bring it nearer, and nobody walks (${await far()})`); }
    else { await p.mouse.move(640, 300); await p.mouse.wheel(0, -60); await wait(p, 60); need(await far() < 1.8, 'so does the wheel'); }
    const kept = await far(); await wait(p, 600); await S(p, () => { __GC.go('cards'); __GC.go('world'); }); need(Math.abs(await far() - kept) < 0.01, 'it is remembered'); need(await S(p, () => { const r = document.querySelector('.wzoom').getBoundingClientRect(); return [...document.querySelectorAll('.boss,.wgoal,.where,.wact')].filter(e => e.getClientRects().length).every(e => { const q = e.getBoundingClientRect(); return q.right <= r.left || q.left >= r.right || q.bottom <= r.top || q.top >= r.bottom; }); }), 'its buttons lie on top of nothing');
    // Somebody further off can still be tapped.
    await S(p, () => { __GC.S.settings.zoom = 1.8; __GC.go('world'); }); await wait(p, 500); const q = await S(p, () => { const w = __GC.S.world; return [w.x, w.y, ...__GC.walk.lit.place(w.x, w.y - 3)]; }); if (o.touch) await p.touchscreen.tap(q[2], q[3]); else await p.mouse.click(q[2], q[3]); await wait(p, 1500); need(await S(p, ([x, y]) => __GC.S.world.x !== x || __GC.S.world.y !== y || !!document.querySelector('.scene'), q), 'a tap still means the place you tapped'); return p;
  },
});

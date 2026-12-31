// Browser tests of the walkable world. Every step is a real tap on the canvas or a real key press; the page is only asked where things are.
import { open, act, talkThrough, playMatch, closeResult, overflow } from './e2e-lib.mjs';
const wait = (p, ms) => p.waitForTimeout(ms);
const state = p => p.evaluate(() => { const w = __GC.S.world; return { x: w.x, y: w.y, map: w.map, screen: !!__GC.walk, ov: !!document.querySelector('.ov'), scene: !!document.querySelector('.scene'), match: !!__GC.table?.() }; });
/** Tap a world tile, first walking close enough for it to be on screen. `use` taps the thing itself. Stops early if someone calls out. */
export async function walk(p, gx, gy, { use = false } = {}) {
  const map = (await state(p)).map; for (let i = 0; i < 60; i++) {
    const s = await state(p); if (s.map !== map) return 'there'; if (s.scene || s.ov || s.match) return 'stopped'; if (!use && s.x === gx && s.y === gy) return 'there';
    const t = await p.evaluate(([gx, gy, use]) => { const G = __GC, R = G.walk, W = G.world, w = G.S.world, free = (x, y) => W.walkable(G.S, w.map, x, y), r = W.route([w.x, w.y], [gx, gy], free, { near: use, limit: 40000 }); if (!r) return null; const b = R.cv.getBoundingClientRect(), pt = ([x, y]) => [b.left + (x + 0.5 - R.cam[0]) * R.ts, b.top + (y + 0.5 - R.cam[1]) * R.ts], ok = q => { const [a, c] = pt(q); return a > 8 && c > 8 && a < innerWidth - 8 && c < innerHeight - 8 && document.elementFromPoint(a, c) === R.cv; }; if (ok([gx, gy]) && r.length < 30) return { at: pt([gx, gy]), last: true, n: r.length }; const c = r.filter(q => ok(q) && !W.objectAt(G.S, w.map, ...q)).at(-1); return c ? { at: pt(c), to: c, n: r.length } : { stuck: 1 }; }, [gx, gy, use]);
    if (!t) throw new Error(`no way to ${gx},${gy} from ${s.x},${s.y}`); if (t.stuck) throw new Error(`nothing to tap towards ${gx},${gy} from ${s.x},${s.y}`);
    if (p.touch) await p.touchscreen.tap(...t.at); else await p.mouse.click(...t.at);
    await p.waitForFunction(() => { const G = __GC, R = G.walk; return !R || document.querySelector('.ov,.scene') || (!R.path.length && R.t >= 1 && !R.goto && !R.busy); }, null, { timeout: 15000 }); await wait(p, 30); if (use && t.last) { await wait(p, 60); return 'used'; }
  } throw new Error(`never reached ${gx},${gy}`);
}
export const spot = (p, id) => p.evaluate(id => { const G = __GC, W = G.world, w = G.S.world; for (const r of w.map === 'over' ? Object.keys(W.REGIONS) : [w.map]) { const o = W.area(r).objs.find(o => (o.id === id || o.set + o.i === id || (o.k === 'cave' && o.to === id) || (o.k === 'site' && 'site:' + o.h === id) || (o.k === 'house' && o.name === id)) && W.present(G.S, o)); if (o) { const [ox, oy] = w.map === 'over' ? W.origin(r) : [0, 0], [x, y] = W.spotOf(G.S, o); return { x: ox + x, y: oy + y, k: o.k, w: o.w, h: o.h }; } } return null; }, id);
/** Finish whatever is on screen: dialogue, a challenge (accepted and played), results. */
export async function settle(p, { play = true, level = 5 } = {}) {
  for (let i = 0; i < 60; i++) { await wait(p, 40); const s = await state(p); if (s.match) { await playMatch(p, level); await closeResult(p); continue; } if (s.scene) { await talkThrough(p); continue; } if (s.ov) { const go = p.locator('.ov [data-do="startMatch"], .ov [data-do^="challenge:"]'); if (play && await go.count()) { await act(p, '.ov [data-do="startMatch"], .ov [data-do^="challenge:"]'); await wait(p, 80); continue; } if (await p.locator('.ov [data-do="resultDone"]').count()) { await closeResult(p); continue; } if (await p.locator('.ov [data-do="close"]').count()) { await act(p, '.ov [data-do="close"]'); continue; } if (await p.locator('.ov .x').count()) { await act(p, '.ov .x'); continue; } } if (s.screen) return; await closeResult(p); }
  throw new Error('could not get back to the world: ' + await p.evaluate(() => document.querySelector('.ov,.scene,#app')?.innerText.slice(0, 300)));
}
/** Walk to someone or something by name and use it, dealing with anyone who steps in on the way. */
export async function visit(p, id, o = {}) { for (let i = 0; i < 6; i++) { const t = await spot(p, id); if (!t) throw new Error(id + ' is not in the world'); const door = t.k === 'house' ? [t.x + (t.w >> 1), t.y + t.h - 1] : null, r = t.k === 'cave' ? await walk(p, t.x, t.y) : door ? await walk(p, ...door, { use: true }) : await walk(p, t.x, t.y, { use: true }); if (r === 'stopped') { await settle(p); if (t.k === 'npc' && await p.evaluate(id => (__GC.S.beat[id] || 0) + (__GC.S.lostTo[id] || 0) > 0, id)) return; continue; } await wait(p, 80); if (!o.leave) await settle(p, o); return; } throw new Error('kept being interrupted on the way to ' + id); }
/** Beat someone, however many games it takes (at most `tries`). */
export async function beat(p, id, tries = 6) { for (let i = 0; i < tries; i++) { await visit(p, id); if (await p.evaluate(id => !!__GC.S.beat[id], id)) return i + 1; } throw new Error(`could not beat ${id} in ${tries} games`); }
const need = (c, m) => { if (!c) throw new Error(m); };
const S = (p, f, a) => p.evaluate(f, a);

export const worldSuites = b => ({
  /** Expansion 03's first gate: Lanternquay from a new game to its crest. */
  async firstRegion(o) {
    const p = await open(b, o); await act(p, '[data-do="newGame"]'); await talkThrough(p); await p.waitForSelector('#wc'); await wait(p, 200); need(await overflow(p) <= 0, 'world scrolls sideways');
    const a = await state(p); await p.keyboard.down('ArrowUp'); await p.waitForFunction(y => __GC.S.world.y < y || document.querySelector('.scene'), a.y); await p.keyboard.up('ArrowUp'); await wait(p, 300); await settle(p);
    await beat(p, 'pim'); await visit(p, 'corvane', { play: false }); need(!(await S(p, () => __GC.S.beat.corvane)), 'Corvane must refuse a stranger');
    await visit(p, 'lamplighter'); await visit(p, 'nan'); await visit(p, 'lq0'); need(await S(p, () => (__GC.S.world.seq.lq || []).length === 0), 'a wrong lamp puts them out');
    for (const n of [2, 0, 3, 1]) await visit(p, 'lq' + n); need(await S(p, () => __GC.S.world.flags['seq:lq'] && __GC.S.owned.includes('heron')), 'lamps solved and paid');
    await visit(p, 'lq_wood'); need(await S(p, () => __GC.S.world.flags['chest:lq_wood']), 'chest opened'); await visit(p, 'lq_steps');
    await beat(p, 'hesper'); await beat(p, 'dorrit'); await beat(p, 'wren1'); need(await S(p, () => __GC.S.world.quests.lq_road === 'done'), 'known in the harbour');
    await visit(p, 'tidecave'); need((await state(p)).map === 'tidecave', 'in the cave'); await visit(p, 'tc_mark'); need(await S(p, () => __GC.S.world.flags['myst:harbour']), 'three clues solve the mystery'); await beat(p, 'smuggler'); await visit(p, 'out'); need((await state(p)).map === 'over', 'out again');
    const before = await S(p, () => __GC.S.owned.length); await p.reload(); await p.waitForSelector('.title'); await act(p, '[data-do="go:world"]'); await p.waitForSelector('#wc'); need(await S(p, () => __GC.S.owned.length) === before, 'save survives a reload'); await S(p, () => { __GC.S.settings.motion = false; });
    await visit(p, 'The Salted Ledger', { leave: true }); need(await p.locator('.ov').count(), 'the shop opens'); await settle(p, { play: false });
    const n = await beat(p, 'corvane', 10); need(await S(p, () => __GC.S.turned.includes('lanternquay')), 'the Hold turned'); await act(p, '[data-do="go:journal"]'); need((await p.locator('.crests div:not(.none)').count()) === 1, 'one crest in the journal'); need(await overflow(p) <= 0, 'journal scrolls sideways');
    await act(p, '[data-do="go:map"]'); await wait(p, 60); need(await p.locator('.you').count(), 'you are on the map'); console.log(`      Corvane took ${n} game(s)`); return p;
  },
});

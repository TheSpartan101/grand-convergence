// Shared browser-test helpers. The player here really clicks the page; only the choice of move comes from the engine.
const pw = (await import('/opt/node22/lib/node_modules/playwright/index.js').catch(() => import('playwright'))).default; // this machine's own, or the one the checks on GitHub install
import { createMatch, play, isOver, legalMoves, score } from '../src/engine/rules.js';
import { chooseMove } from '../src/engine/ai.js';
import { STEPS } from '../src/data/steps.js';
export const URL_ = process.env.GC_AT || 'file://' + new URL('../dist/index.html', import.meta.url).pathname;
import { AsyncLocalStorage } from 'node:async_hooks';
/** The pages each suite opened, so the runner can close them when it ends. Left open, they go on drawing the world and slow every suite after them. */
export const opened = new AsyncLocalStorage();
/** GitHub's machines have no graphics chip and draw the world slowly, and a walk takes as long as its pictures do. There every wait may last three times as long. What is waited for is the same. */
export const PATIENCE = +process.env.PATIENCE || (process.env.GITHUB_ACTIONS ? 3 : 1);
const patient = p => { const wait = p.waitForFunction.bind(p); if (PATIENCE > 1) p.waitForFunction = (f, a, o = {}) => wait(f, a, { ...o, timeout: (o.timeout ?? 9000) * PATIENCE }); return p; };
export const launch = () => pw.chromium.launch();
export async function open(browser, { w = 1280, h = 800, touch = false, save = null, scale = 1, hold = false, staged = false, at = URL_ } = {}) { // `staged`: a beginner's game, where the nest and most of the Halls are still shut
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, deviceScaleFactor: scale }), p = patient(await ctx.newPage()); opened.getStore()?.push(p); p.errors = [];
  p.on('pageerror', e => p.errors.push(String(e.stack || e).slice(0, 600))); p.on('console', m => m.type() === 'error' && p.errors.push(m.text()));
  if (hold) { const gate = new Promise(r => (p.release = r)); await p.route('**/parts/art*', async r => { await gate; await r.continue().catch(() => {}); }); } // the pictures that come during play wait until the suite lets them through
  if (save) { await p.goto(at); await p.evaluate(s => { for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); }, save); } // not an init script: on a file:// reload those can run before storage is ready, and put the old save back
  await p.goto(at); await p.waitForSelector('.title'); if (!hold) await p.waitForFunction(() => window.GC_LEFT === 0); await p.evaluate(all => { if (all) __GC.S.steps = all; const s = __GC.S.settings; s.motion = false; s.speed = 2.5; document.documentElement.classList.add('still'); __GC.keepLit = 1; }, staged ? null : Object.keys(STEPS)); p.touch = touch; p.setDefaultTimeout(9000 * PATIENCE); return p;
}
/** Press something as a person would. On a phone some tabs live under More. */
export const act = async (p, sel, o = {}) => { const k = /^\[data-do="go:(map|halls|codex|settings)"\]$/.exec(sel)?.[1]; if (k && await p.locator('.bar .more').isVisible().catch(() => false)) { await press(p, '.bar .more'); return press(p, `[data-do="tabGo:${k}"]`); } return press(p, sel, o); };
const press = (p, sel, o = {}) => p.locator(sel).first()[p.touch ? 'tap' : 'click']({ timeout: 12000 * PATIENCE, ...o });
/** Buttons in the open window that something else lies on top of, so that a person could not press them. What is still below the bar at the foot of a page is below the fold: it scrolls clear. */
export const covered = p => p.evaluate(() => { const o = document.querySelector('.ov'); if (!o) return []; const s = o.querySelector('.sheet').getBoundingClientRect(), w = o.querySelector('.wayout'), foot = w ? w.getBoundingClientRect().top : innerHeight; return [...o.querySelectorAll('button')].filter(b => { const r = b.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2; if (!r.width || x < s.left || x > s.right || y < Math.max(0, s.top) || y > Math.min(innerHeight, s.bottom) || (!w?.contains(b) && r.bottom > foot)) return false; const e = document.elementFromPoint(x, y); return e && !b.contains(e) && !e.contains(b) && !e.closest('.toast'); }).map(b => b.innerText || b.getAttribute('aria-label')); });
export const talkThrough = async p => { for (let i = 0; i < 80; i++) { if (!(await p.locator('.scene').count())) { await p.waitForTimeout(40); if (!(await p.locator('.scene').count())) return; } await p.keyboard.press('Enter'); await p.waitForTimeout(8); } throw new Error('dialogue never ended'); };
/** Choose a card and put it down, waiting for the page to register each tap. On touch the first tap previews. */
export async function place(p, mv, n) {
  await act(p, `#hm [data-do="pick:${mv.card}"]`); await p.waitForFunction(c => __GC.table()?.sel === c, mv.card); await act(p, `[data-cell="${mv.cell}"]`);
  const done = ([c, n]) => !__GC.table() || __GC.table().m.moves.length > n || (matchMedia('(hover:none)').matches && __GC.table().peek === c); await p.waitForFunction(done, [mv.cell, n]);
  if (await p.evaluate(n => __GC.table()?.m.moves.length === n, n)) { await act(p, `[data-cell="${mv.cell}"]`); await p.waitForFunction(n => !__GC.table() || __GC.table().m.moves.length > n, n); }
}
/** The move that leaves least on the board, for when a match has to be lost. */
const worst = st => legalMoves(st).map(m => [score(play(st, m))[0], m]).sort((a, b) => a[0] - b[0])[0][1];
/** Play the open match to the end through the interface. Below level 0 it plays to lose. */
export async function playMatch(p, level = 5) {
  for (let g = 0; g < 400; g++) {
    const s = await p.evaluate(() => { const M = __GC.table?.(); if (!M) return { gone: 1 }; return { vowing: M.vowing === 0 || M.vowing === 1, over: !!document.querySelector('.ov,.scene'), busy: M.busy, cfg: M.m.cfg, kind: M.m.kind, moves: M.m.moves.map(x => ({ card: x.card, cell: x.cell })) }; });
    if (s.gone || s.over) return; if (s.vowing) { await act(p, `[data-cell="${[4, 0, 2, 8, 6].find(c => s.cfg.board.cells[c] !== 'void')}"]`); await p.waitForTimeout(40); continue; } let st = createMatch(s.cfg); for (const m of s.moves) st = play(st, m);
    if (isOver(st) || s.busy || (st.turn !== 0 && s.kind !== 'local')) { await p.waitForTimeout(60); continue; }
    const mv = level < 0 ? worst(st) : chooseMove(st, { level: Math.max(1, level), seed: g, maxNodes: 4e4 }); await place(p, mv, s.moves.length); await p.waitForTimeout(30);
  }
  throw new Error('match never finished');
}
/** Clear the result sheet: take the first spoil, first evolution path, dialogue. */
export async function closeResult(p) { for (let i = 0; i < 30; i++) { await p.waitForTimeout(60); if (await p.locator('.scene').count()) { await talkThrough(p); continue; } if (await p.locator('[data-do^="spoil:"]').count()) { await act(p, '[data-do^="spoil:"]'); continue; } if (await p.locator('[data-do^="evolve:"]').count()) { await act(p, '[data-do^="evolve:"]'); continue; } if (await p.locator('[data-do="resultDone"]').count()) { await act(p, '[data-do="resultDone"]'); await p.waitForTimeout(80); if (await p.locator('.scene,[data-do^="evolve:"]').count()) continue; return; } if (await p.evaluate(() => !!__GC.table?.())) continue; return; } }
/** What is sticking out, for when something is. */
export const wide = p => p.evaluate(() => [...document.querySelectorAll('.screen *,.match *,.sheet *')].filter(e => { const s = e.closest('.sheet,.screen,.match').getBoundingClientRect(), r = e.getBoundingClientRect(); return r.width && r.right > s.right + 0.5; }).slice(-4).map(e => `${e.tagName}.${e.className?.baseVal ?? e.className} ${Math.round(e.getBoundingClientRect().right)} ${(e.innerText || '').slice(0, 30)}`).join(' | '));
export const overflow = p => p.evaluate(() => { const w = document.documentElement.clientWidth; return Math.max(document.documentElement.scrollWidth - w, ...[...document.querySelectorAll('.screen,.match,.sheet')].map(e => e.scrollWidth - e.clientWidth)); });

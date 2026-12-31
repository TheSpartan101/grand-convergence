// Balance simulator. usage: node tools/simulate.mjs [gamesPerWorker=1200] [level=3]
// Runs one worker per core and writes docs/balance.json.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { writeFileSync } from 'node:fs';
import { rng } from '../src/engine/rng.js';
import { CARDS, CARD } from '../src/data/cards.js';
import { randomHand, run } from './simlib.mjs';

export const FULL = { converge: true, chain: true, resonance: true, abilities: true, kinship: true, vow: true };
const EL = ['ember', 'tide', 'stone', 'gale', 'lumen', 'umbra'];
const bucket = () => ({ n: 0, w: 0 });
const add = (o, k, win) => { const b = (o[k] ??= bucket()); b.n++; if (win) b.w++; };

if (!isMainThread) {
  const { games, level, seed } = workerData, R = rng(seed);
  const t = { games: 0, first: 0, draws: 0, tie: 0, blow: 0, caps: 0, tens: 0, chains: 0, chainGames: 0, deep: 0, swing: 0, card: {}, faction: {}, element: {}, ability: {}, rarity: {}, cell: {}, open: {}, mono: {} };
  for (let g = 0; g < games; g++) {
    const cells = Array(9).fill(null);
    for (const k of R.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 2)) cells[k] = R.pick(EL);
    const hands = [randomHand(R), randomHand(R)], first = g % 2;
    const r = run({ hands, rules: FULL, board: { cells, walls: [] }, first }, [{ level }, { level }], R);
    t.games++; if (r.w === first) t.first++; if (r.w < 0) t.draws++; if (r.sc[0] === r.sc[1]) t.tie++; if (Math.abs(r.sc[0] - r.sc[1]) >= 6) t.blow++;
    for (const p of [0, 1]) for (const id of hands[p]) {
      const c = CARD[id], win = r.w === p;
      add(t.card, id, win); add(t.faction, c.faction, win); add(t.element, c.element, win); add(t.rarity, c.rarity, win); add(t.ability, c.ability || 'plain', win);
    }
    let chained = false, lead = 0, swings = 0;
    r.logs.forEach((l, k) => {
      add(t.cell, l.m.cell, r.w === l.who); if (k === 0) add(t.open, l.m.cell, r.w === l.who);
      for (const e of l.log) if (e.t === 'capture') { t.caps++; if (e.how === 'ten') t.tens++; if (e.depth) { t.chains++; chained = true; if (e.depth > 1) t.deep++; } }
    });
    if (chained) t.chainGames++;
  }
  parentPort.postMessage(t);
} else {
  const games = +(process.argv[2] || 1200), level = +(process.argv[3] || 3), W = availableParallelism();
  const T0 = Date.now();
  const parts = await Promise.all(Array.from({ length: W }, (_, k) => new Promise((ok, no) => new Worker(new URL(import.meta.url), { workerData: { games, level, seed: 1000 + k * 77 } }).on('message', ok).on('error', no))));
  const t = parts.reduce((a, b) => { for (const k in b) if (typeof b[k] === 'number') a[k] += b[k]; else for (const j in b[k]) { const x = (a[k][j] ??= bucket()); x.n += b[k][j].n; x.w += b[k][j].w; } return a; });
  const pct = b => +(100 * b.w / b.n).toFixed(1);
  const table = o => Object.fromEntries(Object.entries(o).map(([k, b]) => [k, pct(b)]).sort((a, b) => b[1] - a[1]));
  const out = { games: t.games, level, seconds: Math.round((Date.now() - T0) / 1000), firstPlayerWin: +(100 * t.first / t.games).toFixed(1), draws: +(100 * t.draws / t.games).toFixed(2), decidedByHeart: +(100 * t.tie / t.games).toFixed(1), blowouts: +(100 * t.blow / t.games).toFixed(1), capturesPerMatch: +(t.caps / t.games).toFixed(2), tensPerMatch: +(t.tens / t.games).toFixed(2), chainCapturesPerMatch: +(t.chains / t.games).toFixed(2), matchesWithChain: +(100 * t.chainGames / t.games).toFixed(1), faction: table(t.faction), element: table(t.element), rarity: table(t.rarity), ability: table(t.ability), openingCell: table(t.open), openingCount: Object.fromEntries(Object.entries(t.open).map(([k, b]) => [k, b.n])), card: table(t.card) };
  writeFileSync(new URL('../docs/balance.json', import.meta.url), JSON.stringify(out, null, 1));
  const { card, ...rest } = out; console.log(JSON.stringify(rest, null, 1));
  const e = Object.entries(card); console.log('TOP', e.slice(0, 14).map(x => x.join(' ')).join(', ')); console.log('LOW', e.slice(-14).map(x => x.join(' ')).join(', '));
}

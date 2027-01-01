import { handle, pack } from './brain.js';
let w = null, n = 0; const open = {};
try { if (window.GC_WORKER) { w = new Worker(URL.createObjectURL(new Blob([window.GC_WORKER], { type: 'text/javascript' }))); w.onmessage = e => { const o = open[e.data.id]; delete open[e.data.id]; if (o) e.data.err ? o.main() : o.ok(e.data.out); }; w.onerror = () => { w = null; for (const k in open) { open[k].main(); delete open[k]; } }; } } catch { w = null; }
function ask(kind, args) { const id = ++n; return new Promise((ok, no) => { const main = () => setTimeout(() => { try { ok(handle({ id, kind, args }).out); } catch (e) { no(e); } }, 20); if (w) { open[id] = { ok, main }; w.postMessage({ id, kind, args }); } else main(); }); }
export const askMove = (state, opts) => ask('move', { state: pack(state), opts });
export const askVow = (state, rival, opts) => ask('vow', { state: pack(state), rival, opts });
export const askSolve = state => ask('solve', { state: pack(state) });
export const askFollow = (cfg, mine, ai, seed) => ask('follow', { cfg, mine, ai, seed });
export const askTurning = (cfg, moves) => ask('turning', { cfg, moves });

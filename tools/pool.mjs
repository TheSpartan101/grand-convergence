// Spread independent simulation jobs over worker threads. A job is { fn, args }; fn is an export of tools/jobs.mjs.
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
if (!isMainThread) { const J = { ...(await import('./jobs.mjs')), ...(await import('./lab/jobs.mjs')) }; parentPort.on('message', ({ fn, args }) => parentPort.postMessage(J[fn](...args))); parentPort.postMessage('ready'); }
export async function pool(jobs) {
  const out = Array(jobs.length); let next = 0;
  await Promise.all(Array.from({ length: Math.min(jobs.length, availableParallelism()) }, () => new Promise((ok, no) => { const w = new Worker(new URL(import.meta.url)); let cur = -1; const give = () => { if (next >= jobs.length) { w.terminate(); return ok(); } cur = next++; w.postMessage(jobs[cur]); }; w.on('message', m => { if (m !== 'ready') out[cur] = m; give(); }); w.on('error', no); })));
  return out;
}
/** Split n games of one job into chunks and add the numeric results back together. */
export async function many(specs, n, chunk = 50) { const jobs = []; specs.forEach((s, i) => { for (let k = 0; k * chunk < n; k++) jobs.push({ i, fn: s.fn, args: [...s.args, chunk, 7919 * (k + 1) + i] }); }); const r = await pool(jobs), out = specs.map(() => ({})); r.forEach((x, k) => { const o = out[jobs[k].i]; for (const q in x) o[q] = (o[q] || 0) + x[q]; }); return out; }
export const pc = (a, b) => +(100 * a / Math.max(1, b)).toFixed(1);
/** 95% margin of error, in points, for a share measured over n games. */
export const moe = (p, n) => +(196 * Math.sqrt((p / 100) * (1 - p / 100) / n)).toFixed(1);

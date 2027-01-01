// How hard is each guardian? usage: node tools/trial-check.mjs [games] [region]
import { many, pc, moe } from './pool.mjs';
import { TRIALS } from '../src/data/trials.js';
const n = +process.argv[2] || 400, H = [['walkinglight', 'hollowstag', 'papercrow', 'heron', 'kitefox'], ['heron', 'capsentinel', 'papercrow', 'kitefox', 'tollgull'], ['oakmarshal', 'mosshog', 'weaver', 'beetle', 'heron'], ['duelist', 'straylight', 'crab', 'wickmoth', 'burrowking'], ['leviathan', 'pyredrake', 'cartographer', 'ferryman', 'idol'], ['sandclerk', 'jackal', 'key', 'walkinglight', 'antlershrine']];
for (const id of process.argv[3] ? [process.argv[3]] : Object.keys(TRIALS)) {
  const specs = [['a beginner, sensible hands', H, 1], ['a middling player, sensible hands', H, 3], ['a middling player, any full hand', 11, 3], ['a strong player, sensible hands', H, 5]], r = await many(specs.map(([, hand, level]) => ({ fn: 'trial', args: [id, hand, level] })), n, 25);
  console.log(TRIALS[id].name); specs.forEach(([name], i) => { const t = r[i], p = pc(t.w, t.n); console.log(`  ${name.padEnd(38)} wins ${p}% ±${moe(p, t.n)} of ${t.n}   going first ${pc(t.fw, t.f)}%   steps ${(t.steps / t.n).toFixed(2)}   captures by it ${(t.hits / t.n).toFixed(2)}   changes side ${(t.turned / t.n).toFixed(2)}   held at the end ${pc(t.held, t.n)}%`); });
}

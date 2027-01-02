// How hard is each opponent? A mid-strength player with a sensible hand for that point in the story meets everyone, using the real match set-up.
// usage: node tools/road-check.mjs [part/of] [games], with ONLY=ids and HAND=five,cards to try something else   e.g. node tools/road-check.mjs 1/4 24
import { ORDER } from '../src/game/gentle.js';
import { PEOPLE, HOLDS } from '../src/data/world.js';
import { storyMatch, holdOf } from '../src/game/progress.js';
import { fresh } from '../src/game/save.js';
import { createMatch, play, isOver, winner } from '../src/engine/rules.js';
import { chooseMove, chooseVow } from '../src/engine/ai.js';
const [part, of] = (process.argv[2] || '1/1').split('/').map(Number), games = +process.argv[3] || 24, order = ['lanternquay', 'rootholm', 'ossuary', 'hollowmere', 'gloamgate', 'cairn', 'cindermarch', 'skarnspire', 'unwritten'];
const HANDS = [['wickmoth', 'tollgull', 'heron', 'kitefox', 'ledgercat'], ['heron', 'capsentinel', 'papercrow', 'kitefox', 'tollgull'], ['heron', 'walkinglight', 'papercrow', 'capsentinel', 'kitefox'], ['walkinglight', 'hollowstag', 'papercrow', 'heron', 'kitefox']];
const ONLY = process.env.ONLY?.split(','), HAND = process.env.HAND?.split(',');
const all = Object.keys(PEOPLE).filter(p => !ONLY || ONLY.includes(p)).filter(p => p !== 'dealer').sort((a, b) => order.indexOf(holdOf(a) || 'unwritten') - order.indexOf(holdOf(b) || 'unwritten')).filter((_, i) => i % of === part - 1);
for (const id of all) {
  const h = order.indexOf(holdOf(id) || 'unwritten'), low = holdOf(id) === 'gloamgate', hand = HAND || (low ? ['shade', 'sandclerk', 'lampling', 'mask', 'papercrow'] : HANDS[Math.min(3, Math.ceil(h / 2))]), me = Math.min(4, 2 + Math.ceil(h / 3));
  const st = PEOPLE[id].stages?.length || 1; for (let k = 0; k < st; k++) { let w = 0; for (let g = 0; g < games; g++) { const s = fresh(); s.learnt = ORDER.concat("base", "ice", "caldera", "void", "bramble"); s.opener[id] = g % 2; s.beat[id] = PEOPLE[id].stages ? 0 : (g >> 1) % 2; const m = storyMatch(s, id, { hand, step: k }), r = m.cfg; let S = createMatch(r); if (r.rules.vow) { const f = r.first ?? 0, a = chooseVow(S, 1 - f, undefined, { level: 3 }), b = chooseVow(S, f, a, { level: 3 }); r.vows = f ? [a, b] : [b, a]; S = createMatch(r); } while (!isOver(S)) S = play(S, chooseMove(S, { level: S.turn ? m.ai.level : me, style: S.turn ? m.ai.style : 'balanced', seed: g * 31 + 7, maxNodes: 6000 })); if (winner(S) === 0) w++; } console.log(`${(holdOf(id) || 'unwritten').padEnd(12)} ${(id + (st > 1 ? ' stage ' + (k + 1) : '')).padEnd(20)} level ${PEOPLE[id].level}  won ${Math.round(100 * w / games)}%`); }
}

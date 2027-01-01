// Two things on screen must never share a style name: each name has one home in the style sheet, outside the rules for particular screens.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
test('every style name is defined in one place', () => {
  const css = readFileSync(new URL('../src/ui/style.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''), seen = new Map(), open = []; let buf = '', line = 1;
  for (const ch of css) {
    if (ch === '\n') line++;
    if (ch === '{') { const sel = buf.trim(); buf = ''; if (sel.startsWith('@')) open.push('@'); else { if (!open.includes('@')) for (const q of sel.split(',')) if (/^\.[\w-]+$/.test(q.trim())) seen.set(q.trim(), [...(seen.get(q.trim()) || []), line]); open.push('r'); } }
    else if (ch === '}') { open.pop(); buf = ''; } else if (ch === ';') buf = ''; else buf += ch;
  }
  const moves = [...css.matchAll(/@keyframes ([\w-]+)/g)].map(m => m[1]); assert.deepEqual(moves.filter((m, i) => moves.indexOf(m) !== i), [], 'two animations of one name');
  const twice = [...seen].filter(([, l]) => new Set(l).size > 1).map(([k, l]) => `${k} on lines ${l.join(' and ')}`); assert.deepEqual(twice, []); assert.ok(seen.size > 100);
});

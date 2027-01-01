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
test('a name that first belonged to one place is not given a rule of its own further down, where it would reach back and change that place', () => {
  const css = readFileSync(new URL('../src/ui/style.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, '')), open = [], bare = new Map(), scoped = []; let buf = '', line = 1;
  for (const ch of css) {
    if (ch === '\n') line++;
    if (ch === '{') { const sel = buf.trim(); buf = ''; if (sel.startsWith('@')) { open.push('@'); continue; } for (const q of sel.split(',').map(x => x.trim())) { const m = /^\.([\w-]+)$/.exec(q); if (!m) scoped.push(...[...q.replace(/^\.[\w-]+/, '').matchAll(/\.([\w-]+)/g)].map(x => [x[1], line, q])); else if (!open.includes('@') && !bare.has(m[1])) bare.set(m[1], line); } open.push('r'); }
    else if (ch === '}') { open.pop(); buf = ''; } else if (ch === ';') buf = ''; else buf += ch;
  }
  const same = ['title', 'card', 'wact', 'lead', 'lair', 'hail', 'square']; // the narrow rule and the broad one are about the same thing
  assert.deepEqual(scoped.filter(([c, l]) => bare.get(c) > l && !same.includes(c)).map(([c, l, q]) => `.${c} on line ${bare.get(c)} also reaches ${q} on line ${l}`), []);
});
const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }, apart = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
test('the words on every kind of button, and the scores, stand out from every shade behind them', () => {
  const css = readFileSync(new URL('../src/ui/style.css', import.meta.url), 'utf8'), root = Object.fromEntries([...css.matchAll(/--([\w-]+):(#[0-9a-f]{6})\b/g)].map(m => [m[1], m[2]])), rule = q => css.slice(css.indexOf(q + '{') + q.length + 1).split('}')[0], full = h => (h.length === 4 ? '#' + [...h.slice(1)].map(c => c + c).join('') : h);
  for (const [q, from] of [['.btn'], ['.btn.alt'], ['.btn.hot'], ['.chips button'], ['.chips button.on'], ['.sc.a', '.sc'], ['.sc.z', '.sc'], ['.tally b'], ['.tally b.foe', '.tally b']]) {
    assert.ok(css.includes(q + '{'), q); const c = /(?:^|;)color:([^;]+)/.exec(rule(from || q))[1], ink = c.startsWith('var') ? root[/--([\w-]+)/.exec(c)[1]] : full(c), back = /background:([^;]+)/.exec(rule(q))[1].match(/#[0-9a-f]{6}/g); assert.ok(back?.length > 1, q + ' has its shades'); for (const b of back) assert.ok(apart(ink, b) >= 4.5, `${q}: ${ink} on ${b} is ${apart(ink, b).toFixed(2)}`);
  }
});

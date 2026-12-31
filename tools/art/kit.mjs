// Illustration kit. Every plate is composed from these primitives on a 300x360 canvas.
// Forms are lit from the upper left: a dark base, a lit plane clipped inside it, and a bright rim.
let uid = 0;
export const PAL = {
  lantern: { a: '#0f2f3d', b: '#3d8a86', m: '#1f5560', d: '#081a24', l: '#ffe6ae', x: '#f4a43a', y: '#d9603b' },
  choir: { a: '#0a3550', b: '#2aa3a0', m: '#15627a', d: '#051c2b', l: '#dcf7e6', x: '#f4846c', y: '#ffd9a0' },
  root: { a: '#29371b', b: '#9aa646', m: '#566628', d: '#121a0c', l: '#f6ecb8', x: '#dd5a2b', y: '#e9b23f' },
  kiln: { a: '#4b1016', b: '#e8602b', m: '#8f2a1d', d: '#1f0709', l: '#ffe09a', x: '#ffb02e', y: '#5d8a8c' },
  storm: { a: '#34417f', b: '#b4c4ec', m: '#6275b8', d: '#161c42', l: '#fffbe4', x: '#ffd03a', y: '#ef7f5a' },
  lost: { a: '#22172f', b: '#84609c', m: '#4b3560', d: '#0e0817', l: '#efe2f6', x: '#e0506f', y: '#b7a26a' },
  none: { a: '#cdbb98', b: '#f7eedb', m: '#a9946d', d: '#20151f', l: '#fffaf0', x: '#b8392c', y: '#2f6f73' },
};
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, t) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
export const dk = (c, t = 0.4) => mix(c, '#0a0612', t), lt = (c, t = 0.35) => mix(c, '#fff6df', t);

/** Smooth path through points: "x,y x,y! ..." where ! marks a hard corner. */
export function sp(str, close = true) {
  const P = str.trim().split(/\s+/).map(t => { const c = t.endsWith('!'), [x, y] = (c ? t.slice(0, -1) : t).split(',').map(Number); return { x, y, c }; });
  const n = P.length, g = i => (close ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))]), f = v => +v.toFixed(1);
  let d = `M${P[0].x} ${P[0].y}`;
  for (let i = 0; i < (close ? n : n - 1); i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2), k = 0.18;
    const c1 = p1.c ? p1 : { x: p1.x + (p2.x - p0.x) * k, y: p1.y + (p2.y - p0.y) * k }, c2 = p2.c ? p2 : { x: p2.x - (p3.x - p1.x) * k, y: p2.y - (p3.y - p1.y) * k };
    d += `C${f(c1.x)} ${f(c1.y)} ${f(c2.x)} ${f(c2.y)} ${p2.x} ${p2.y}`;
  }
  return d + (close ? 'Z' : '');
}
/** Symmetric outline: give the right half, top to bottom, and it is mirrored about x = 150. */
export function mir(str, close = true) {
  const p = str.trim().split(/\s+/), back = p.slice().reverse().map(t => { const c = t.endsWith('!') ? '!' : '', [x, y] = t.replace('!', '').split(',').map(Number); return x === 150 ? null : `${300 - x},${y}${c}`; }).filter(Boolean);
  return sp([...p, ...back].join(' '), close);
}
export const el = (d, fill, o = '') => `<path d="${d}" fill="${fill}" ${o}/>`;
export const line = (d, c, w = 3, o = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
export const circ = (x, y, r, fill, o = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${o}/>`;
export const ell = (x, y, a, b, fill, o = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${fill}" ${o}/>`;
export const g = (t, ...c) => `<g transform="${t}">${c.join('')}</g>`;
export const flip = s => s + `<g transform="translate(300 0) scale(-1 1)">${s}</g>`;
export const flipOnly = s => `<g transform="translate(300 0) scale(-1 1)">${s}</g>`;
/** A lit solid. Options: s = shadow offset, in = extra art clipped inside, rim = rim colour or false. */
export function form(d, col, { s = 9, rim, in: inner = '', dark, soft = 0 } = {}) {
  const id = 'c' + uid++, r = rim === false ? '' : `<path d="${d}" fill="none" stroke="${rim || lt(col, 0.6)}" stroke-width="3.4" transform="translate(1.6 1.8)" opacity=".85"/>`;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${dark || dk(col, 0.5)}"/><g clip-path="url(#${id})"><path d="${d}" fill="${mix(col, dark || dk(col, 0.5), 0.45)}" transform="translate(${-s * 0.5} ${-s * 0.5})"/><path d="${d}" fill="${col}" transform="translate(${-s} ${-s})"/>${inner}${r}</g>`;
}
export const lg = (c1, c2, x2 = 0, y2 = 1) => { const id = 'l' + uid++; return [`<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`, `url(#${id})`]; };
export function glow(x, y, r, c, o = 0.9) { const id = 'g' + uid++; return `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset=".35" stop-color="${c}" stop-opacity="${o * 0.45}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id})"/>`; }
export function sky(c1, c2, W = 300, H = 360) { const [d, u] = lg(c1, c2); return d + `<rect width="${W}" height="${H}" fill="${u}"/>`; }
export const disc = (x, y, r, c, halo = 1.9) => glow(x, y, r * halo, c, 0.55) + circ(x, y, r, c);
export function rays(x, y, c, n = 16, o = 0.16, r = 420, tw = 0.45) { let d = ''; for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832, b = a + (6.2832 / n) * tw; d += `M${x} ${y}L${(x + Math.cos(a) * r).toFixed(1)} ${(y + Math.sin(a) * r).toFixed(1)}L${(x + Math.cos(b) * r).toFixed(1)} ${(y + Math.sin(b) * r).toFixed(1)}Z`; } return el(d, c, `opacity="${o}"`); }
export function prng(s) { return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
export function stars(seed, n, c = '#fff', W = 300, H = 220) { const R = prng(seed * 7919 + 3); let o = ''; for (let i = 0; i < n; i++) { const x = R() * W, y = R() * H, r = 0.7 + R() * R() * 2.6; o += r > 2.2 ? el(`M${x} ${y - r * 3}Q${x} ${y} ${x + r * 3} ${y}Q${x} ${y} ${x} ${y + r * 3}Q${x} ${y} ${x - r * 3} ${y}Q${x} ${y} ${x} ${y - r * 3}`, c, 'opacity=".9"') : circ(x.toFixed(1), y.toFixed(1), r.toFixed(1), c, `opacity="${(0.35 + R() * 0.6).toFixed(2)}"`); } return o; }
/** Rolling ground from a seed. */
export function hills(seed, y, amp, c, step = 50, W = 300, H = 360) { const R = prng(seed * 104729 + 11); let p = `-20,${H + 20}! -20,${y}`; for (let x = -20 + step; x < W + 20; x += step) p += ` ${x},${(y - R() * amp).toFixed(0)}`; return el(sp(p + ` ${W + 20},${y} ${W + 20},${H + 20}!`), c); }
export function waves(y, amp, len, c, H = 360, W = 300, ph = 0) { let d = `M-40 ${H}L-40 ${y}`; for (let x = -40 + ph; x < W + 40; x += len) d += `q${len / 4} ${-amp} ${len / 2} 0t${len / 2} 0`; return el(d + `L${W + 60} ${H}Z`, c); }
export const crest = (y, amp, len, c, w = 2.5, o = 0.6, ph = 0, W = 300) => { let d = `M${-40 + ph} ${y}`; for (let x = -40 + ph; x < W + 40; x += len) d += `q${len / 4} ${-amp} ${len / 2} 0t${len / 2} 0`; return line(d, c, w, `opacity="${o}"`); };
export function cloud(x, y, s, c, o = 1) { return g(`translate(${x} ${y}) scale(${s})`, el('M-60 20Q-70 -4 -44 -8Q-40 -34 -12 -28Q6 -48 28 -26Q52 -28 52 -4Q70 0 62 20Z', c, `opacity="${o}"`)); }
export function peak(x, y, w, h, c, cap) { const d = `M${x - w} ${y}L${x} ${y - h}L${x + w} ${y}Z`; return el(d, c) + el(`M${x} ${y - h}L${x + w} ${y}L${x + w * 0.1} ${y}L${x + w * 0.12} ${y - h * 0.45}Z`, dk(c, 0.3)) + (cap ? el(`M${x} ${y - h}L${x + w * 0.28} ${y - h * 0.72}L${x + w * 0.1} ${y - h * 0.76}L${x} ${y - h * 0.62}L${x - w * 0.12} ${y - h * 0.76}L${x - w * 0.28} ${y - h * 0.72}Z`, cap) : ''); }
export function rain(seed, n, c, o = 0.35, W = 300, H = 360, a = 10) { const R = prng(seed * 31337 + 5); let d = ''; for (let i = 0; i < n; i++) { const x = R() * W, y = R() * H, l = 14 + R() * 26; d += `M${x.toFixed(0)} ${y.toFixed(0)}l${(-a * l / 30).toFixed(1)} ${l.toFixed(1)}`; } return line(d, c, 1.6, `opacity="${o}"`); }
export function bubbles(seed, n, c, W = 300, H = 360) { const R = prng(seed * 4241 + 9); let o = ''; for (let i = 0; i < n; i++) { const x = R() * W, y = R() * H, r = 2 + R() * 6; o += circ(x.toFixed(0), y.toFixed(0), r.toFixed(1), 'none', `stroke="${c}" stroke-width="1.6" opacity=".55"`) + circ((x - r * 0.35).toFixed(1), (y - r * 0.35).toFixed(1), (r * 0.22).toFixed(1), c, 'opacity=".8"'); } return o; }
export function embers(seed, n, c, W = 300, H = 360) { const R = prng(seed * 5557 + 1); let o = ''; for (let i = 0; i < n; i++) { const x = R() * W, y = R() * H, r = 1 + R() * 2.6; o += el(`M${x} ${y - r * 1.8}Q${x + r} ${y} ${x} ${y + r}Q${x - r} ${y} ${x} ${y - r * 1.8}`, c, `opacity="${(0.4 + R() * 0.6).toFixed(2)}"`); } return o; }
export function flame(x, y, w, h, c1, c2, c3) { const f = (s, c) => el(`M${x} ${y - h * s}C${x + w * 0.2 * s} ${y - h * 0.62 * s} ${x + w * s} ${y - h * 0.5 * s} ${x + w * 0.62 * s} ${y - h * 0.12 * s}Q${x + w * 0.4 * s} ${y + h * 0.06 * s} ${x} ${y}Q${x - w * 0.5 * s} ${y + h * 0.04 * s} ${x - w * 0.66 * s} ${y - h * 0.16 * s}C${x - w * s} ${y - h * 0.5 * s} ${x - w * 0.24 * s} ${y - h * 0.55 * s} ${x} ${y - h * s}Z`, c); return f(1, c1) + f(0.68, c2) + f(0.38, c3 || '#fffbe0'); }
export const eye = (x, y, r, c = '#fff6d0', p = '#120a18') => circ(x, y, r, c) + circ(x, y, r * 0.5, p) + circ(x - r * 0.3, y - r * 0.35, r * 0.22, '#fff');
export const slit = (x, y, r, c = '#ffd34d') => ell(x, y, r, r * 0.8, c) + ell(x, y, r * 0.22, r * 0.75, '#120a18') + circ(x - r * 0.35, y - r * 0.3, r * 0.16, '#fff');
export const bolt = (x, y, s, c) => el(`M${x} ${y}l${14 * s} 0l${-9 * s} ${26 * s}l${15 * s} 0l${-32 * s} ${50 * s}l${8 * s} ${-34 * s}l${-14 * s} 0Z`, c);
/** Feather fan: n tapering blades from (x,y). */
export function fan(x, y, n, a0, a1, len, w, c, { c2 = c, rim } = {}) { let o = ''; for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : 0, a = a0 + (a1 - a0) * t, L = Array.isArray(len) ? len[0] + (len[1] - len[0]) * t : len; o += g(`translate(${x} ${y}) rotate(${a.toFixed(1)})`, el(`M0 ${-w * 0.35}Q${L * 0.5} ${-w} ${L} 0Q${L * 0.55} ${w * 0.8} 0 ${w * 0.35}Z`, i % 2 ? c2 : c), line(`M4 0L${L * 0.85} 0`, rim || lt(c, 0.4), 1.3, 'opacity=".6"')); } return o; }

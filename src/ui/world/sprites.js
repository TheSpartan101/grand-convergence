// Every standing thing in the world, drawn once per size into its own small canvas. Light always comes from the upper left.
const cache = new Map();
export const clearSprites = () => cache.clear();
export const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = c => Math.max(0, Math.min(255, Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
/** sprite(key, w, h, draw): w and h in tiles; draw gets a context scaled so one tile is 100 units. */
export function sprite(key, w, h, px, draw) { const k = key + '@' + px; let c = cache.get(k); if (!c) { c = document.createElement('canvas'); c.width = Math.ceil(w * px); c.height = Math.ceil(h * px); const g = c.getContext('2d'); g.scale(px / 100, px / 100); g.lineJoin = g.lineCap = 'round'; draw(g); cache.set(k, c); } return c; }
const poly = (g, p, fill) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = fill; g.fill(); };
const ell = (g, x, y, a, b, fill) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fillStyle = fill; g.fill(); };
const rr = (g, x, y, w, h, r, fill) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill(); };
const stroke = (g, p, c, w) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
/** Two-tone ball: a base with its lit side offset, clipped to the shape. */
const ball = (g, x, y, a, b, c) => { ell(g, x, y, a, b, shade(c, -0.32)); g.save(); g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.clip(); ell(g, x - a * 0.22, y - b * 0.24, a * 0.95, b * 0.92, c); ell(g, x - a * 0.4, y - b * 0.45, a * 0.45, b * 0.38, shade(c, 0.16)); g.restore(); };
const shadow = (g, x, y, a, b = a * 0.34) => ell(g, x + a * 0.18, y, a, b, '#120a1640');

/** Vegetation by region kind. Canvas is 1.6 x 2.2 tiles; the foot is at (80, 200). */
export function tree(kind, v, p, px) {
  return sprite(`tree-${kind}-${v}-${p.tree}`, 1.6, 2.2, px, g => {
    const A = p.tree, B = p.tree2, big = 1 + (v - 1) * 0.12; g.translate(80, 200); g.scale(big, big);
    shadow(g, 0, 0, 44);
    if (kind === 'gable') { rr(g, -7, -52, 14, 52, 4, '#5a3b2c'); ball(g, 0, -88, 44, 48, A); ball(g, -20, -58, 26, 24, A); ball(g, 22, -62, 25, 25, B); }
    if (kind === 'cap') { if (v === 2) { rr(g, -11, -70, 22, 70, 9, '#e9d9b8'); rr(g, 2, -68, 9, 66, 6, '#bfa27c'); g.beginPath(); g.moveTo(-54, -62); g.quadraticCurveTo(-48, -128, 0, -130); g.quadraticCurveTo(48, -128, 54, -62); g.quadraticCurveTo(0, -46, -54, -62); g.fillStyle = '#c4563f'; g.fill(); for (const [x, y, r] of [[-26, -88, 8], [2, -108, 9], [26, -82, 7]]) ell(g, x, y, r, r * 0.8, '#f6e6c4'); } else { rr(g, -9, -60, 18, 60, 4, '#4a3426'); ball(g, 0, -104, 50, 54, A); ball(g, -28, -66, 32, 28, B); ball(g, 27, -70, 30, 28, A); } }
    if (kind === 'flat') { if (v === 0) { stroke(g, [[0, 0], [0, -78]], '#5d8a5a', 22); stroke(g, [[-30, -66], [-30, -40], [0, -34]], '#5d8a5a', 15); stroke(g, [[28, -78], [28, -52], [0, -46]], '#4b744c', 14); stroke(g, [[-5, -4], [-5, -78]], '#83ad76', 5); } else { stroke(g, [[-30, 0], [-34, -56], [-8, -96]], '#efe4cc', 15); stroke(g, [[24, 0], [30, -40], [12, -72]], '#cdbb98', 13); } }
    if (kind === 'spire') { rr(g, -7, -62, 14, 62, 4, '#3d3a44'); ball(g, 0, -92, 46, 38, A); for (let i = -4; i <= 4; i++) stroke(g, [[i * 10, -82], [i * 11, -26 - Math.abs(i) * 5]], i % 2 ? B : A, 5); }
    if (kind === 'gate') { rr(g, -6, -30, 12, 30, 3, '#1b1220'); poly(g, [[0, -160], [32, -20], [-32, -20]], B); poly(g, [[0, -160], [6, -20], [-32, -20]], A); if (v === 1) { ell(g, -4, -70, 7, 9, '#ffcf6b'); ell(g, 10, -40, 6, 8, '#ffcf6b'); } }
    if (kind === 'snow') { rr(g, -7, -24, 14, 24, 3, '#4a3730'); for (const [y, w] of [[-20, 46], [-58, 38], [-94, 28]]) { poly(g, [[0, y - 62], [w, y], [-w, y]], B); poly(g, [[0, y - 62], [4, y], [-w, y]], A); poly(g, [[0, y - 62], [w * 0.55, y - 26], [w * 0.1, y - 32], [-w * 0.3, y - 20], [-w * 0.6, y - 24]], '#eef4f7'); } }
    if (kind === 'brick') { if (v === 0) { poly(g, [[-36, 0], [-26, -52], [4, -74], [30, -40], [38, 0]], '#2c1c22'); poly(g, [[-36, 0], [-26, -52], [4, -74], [2, -20], [-8, 0]], '#4b2f33'); stroke(g, [[-6, -8], [2, -28], [-6, -46]], '#ff8a3a', 4); } else { stroke(g, [[0, 0], [-3, -70], [-20, -118]], '#2f2026', 12); stroke(g, [[-2, -58], [26, -96]], '#2f2026', 8); stroke(g, [[-10, -88], [-36, -96]], '#2f2026', 6); ell(g, 26, -98, 5, 5, '#ff8a3a'); } }
    if (kind === 'tower') { if (v === 1) { poly(g, [[-22, 0], [-14, -88], [2, -104], [14, 0]], '#7fc4e6'); poly(g, [[2, -104], [16, -60], [26, 0], [10, 0]], '#4d86b8'); poly(g, [[14, 0], [24, -48], [36, 0]], '#a9def2'); } else { stroke(g, [[0, 0], [8, -50], [26, -88]], '#5a4636', 11); ball(g, 38, -98, 40, 22, A); ball(g, 14, -78, 26, 17, B); } }
    if (kind === 'paper') { poly(g, [[0, -130], [40, -20], [-40, -20]], '#e6d8bb'); poly(g, [[0, -130], [0, -20], [-40, -20]], '#fbf3e0'); stroke(g, [[0, -20], [0, 0]], '#b8a68a', 7); }
  });
}
/** Buildings. Canvas is (w+0.6) x (h+1.7) tiles; the wall base sits 0.2 from the bottom. */
export function house(o, p, i, px) {
  const cw = o.w + 0.6, ch = o.h + 1.7;
  return sprite(`house-${p.kind}-${o.w}x${o.h}-${i % 3}-${o.act}`, cw, ch, px, g => {
    const X = 30, Wd = o.w * 100, base = ch * 100 - 20, wallH = o.h * 52 + 20, top = base - wallH, wall = p.wall, dk = shade(wall, -0.22), roof = p.roof[i % p.roof.length], rd = shade(roof, -0.3), mid = X + (o.w >> 1) * 100 + 50, lit = '#ffd787';
    g.fillStyle = '#120a1638'; g.fillRect(X + 12, base - 8, Wd + 14, 22);
    const roofTop = 26, k = p.kind;
    if (k === 'flat') { rr(g, X, top - 60, Wd, wallH + 60, 6, wall); g.fillStyle = dk; g.fillRect(X + Wd * 0.72, top - 58, Wd * 0.28, wallH + 58); g.fillStyle = roof; g.fillRect(X - 8, top - 74, Wd + 16, 22); g.fillStyle = shade(roof, 0.25); g.fillRect(X - 8, top - 74, Wd + 16, 7); for (let x = X + 16; x < X + Wd - 20; x += 46) { g.fillStyle = rd; g.fillRect(x, top - 20, 16, 8); } ball(g, X + 60, top - 74, 44, 34, roof); }
    else if (k === 'cap') { rr(g, X + 14, top, Wd - 28, wallH, 26, '#e8d6b0'); g.save(); g.beginPath(); g.roundRect(X + 14, top, Wd - 28, wallH, 26); g.clip(); g.fillStyle = '#c4a67c'; g.fillRect(X + Wd * 0.7, top, Wd, wallH); g.restore(); g.beginPath(); g.moveTo(X - 24, top + 34); g.bezierCurveTo(X, roofTop - 30, X + Wd, roofTop - 30, X + Wd + 24, top + 34); g.quadraticCurveTo(X + Wd / 2, top + 72, X - 24, top + 34); g.fillStyle = rd; g.fill(); g.save(); g.clip(); ell(g, X + Wd * 0.4, top - 30, Wd * 0.56, (top - roofTop) * 0.95 + 30, roof); for (let q = 0; q < o.w * 2; q++) ell(g, X + 30 + q * 48, top - 20 - ((q * 37) % 60), 13, 10, '#f8ead0'); g.restore(); }
    else {
      const steep = k === 'gate' || k === 'spire' || k === 'tower';
      g.fillStyle = wall; g.fillRect(X, top, Wd, wallH); g.fillStyle = dk; g.fillRect(X + Wd * 0.74, top, Wd * 0.26, wallH);
      if (k === 'brick') { g.fillStyle = shade(wall, -0.12); for (let y = top + 10, q = 0; y < base - 6; y += 18, q++) for (let x = X + (q % 2) * 20; x < X + Wd - 14; x += 40) g.fillRect(x, y, 26, 4); }
      if (k === 'gable') { g.strokeStyle = '#7a4d33'; g.lineWidth = 7; g.strokeRect(X + 4, top + 4, Wd - 8, wallH - 8); for (let x = 1; x < o.w; x++) stroke(g, [[X + x * 100, top], [X + x * 100, base]], '#7a4d33', 6); }
      if (steep) { const n = Math.max(1, Math.round(o.w / 1.6)), w = Wd / n; for (let q = 0; q < n; q++) { const x = X + q * w, up = q === (n >> 1) ? 8 : 40; poly(g, [[x - 8, top + 10], [x + w / 2, up], [x + w + 8, top + 10]], rd); poly(g, [[x - 8, top + 10], [x + w / 2, up], [x + w * 0.56, top + 10]], roof); } }
      else { poly(g, [[X - 18, top + 14], [X + 34, roofTop], [X + Wd - 34, roofTop], [X + Wd + 18, top + 14]], roof); poly(g, [[X + Wd * 0.72, top + 14], [X + Wd * 0.72, roofTop], [X + Wd - 34, roofTop], [X + Wd + 18, top + 14]], rd); g.strokeStyle = rd; g.lineWidth = 4; for (let y = roofTop + 24; y < top; y += 24) { const f = (y - roofTop) / (top - roofTop); stroke(g, [[X + 34 - 50 * f, y], [X + Wd * 0.72, y]], rd, 3); } if (k === 'snow') { poly(g, [[X - 20, top + 8], [X + 32, roofTop - 6], [X + Wd - 34, roofTop - 6], [X + Wd + 20, top + 8], [X + Wd - 40, top - 8], [X + Wd * 0.6, top + 2], [X + Wd * 0.4, top - 12], [X + 50, top]], '#f3f7f9'); } rr(g, X + Wd - 70, roofTop - 16, 28, 54, 3, k === 'brick' ? '#5c2f2c' : '#8d6a58'); if (k === 'brick') { rr(g, X + 40, roofTop - 24, 34, 70, 3, '#5c2f2c'); ell(g, X + 57, roofTop - 22, 15, 6, '#ff9a4a'); } }
    }
    const cells = []; for (let x = 0; x < o.w; x++) if (x !== o.w >> 1) cells.push(x); for (const x of cells) { const wx = X + x * 100 + 32, wy = top + wallH * 0.32; rr(g, wx - 5, wy - 5, 46, 50, k === 'gate' || k === 'spire' ? 22 : 5, '#4a2f33'); rr(g, wx, wy, 36, 40, k === 'gate' || k === 'spire' ? 18 : 3, lit); stroke(g, [[wx + 18, wy], [wx + 18, wy + 40]], '#4a2f33', 4); }
    rr(g, mid - 26, base - 74, 52, 74, [26, 26, 0, 0], '#3a2228'); rr(g, mid - 20, base - 68, 40, 68, [20, 20, 0, 0], o.act === 'text' ? '#7b4a35' : '#1f7d74'); ell(g, mid + 11, base - 30, 4, 4, '#edb748');
    if (o.act === 'shop' || o.act === 'inn') { rr(g, mid + 36, base - 104, 46, 34, 5, '#2b1a24'); if (o.act === 'shop') { rr(g, mid + 48, base - 98, 12, 20, 2, '#f3e7cf'); rr(g, mid + 58, base - 96, 12, 20, 2, '#edb748'); } else { ell(g, mid + 59, base - 87, 11, 11, '#f3e7cf'); ell(g, mid + 64, base - 90, 10, 10, '#2b1a24'); } }
  });
}
/** Walking figures. look: [skin, hair, coat, extra]. dir 0 up, 1 right, 2 down, 3 left. Canvas 1.2 x 1.8 tiles, feet at (60, 164). */
export function person(look, dir, step, px) {
  return sprite(`p-${look.join('|')}-${dir}-${step}`, 1.2, 1.8, px, g => {
    const [skin, hair, coat, extra = 'none'] = look, [hat, hc = coat] = extra.split(':'), side = dir === 1 || dir === 3, back = dir === 0, d2 = shade(coat, -0.34); g.translate(60, 164); shadow(g, 0, 0, 27, 9); if (dir === 3) g.scale(-1, 1);
    const l = step === 1 ? 5 : step === 2 ? -5 : 0; g.fillStyle = '#2a1a24'; if (side) { rr(g, -8 + l * 1.4, -20, 11, 21, 4, '#2a1a24'); rr(g, -4 - l * 1.4, -20, 11, 21, 4, '#1a1018'); } else { rr(g, -14, -20 + Math.max(0, l), 11, 21 - Math.max(0, l), 4, '#2a1a24'); rr(g, 3, -20 + Math.max(0, -l), 11, 21 - Math.max(0, -l), 4, '#1a1018'); }
    const bw = side ? 17 : 23; g.beginPath(); g.moveTo(-bw * 0.7, -66); g.quadraticCurveTo(0, -74, bw * 0.7, -66); g.lineTo(bw, -14); g.quadraticCurveTo(0, -6, -bw, -14); g.closePath(); g.fillStyle = d2; g.fill(); g.save(); g.clip(); g.fillStyle = coat; g.fillRect(-40, -80, side ? 44 : 46, 80); g.restore();
    if (!back) stroke(g, side ? [[9, -62], [11, -16]] : [[0, -64], [0, -14]], d2, 3.5);
    if (hat === 'satchel') { stroke(g, [[-14, -64], [16, -30]], '#edb748', 5); rr(g, 9, -36, 15, 15, 3, '#a8672f'); }
    if (side) { rr(g, -5 - l, -60, 10, 30, 5, d2); ell(g, -l, -29, 5, 5, skin); } else { rr(g, -bw - 3, -62 + l * 0.6, 10, 32, 5, coat); rr(g, bw - 7, -62 - l * 0.6, 10, 32, 5, d2); ell(g, -bw + 2, -29 + l * 0.6, 5, 5, skin); ell(g, bw - 2, -29 - l * 0.6, 5, 5, shade(skin, -0.15)); }
    if (hat === 'bun') ball(g, 0, -128, 11, 10, hair); if (hat === 'wild') { ball(g, -18, -104, 13, 13, hair); ball(g, 18, -106, 13, 13, hair); ball(g, 0, -122, 16, 12, hair); }
    ell(g, 0, -92, 25, 26, shade(skin, -0.2)); g.save(); g.beginPath(); g.ellipse(0, -92, 25, 26, 0, 0, 7); g.clip(); ell(g, -5, -95, 25, 26, skin); g.restore();
    g.fillStyle = hair; if (back) ell(g, 0, -95, 26, 25, hair); else if (side) { g.beginPath(); g.arc(-2, -95, 26, Math.PI * 0.62, Math.PI * 1.82); g.quadraticCurveTo(4, -106, -4, -88); g.closePath(); g.fill(); } else { g.beginPath(); g.arc(0, -95, 26, Math.PI * 0.97, Math.PI * 2.03); g.quadraticCurveTo(12, -108, 0, -106); g.quadraticCurveTo(-14, -108, -26, -90); g.closePath(); g.fill(); }
    if (!back) { const e = side ? [14] : [-9, 10]; for (const x of e) ell(g, x, -88, 3.2, 4.4, '#1d1218'); }
    if (hat === 'cap') { ell(g, 0, -108, 27, 15, hc); rr(g, side ? 6 : -26, -106, side ? 28 : 52, 7, 4, shade(hc, -0.35)); }
    if (hat === 'hood' || hat === 'scarf') { g.beginPath(); g.arc(0, -94, 29, Math.PI * (back ? 0 : 0.86), Math.PI * (back ? 2 : 2.14)); g.quadraticCurveTo(0, back ? -90 : -116, -28, -84); g.closePath(); g.fillStyle = hc; g.fill(); rr(g, -18, -70, 36, 10, 5, shade(hc, -0.2)); }
    if (hat === 'tricorn') { poly(g, [[-34, -102], [-16, -130], [16, -130], [34, -102], [0, -110]], hc); stroke(g, [[-30, -103], [0, -110], [30, -103]], '#edb748', 3); }
    if (hat === 'brim' || hat === 'tall') { ell(g, 0, -108, 36, 9, shade(hc, -0.25)); rr(g, -17, hat === 'tall' ? -150 : -132, 34, hat === 'tall' ? 42 : 25, 7, hc); stroke(g, [[-16, -112], [16, -112]], shade(hc, -0.5), 5); }
    if (hat === 'crown') { poly(g, [[-20, -110], [-22, -132], [-9, -120], [0, -136], [9, -120], [22, -132], [20, -110]], hc); }
    if (hat === 'horns') { stroke(g, [[-16, -112], [-30, -130], [-24, -146]], hc, 6); stroke(g, [[16, -112], [30, -130], [24, -146]], hc, 6); }
    if (hat === 'goggles') { stroke(g, [[-25, -106], [25, -106]], '#5a3a28', 6); if (!back) { ell(g, -9, -106, 8, 8, '#c9a24a'); ell(g, -9, -106, 5, 5, '#9fe0ee'); ell(g, 11, -106, 8, 8, '#c9a24a'); ell(g, 11, -106, 5, 5, '#9fe0ee'); } }
  });
}
/** Small props, 1 x 1.6 tiles, foot at (50, 148). */
export function prop(k, st, px, c) {
  return sprite(`prop-${k}-${st}-${c || ''}`, 1.2, 1.8, px, g => {
    g.translate(60, 162); if (k !== 'cave') shadow(g, 0, 0, 24, 8);
    if (k === 'sign') { rr(g, -5, -60, 10, 60, 2, '#6b4632'); rr(g, -36, -84, 72, 38, 4, '#a8754a'); rr(g, -36, -84, 72, 8, 4, '#c8935f'); stroke(g, [[-24, -66], [22, -66]], '#5a3826', 5); stroke(g, [[-24, -56], [8, -56]], '#5a3826', 5); }
    if (k === 'chest') { rr(g, -30, -40, 60, 40, 5, '#7a4a2e'); rr(g, -30, st ? -58 : -48, 60, 20, [14, 14, 2, 2], '#a8672f'); if (st) rr(g, -26, -42, 52, 9, 2, '#1d1018'); else { rr(g, -8, -38, 16, 16, 3, '#edb748'); } stroke(g, [[-20, -40], [-20, 0]], '#4b2c1e', 5); stroke(g, [[20, -40], [20, 0]], '#4b2c1e', 5); }
    if (k === 'lamp') { rr(g, -4, -92, 8, 92, 2, '#2e2430'); rr(g, -14, -6, 28, 7, 2, '#2e2430'); rr(g, -14, -124, 28, 34, 5, '#2e2430'); rr(g, -10, -120, 20, 26, 4, st ? c : shade(c, -0.55)); poly(g, [[-18, -122], [0, -138], [18, -122]], '#2e2430'); }
    if (k === 'bell') { stroke(g, [[-30, 0], [-26, -104], [26, -104], [30, 0]], '#5a4636', 8); poly(g, [[-9, -92], [9, -92], [22, -44], [-22, -44]], st ? '#ffd86b' : c); rr(g, -26, -48, 52, 9, 4, shade(c, -0.3)); ell(g, 0, -36, 6, 6, '#3a2228'); }
    if (k === 'stone') { poly(g, [[-26, 0], [-20, -78], [-4, -92], [18, -80], [26, 0]], st ? shade(c, 0.3) : c); poly(g, [[4, 0], [6, -88], [18, -80], [26, 0]], shade(c, -0.3)); ell(g, -4, -48, 9, 9, st ? '#ffe28a' : shade(c, -0.45)); }
    if (k === 'lore') { rr(g, -24, -22, 48, 22, 3, '#7d7180'); rr(g, -20, -58, 40, 40, 3, '#a89ca6'); rr(g, -20, -58, 40, 9, 3, '#c9bec4'); for (const y of [-44, -36, -28]) stroke(g, [[-12, y], [y === -28 ? 2 : 12, y]], '#5b4f60', 3.5); }
    if (k === 'site') { ell(g, 0, -34, 26, 26, '#fff0b855'); poly(g, [[0, -72], [9, -43], [36, -34], [9, -25], [0, 4], [-9, -25], [-36, -34], [-9, -43]], st ? '#8f7f86' : '#ffe39a'); }
    if (k === 'cave') { g.beginPath(); g.moveTo(-48, 2); g.quadraticCurveTo(-52, -100, 0, -104); g.quadraticCurveTo(52, -100, 48, 2); g.fillStyle = '#5b5260'; g.fill(); g.beginPath(); g.moveTo(-30, 2); g.quadraticCurveTo(-34, -78, 0, -80); g.quadraticCurveTo(34, -78, 30, 2); g.fillStyle = '#120a16'; g.fill(); }
    if (k === 'crate') { rr(g, -26, -50, 52, 50, 3, '#a8754a'); g.strokeStyle = '#6b4632'; g.lineWidth = 6; g.strokeRect(-23, -47, 46, 44); stroke(g, [[-22, -46], [22, -4]], '#6b4632', 5); }
    if (k === 'gate') { rr(g, -52, -78, 12, 80, 3, '#5a3826'); rr(g, 40, -78, 12, 80, 3, '#5a3826'); for (const y of [-64, -36]) { rr(g, -56, y, 112, 13, 3, '#c9452f'); for (let x = -46; x < 50; x += 34) rr(g, x, y, 16, 13, 0, '#f3e7cf'); } }
    if (k === 'table') { ell(g, 0, -38, 44, 18, '#4b2c1e'); ell(g, 0, -42, 44, 18, '#8a5a3c'); rr(g, -6, -34, 12, 34, 3, '#4b2c1e'); for (const [x, q] of [[-16, '#35b6a4'], [2, '#f3e7cf'], [18, '#f0573a']]) rr(g, x - 6, -50, 12, 14, 2, q); }
    if (k === 'door') { rr(g, -40, -128, 80, 130, 6, '#3a2228'); rr(g, -32, -120, 64, 122, 4, st ? '#fff6dc' : '#b8392c'); if (!st) { ell(g, 0, -64, 17, 17, '#edb748'); ell(g, 0, -64, 12, 12, '#1d1420'); stroke(g, [[0, -64], [7, -72]], '#f3e7cf', 3); } }
    if (k === 'cairn') for (const [y, a, q] of [[-8, 30, '#8a93a4'], [-28, 24, '#a5aebc'], [-45, 18, '#8a93a4'], [-59, 12, '#b9c1cc']]) ball(g, 0, y, a, a * 0.42, q);
    if (k === 'shelf') { rr(g, -44, -96, 88, 98, 3, '#5a4336'); for (let r = 0; r < 3; r++) { rr(g, -38, -90 + r * 30, 76, 25, 1, '#2a1c1c'); for (let i = 0; i < 9; i++) rr(g, -36 + i * 8, -88 + r * 30 + (i * 5 + r * 3) % 6, 6.5, 23 - (i * 5 + r * 3) % 6, 1, ['#a0483a', '#4a6a8a', '#c9a24a', '#e9dcc3'][(i * 3 + r) % 4]); } }
    if (k === 'mould') { rr(g, -44, -58, 88, 58, 4, '#4a3a44'); rr(g, -36, -50, 72, 44, 16, '#2a1d26'); ell(g, 0, -40, 11, 11, '#6b5560'); rr(g, -14, -32, 28, 24, 6, '#6b5560'); }
    if (k === 'plate') { ell(g, 0, -6, 34, 14, shade(c, -0.4)); ell(g, 0, -10, 34, 14, st ? '#ffe28a' : c); }
  });
}
/** Landmarks: one per region, so you can always tell where you are. */
export function landmark(o, p, px) {
  const cw = o.w + 1, ch = o.h + 5;
  return sprite(`land-${o.type}`, cw, ch, px, g => {
    const X = cw * 50, B = ch * 100 - 30; g.translate(X, B); ell(g, 14, 0, o.w * 52, 30, '#120a1640'); const L = LAND[o.type]; L?.(g, o);
  });
}
const LAND = {
  lighthouse(g) { poly(g, [[-92, 0], [-58, -470], [58, -470], [92, 0]], '#f5ecd6'); poly(g, [[22, 0], [16, -470], [58, -470], [92, 0]], '#cbb69a'); for (const [y, h] of [[-90, 90], [-270, 90]]) { const a = 92 - 34 * (-y / 470), b = 92 - 34 * ((-y + h) / 470); poly(g, [[-a, y], [-b, y - h], [b, y - h], [a, y]], '#d14a33'); poly(g, [[20, y], [18, y - h], [b, y - h], [a, y]], '#9a2f22'); } rr(g, -76, -490, 152, 24, 4, '#3a2c3a'); rr(g, -44, -574, 88, 86, 6, '#ffe28a'); stroke(g, [[-44, -574], [-44, -490]], '#3a2c3a', 9); stroke(g, [[0, -574], [0, -490]], '#3a2c3a', 7); stroke(g, [[44, -574], [44, -490]], '#3a2c3a', 9); poly(g, [[-66, -570], [0, -650], [66, -570]], '#d14a33'); poly(g, [[8, -570], [0, -650], [66, -570]], '#9a2f22'); rr(g, -24, -62, 48, 62, [24, 24, 0, 0], '#3a2228'); },
  greattree(g) { poly(g, [[-120, 6], [-70, -200], [-78, -380], [78, -380], [70, -200], [130, 6], [40, -26], [0, 8], [-40, -26]], '#6b4a34'); poly(g, [[10, 0], [20, -380], [78, -380], [70, -200], [130, 6], [40, -26]], '#4a3124'); for (const [x, y, a, b, c] of [[-170, -420, 140, 110, '#2f6a45'], [170, -430, 140, 112, '#24553a'], [0, -560, 210, 150, '#3a7d4e'], [-90, -470, 130, 100, '#3f8a56'], [100, -500, 130, 100, '#2f6a45']]) ball(g, x, y, a, b, c); rr(g, -26, -76, 52, 80, [26, 26, 0, 0], '#2a1a18'); for (const [x, y] of [[-40, -190], [34, -250], [-20, -310]]) rr(g, x, y, 28, 34, 12, '#ffd787'); },
  ribs(g, o) { for (let i = 0; i < o.w; i++) { const x = (i - (o.w - 1) / 2) * 104, h = 300 + 90 * Math.sin(i * 0.9 + 0.6); g.beginPath(); g.moveTo(x - 24, 0); g.quadraticCurveTo(x - 74, -h * 0.7, x + 34, -h); g.quadraticCurveTo(x - 14, -h * 0.6, x + 20, 0); g.fillStyle = '#efe3c8'; g.fill(); g.beginPath(); g.moveTo(x + 6, 0); g.quadraticCurveTo(x - 34, -h * 0.62, x + 34, -h); g.quadraticCurveTo(x - 14, -h * 0.6, x + 20, 0); g.fillStyle = '#c2ad86'; g.fill(); } rr(g, -o.w * 52, -30, o.w * 104, 34, 16, '#d8c7a2'); },
  belltower(g) { for (const [x, h, w] of [[-110, 330, 70], [110, 370, 74], [0, 520, 96]]) { rr(g, x - w / 2, -h, w, h, 4, '#a9b7c4'); g.fillStyle = '#73869a'; g.fillRect(x + w * 0.16, -h, w * 0.34, h); poly(g, [[x - w * 0.62, -h], [x, -h - 150], [x + w * 0.62, -h]], '#2c6f76'); poly(g, [[x + 6, -h], [x, -h - 150], [x + w * 0.62, -h]], '#1d4d58'); rr(g, x - 15, -h + 34, 30, 70, 15, '#1c2c3a'); poly(g, [[x - 5, -h + 52], [x + 5, -h + 52], [x + 11, -h + 86], [x - 11, -h + 86]], '#edb748'); } },
  eclipsegate(g) { rr(g, -190, -380, 96, 384, 5, '#33263f'); rr(g, 94, -380, 96, 384, 5, '#281c33'); g.beginPath(); g.moveTo(-190, -370); g.arc(0, -370, 190, Math.PI, 0); g.lineTo(94, -370); g.arc(0, -370, 94, 0, Math.PI, true); g.closePath(); g.fillStyle = '#3d2f4b'; g.fill(); ell(g, 0, -430, 88, 88, '#ffcf6b'); ell(g, 6, -428, 80, 80, '#120a16'); for (const x of [-142, 142]) for (const y of [-300, -180]) rr(g, x - 13, y, 26, 48, 13, '#ffcf6b'); },
  monastery(g) { poly(g, [[-240, 4], [-150, -260], [-60, -380], [40, -330], [150, -230], [240, 4]], '#6d7f92'); poly(g, [[40, 4], [40, -330], [150, -230], [240, 4]], '#51617a'); poly(g, [[-150, -260], [-60, -380], [40, -330], [86, -290], [20, -280], [-30, -310], [-90, -260]], '#f3f7f9'); for (const [x, y, w, h] of [[-60, -200, 190, 110], [-30, -300, 130, 90]]) { rr(g, x, y, w, h, 3, '#e9dcc3'); g.fillStyle = '#bca88c'; g.fillRect(x + w * 0.7, y, w * 0.3, h); poly(g, [[x - 26, y + 6], [x + 20, y - 44], [x + w - 20, y - 44], [x + w + 26, y + 6]], '#a0483a'); for (let i = 0; i < 3; i++) rr(g, x + 18 + i * w * 0.3, y + 34, 20, 30, 3, '#ffd787'); } rr(g, 14, -96, 44, 100, [22, 22, 0, 0], '#2a1a22'); },
  furnace(g) { poly(g, [[-230, 4], [-120, -400], [-70, -430], [70, -430], [120, -400], [230, 4]], '#4a3036'); poly(g, [[30, 4], [30, -430], [70, -430], [120, -400], [230, 4]], '#321f28'); ell(g, 0, -424, 84, 24, '#ff7a2c'); ell(g, 0, -426, 60, 15, '#ffd36b'); stroke(g, [[-10, -416], [-26, -300], [10, -230], [-14, -120]], '#ff7a2c', 22); stroke(g, [[-10, -416], [-26, -300], [10, -230], [-14, -120]], '#ffd36b', 8); g.beginPath(); g.arc(0, -10, 70, Math.PI, 0); g.fillStyle = '#1d1018'; g.fill(); g.beginPath(); g.arc(0, -6, 48, Math.PI, 0); g.fillStyle = '#ff8a3a'; g.fill(); },
  wheel(g) { poly(g, [[-70, 0], [-46, -330], [46, -330], [70, 0]], '#8fa6cf'); poly(g, [[14, 0], [12, -330], [46, -330], [70, 0]], '#5f76a8'); g.save(); g.translate(0, -400); g.strokeStyle = '#c9a24a'; g.lineWidth = 22; g.beginPath(); g.arc(0, 0, 170, 0, 7); g.stroke(); for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); stroke(g, [[0, 0], [0, -168]], '#c9a24a', 10); poly(g, [[-20, -168], [20, -168], [0, -206]], '#edb748'); } g.restore(); ell(g, 0, -400, 34, 34, '#edb748'); ell(g, 0, -400, 16, 16, '#2a2140'); rr(g, -22, -70, 44, 70, [22, 22, 0, 0], '#2a2140'); },
};

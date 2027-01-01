// Where the windows are in the rooms behind the pages (parlours.js). Kept apart, because the painter cuts the glass out after the picture is done.
const TAU = Math.PI * 2, box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const arch = (x, y0, y1, w) => { const P = [[x - w, y1]]; for (let i = 0; i <= 24; i++) { const a = Math.PI - (i / 24) * Math.PI; P.push([x + Math.cos(a) * w, y0 + w - Math.sin(a) * w]); } return [...P, [x + w, y1]]; }, disc = (x, y, r) => Array.from({ length: 48 }, (_, i) => [x + Math.cos(i / 48 * TAU) * r, y + Math.sin(i / 48 * TAU) * r]);
/** What is cut away, and the bars that are not: open outlines, then [x0, y0, x1, y1, half width]. */
export const PANES = {
  journal: { open: [arch(-84, 26, 178, 46)], bars: [[-84, 20, -84, 180, 2], [-132, 76, -36, 76, 2], [-132, 126, -36, 126, 2]] },
  map: { open: [disc(-86, 92, 50)], bars: [[-86, 40, -86, 144, 2], [-138, 92, -34, 92, 2]] },
  cards: { open: [arch(150, 4, 128, 40)], bars: [[150, 0, 150, 130, 1.8], [108, 50, 192, 50, 1.8], [108, 90, 192, 90, 1.8]] },
  hands: { open: [box(-136, 54, -48, 148)], bars: [[-92, 52, -92, 150, 2.2], [-138, 101, -46, 101, 2.2]] },
  halls: { open: [disc(150, 74, 56)], bars: Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI; return [150 - Math.cos(a) * 58, 74 - Math.sin(a) * 58, 150 + Math.cos(a) * 58, 74 + Math.sin(a) * 58, 1.7]; }) },
  codex: { open: [arch(150, 8, 168, 34)], bars: [[150, 4, 150, 170, 1.8], [114, 44, 186, 44, 1.8], [114, 84, 186, 84, 1.8], [114, 126, 186, 126, 1.8]] },
  hints: { open: [disc(-88, 112, 44)], bars: [[-88, 66, -88, 158, 2], [-134, 112, -42, 112, 2]] },
  settings: { open: [disc(394, 88, 47)], bars: [[394, 40, 394, 136, 2], [346, 88, 442, 88, 2], [360, 54, 428, 122, 1.4], [428, 54, 360, 122, 1.4]] },
};

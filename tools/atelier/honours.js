// A medal: a ribbon, and a gold rim open in the middle so that whoever it honours can stand in it. Nine studs, one of them empty.
import * as K from './kit.js';
const { gold, oval, cloth, shape, ball, curve, FUR } = K;
const RED = ['#2a0810', '#701824', '#b8302c', '#e8685a', '#ffc8a8'], TEAL = ['#04181c', '#0e4048', '#1f7c78', '#58c4b0', '#d8fff0'], GREEN = [['#3a2408', '#a8741c', '#ffe9a0'], ['#4a2c0a', '#d09a34', '#fff6cc']], X = 150, Y = 212;
const medal = C => {
  C.L = [96, 84]; C.ink = '#170a10'; C.glow = '#fff3c8'; C.to('body');
  cloth(C, '66,-6! 124,-6! 172,92! 128,112!', RED, ['86,0,1 146,98,2', '106,0,1 158,94,2'], { R: 20 }); cloth(C, '234,-6! 176,-6! 128,92! 172,112!', RED, ['214,0,1 154,98,2', '194,0,1 142,94,2'], { R: 20 }); C.fill(shape('84,-6! 104,-6! 162,97! 146,104!'), TEAL[2], 0.92); C.fill(shape('216,-6! 196,-6! 138,97! 154,104!'), TEAL[2], 0.92); C.line(curve('86,-6,1 147,103,1', false, 4), 1.3, '#f0d080', 0.8); C.line(curve('214,-6,1 153,103,1', false, 4), 1.3, '#f0d080', 0.8);
  gold(C, [oval(X, 78, 20, 12)], { R: 7, lw: 0.9, hole: oval(X, 78, 11, 5) }); gold(C, [oval(X, Y, 134)], { R: 15, lw: 1.3, hole: oval(X, Y, 98) });
  for (let i = 0; i < 52; i++) { const a = (i / 52) * Math.PI * 2, s = Math.sin(a + 1.5708) >= 0 ? 1 : 1; C.tuft(X + Math.cos(a) * 110, Y + Math.sin(a) * 110, a + (a > 1.5708 && a < 4.7124 ? 0.95 : -0.95) * s, 20, 4.6, GREEN[i % 2], 0.25, { ...FUR, lw: 0.45, drop: 0.35 }); }
  for (let i = 0; i < 90; i++) { const a = (i / 90) * Math.PI * 2; C.fill(oval(X + Math.cos(a) * 101.5, Y + Math.sin(a) * 101.5, 1.7), '#fff0b8', 0.9); }
  for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + Math.PI + (i * Math.PI * 2) / 9, x = X + Math.cos(a) * 117, y = Y + Math.sin(a) * 117; gold(C, [oval(x, y, 10.5)], { R: 5, lw: 0.7 }); if (i === 5) { C.fill(oval(x, y, 6), '#1c0c12'); C.fill(oval(x + 1, y + 1.4, 4.6), '#3a1c1c', 0.8); } else ball(C, x, y, 6.2, i % 2 ? ['#04282c', '#149084', '#a0ffe4', '#ffffff'] : ['#3a0812', '#c02c30', '#ffa08a', '#ffffff'], { hatch: 0, gloss: 1.8, lw: 0.6 }); }
  return { bloom: 0.28, vig: 0, con: 0.3, sat: 1.12 };
};
export default { medal };

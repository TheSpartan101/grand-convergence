// The Guardians where they live, each as wide as a screen (640 by 360 units): the whole creature, its Hold no higher than its knees, and somebody small who has come to play.
import * as K from './kit.js';
import { END } from './story.js';
import { beast, solid, rock, gold, tower, puff, clump, CROWN } from './world.js';
import { sky, ground, night, moon, house, blades, hometree, cap, lamp, pane, DIM, WOOD, STONE, RED, BLUE, GOLDEN, PLUM } from './lands.js';
import { arm } from './choir.js';
const { oval, shape, limb, curve, small, rnd } = K;
/** The one who came. Lit from in front, with a lamp held up. */
const you = (C, x, y, h, rim = '#fff0c8', f = 1) => { C.light(x + f * h * 0.3, y - h * 0.45, h * 1.5, '#ffc860', 0.55); small(C, x, y, h, 'stand', f, { c: '#0c0512', rim, lamp: true }); C.fill(oval(x + f * h * 0.33, y - h * 0.42, h * 0.07), '#fff8d8'); C.light(x + f * h * 0.33, y - h * 0.42, h * 0.5, '#ffd070', 0.9); };
/** A beam of light from (x, y) to one side, opening as it goes. */
const ray = (C, x, y, to, lift, w0, w1, a) => { const g = C.g; g.save(); g.globalCompositeOperation = 'lighter'; const G = g.createLinearGradient(x * 1, y, to, y + lift); G.addColorStop(0, `rgba(255,232,150,${a})`); G.addColorStop(0.5, `rgba(255,222,130,${a * 0.5})`); G.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = G; C.poly([[x, y - w0], [to, y + lift - w1], [to, y + lift + w1], [x, y + w0]]); g.fill(); g.restore(); };
const boat = (C, x, y, s, ramp, tilt = 0) => { const u = (a, b) => `${(x + (a + b * tilt) * s).toFixed(1)},${(y + b * s + a * tilt * s).toFixed(1)}`; solid(C, [shape(`${u(-17, -5)}! ${u(-10, -2)} ${u(0, -1.4)} ${u(10, -2)} ${u(18, -6)}! ${u(12, 5)} ${u(0, 7)} ${u(-11, 5)}`)], ramp, { R: 7 * s, lw: 1.1, hatch: 0.6 }); C.line([[x - 14 * s, y - 2 * s], [x, y + 0.6 * s], [x + 15 * s, y - 2.6 * s]], 1, ramp[4], 0.7); };
const fog = (C, n, y0, y1, c, seed) => { const R = rnd(seed); for (let i = 0; i < n; i++) C.light(-170 + R() * 640, y0 + R() * (y1 - y0), 34 + R() * 50, c, 0.1 + R() * 0.12); };

export default {
  'wide-guard-rootholm'(C) {
    sky(C, [196, 60], '#fff6c0', '#06120a', ['#06200e', '#10401c', '#2c7430', '#64a844', '#c0e070', '#fffbc8'], { reach: 190, swirl: 0.8, band: 0.3, rays: 0.24 }, [210, -60]);
    const FAR = ['#06180e', '#10361e', '#245c34', '#488c4c', '#8cc078'], R = rnd(12); for (let i = 0; i < 15; i++) { const x = i < 8 ? -172 + i * 23 : 318 + (i - 8) * 24, w = 5 + R() * 8; rock(C, [limb(`${x},-12,${w} ${x + R() * 8},110,${w * 0.9} ${x - 4 + R() * 8},252,${w * 1.5}`)], FAR, { R: w, lw: 1, hatch: 0.5 }); }
    C.light(190, 90, 190, '#fff2a0', 0.3); ground(C, '-178,262! -90,250 20,258 150,250 280,258 390,250 478,262!', ['#06180c', '#123c1a', '#2c6c2c', '#68a844', '#d8f090']);
    for (const [x, y, s, n] of [[-136, 262, 0.72, 5], [-84, 258, 0.56, 8], [-38, 262, 0.44, 3], [420, 262, 0.7, 9], [452, 268, 0.5, 4]]) hometree(C, x, y, s, { seed: n }); // the tallest trees in the Ninefold, and where they come up to
    fog(C, 16, 236, 290, '#e8ffb0', 3); C.light(200, 150, 190, '#ffffc8', 0.22); beast(C, 'grove', 206, 150, 296, { f: -1, lit: 1.06 });
    for (const [x, y, w, r, f] of [[14, 56, 17, -8, 1], [-8, 74, 13, 6, 1], [30, 84, 11, 0, 1], [368, 46, 15, 10, -1], [392, 64, 11, 4, -1]]) beast(C, 'papercrow', x, y, w, { rot: r, f });
    fog(C, 14, 292, 330, '#f0ffc0', 7); ground(C, '-178,318! -60,308 60,320 158,314 270,322 380,312 478,320!', ['#0a200e', '#1c5020', '#3c8c34', '#8ccc58', '#f0ffb0']); blades(C, [[-178, 306], [478, 306], [478, 372], [-178, 372]], 560, ['#b8f080', '#1c5020', '#70b848', '#0c3010'], [-176, 474, 316, 368]);
    for (const [x, y, s, r] of [[-154, 340, 1.5, RED], [-136, 350, 1, RED], [446, 338, 1.6, RED], [428, 350, 1, GOLDEN]]) cap(C, x, y, s, r);
    for (const [x, y, s] of [[-168, 2, 2.9], [-104, -12, 2.3], [410, -12, 2.3], [466, 4, 2.9]]) solid(C, [clump(x, y, s, CROWN)], DIM, { R: 30, lw: 1.5, hatch: 0.7 });
    you(C, 8, 344, 27, '#f8ffc8'); K.motes(C, 130, ['#f4ffb0', '#ffe488', '#c8ff90', '#ffffff'], { x: [-170, 470], y: [20, 340] }); return END;
  },
  'wide-guard-lanternquay'(C) {
    sky(C, [236, 78], '#ffe8b0', '#0a0a1c', ['#03061a', '#081638', '#143064', '#2c5890', '#5c8cb8', '#e0d0b0'], { reach: 130, swirl: 1.7, band: 0.4, rays: 0.1 }, [150, 10]); night(C, 120, 120, 5);
    for (const [x, y, s] of [[-150, 66, 2.3], [-60, 44, 1.9], [30, 74, 1.6], [352, 60, 1.9], [440, 40, 2.4], [404, 112, 1.5]]) puff(C, x, y, s, ['#070f2c', '#122650', '#2c4c80', '#6484ac', '#c0d4e4']);
    const at = [206 + 25 * 0.94, 150 - 98 * 0.94]; for (const [k, v] of [[1, 0.2], [0.72, 0.22], [0.42, 0.3], [0.16, 0.4]]) { ray(C, ...at, -240, 44, 7 * k + 1, 70 * k, v); ray(C, ...at, 560, -34, 7 * k + 1, 56 * k, v * 0.85); }
    ground(C, '-178,216! -60,210 20,202 90,210 180,204 300,212 478,206!', ['#040c20', '#0c1c3c', '#183460', '#305c88', '#6c9cb8'], { hatch: 0.4 }); K.sea(C, 214, ['#03102a', '#0a3058', '#186890', '#60b4d0'], { rows: 4, amp: 9, x0: -176, x1: 476, y1: 276, seed: 3 });
    // the town it has looked after, which comes up to its ankles
    for (const [x, h, w, r] of [[-166, 34, 19, BLUE], [-148, 48, 18, RED], [-128, 38, 20, GOLDEN], [-108, 56, 18, PLUM], [-88, 42, 20, RED], [-68, 34, 18, BLUE], [-50, 46, 18, GOLDEN]]) house(C, x, 262, w, h, r);
    rock(C, [[[-178, 260], [-36, 260], [-30, 300], [-178, 300]]], STONE, { R: 11, lw: 1.5, hatch: 0.7 }); for (let i = 0; i < 6; i++) lamp(C, -164 + i * 24, 261, 17);
    C.light(206, 180, 150, '#ffe8a0', 0.16); beast(C, 'walkinglight', 206, 150, 282); C.light(...at, 60, '#ffd880', 0.34);
    K.sea(C, 292, ['#04142c', '#0c3c68', '#1c78a4', '#80d0e0'], { rows: 4, amp: 11, x0: -176, x1: 476, seed: 21 }); { const Q = rnd(5); for (const [x, y, w] of [[108, 300, 40], [300, 308, 40]]) for (let i = 0; i < 70; i++) { const a = Q() * Math.PI, k = Q() ** 0.6; C.fill(oval(x + Math.cos(a) * w * k * 1.2, y - Math.sin(a) * w * k * 0.7, 0.5 + Q() * 1.5), i % 3 ? '#f4fcff' : '#a8dcf0', 0.85); } for (let i = 0; i < 210; i++) { const x = -170 + Q() * 660, y = Q() * 340; C.line([[x, y], [x - 4, y + 15]], 0.55, '#c8e4f8', 0.28 + Q() * 0.25); } }
    for (const [x, y, w, r, f] of [[120, 52, 15, -8, 1], [96, 78, 11, 8, 1], [326, 34, 13, 4, -1]]) beast(C, 'papercrow', x, y, w, { rot: r, f });
    rock(C, [shape('-178,372! -178,336 -60,330 62,338! 66,372!')], WOOD, { R: 9, lw: 1.7, tex: (x, y) => (K.fbm(x / 34, y / 2.4) - 0.5) * 1.2 }); for (const x of [-150, -70, 50]) { rock(C, [[[x - 5, 318], [x + 5, 318], [x + 5, 366], [x - 5, 366]]], WOOD, { R: 5, lw: 1.3 }); gold(C, [oval(x, 318, 6, 2.4)], { R: 2, lw: 0.8 }); }
    you(C, 6, 344, 27, '#fff0c8'); K.motes(C, 40, ['#fff4c8', '#ffffff'], { x: [-170, 470], y: [200, 340] }); return END;
  },
  'wide-guard-hollowmere'(C) {
    sky(C, [226, 74], '#e8fff4', '#04121a', ['#021018', '#062830', '#0e5058', '#28787c', '#6cb8a8', '#d0f0dc'], { reach: 170, swirl: 1.2, band: 0.34, rays: 0.1 }, [150, 10]); night(C, 130, 130, 9); moon(C, 226, 84, 74, ['#2c6468', '#5ca098', '#a0dcc4', '#dcfff0', '#ffffff']);
    for (const [x, y, s] of [[-150, 158, 2], [-60, 150, 1.6], [408, 152, 2.1], [466, 138, 1.8]]) puff(C, x, y, s, ['#06282c', '#105458', '#30908c', '#80ccb8', '#f0fff0']); ground(C, '-178,202! -130,184 -96,192 -50,178 -10,196 60,190 110,200 200,196 260,190 300,198 350,182 400,194 440,182 478,196!', ['#03141a', '#08303a', '#14585c', '#348c84', '#84ccb8'], { hatch: 0.5 });
    const ST = { ramp: ['#0c2028', '#24545c', '#4c9090', '#98d4c4', '#f0fff0'], tiles: ['#06282c', '#0e6068', '#28a49c', '#8ce8d0', '#f4fff8'], roof: 'cone' }, sink = (x, y, w) => C.line([[x - w, y + 1], [x, y + 3], [x + w, y + 1]], 1.7, '#e0fff4', 0.85); K.sea(C, 210, ['#02161e', '#0a444c', '#1c8480', '#70d0bc'], { rows: 3, amp: 5, x0: -176, x1: 476, y1: 250, seed: 5 });
    for (const [x, y, w, h, r, n] of [[-150, 244, 18, 42, 32, 2], [-116, 250, 23, 70, 42, 3], [-80, 246, 17, 38, 30, 2], [-52, 242, 14, 30, 24, 1], [416, 246, 18, 48, 34, 2], [450, 252, 23, 64, 42, 3]]) { tower(C, x, y, w, h, { ...ST, rh: r, win: n, bands: 2 }); sink(x, y, w * 0.8); }
    K.sea(C, 246, ['#03181e', '#0c484e', '#1c8480', '#70d0bc'], { rows: 3, amp: 7, x0: -176, x1: 476, y1: 290, seed: 11 });
    C.light(226, 170, 170, '#c8fff0', 0.24); beast(C, 'slowhand', 226, 172, 306, { lit: 1.1 }); for (const x of [200, 252]) C.light(x, 136, 30, '#ffe870', 0.5);
    K.sea(C, 300, ['#03181e', '#0c484e', '#1c8480', '#80dcc8'], { rows: 3, amp: 9, x0: -176, x1: 476, seed: 27 }); C.light(226, 318, 74, '#ffe8a0', 0.25);
    const BOAT = ['#1c0c10', '#54282c', '#a05c40', '#e0a870', '#fff0c8']; for (const [x, y, s, t, c] of [[372, 306, 1.1, 0.04, BOAT], [404, 316, 1.3, -0.05, ['#0c1c2c', '#24506c', '#58a0b4', '#b0e4e0', '#ffffff']], [440, 308, 1.1, 0.06, BOAT]]) { boat(C, x, y, s, c, t); pane(C, x + 9 * s, y - 9 * s, 0.7 * s); } // all put, very gently, to one side
    const A = ['#1c0a2e', '#4a1a5a', '#98406a', '#f0806a', '#ffe0b0']; arm(C, '-196,262,24 -150,214,21 -106,212,17 -76,244,14 -70,284,11 -50,308,8 -22,312,5 -6,300,2.6', A, -1); gold(C, [oval(-90, 228, 21, 9, 0.9)], { R: 4, lw: 1.2, hole: oval(-90, 228, 16, 6, 0.9) });
    rock(C, [shape('-178,372! -178,338 -60,332 88,340! 94,372!')], ['#0c1014', '#2c3c3c', '#5c7468', '#a0b494', '#f0f8d8'], { R: 9, lw: 1.7, tex: (x, y) => (K.fbm(x / 34, y / 2.4) - 0.5) * 1.2 }); for (const x of [-148, -40, 78]) { rock(C, [[[x - 5, 320], [x + 5, 320], [x + 5, 366], [x - 5, 366]]], ['#0c1014', '#2c3c3c', '#5c7468', '#a0b494', '#f0f8d8'], { R: 5, lw: 1.3 }); gold(C, [oval(x, 320, 6, 2.4)], { R: 2, lw: 0.8 }); }
    you(C, 26, 346, 27, '#e8fff0', -1); K.motes(C, 70, ['#c8fff0', '#ffffff', '#ffe8a0'], { x: [-170, 470], y: [60, 330] }); return END;
  },
  'wide-guard-cindermarch'(C) {
    const SOOT = ['#1c0a14', '#442030', '#844044', '#dc8458', '#ffd8a0'], BLACK = ['#10060c', '#341418', '#682c24', '#b06034', '#ffb870'], ST = { ramp: ['#1c0c10', '#4c2420', '#8c4c34', '#d08c5c', '#ffdca8'], lit: '#ff9838' };
    sky(C, [212, 120], '#ffc070', '#10060a', ['#0c040c', '#280a1c', '#641828', '#a43424', '#ec7030', '#ffd080'], { reach: 190, swirl: 1.4, band: 0.4, rays: 0.12 }, [180, 40]);
    for (const [x, y, s] of [[-150, 40, 3], [-70, 10, 2.6], [352, 20, 3], [440, 46, 3.2], [110, -6, 2.2]]) puff(C, x, y, s, SOOT);
    ground(C, '-178,226! -110,196 -40,214 40,190 120,212 300,206 390,188 478,214!', ['#18080e', '#3c1418', '#7c2c24', '#bc5430', '#ff9c58'], { hatch: 0.5 });
    for (const [x, w, h] of [[-154, 22, 116], [-112, 18, 84], [-76, 20, 102], [404, 20, 96], [438, 22, 122], [468, 18, 86]]) tower(C, x, 262, w, h, { ...ST, roof: 'flat', win: 3, bands: 5 }); // the town's own chimneys, which come up to its elbows
    K.sea(C, 256, ['#5c1004', '#a82c08', '#f0681c', '#ffcc60'], { rows: 4, amp: 6, x0: -176, x1: 476, y1: 306, seed: 8 }); C.light(210, 262, 200, '#ff7a20', 0.3);
    for (const [f, h] of [[-1, 250], [1, 268]]) for (const k of [0, 1]) { const x = 210 + f * (62 + k * 46), t = 60 - (k ? 0 : h - 246); rock(C, [[[x - 13, 290], [x - 10, t + k * 34], [x + 10, t + k * 34], [x + 13, 290]]], BLACK, { R: 9, lw: 1.5, hatch: 0.8 }); gold(C, [oval(x, t + k * 34, 13, 4)], { R: 3, lw: 1 }); puff(C, x + 4, t + k * 34 - 16, 1.1, SOOT); }
    C.light(210, 200, 190, '#ff8a30', 0.35); beast(C, 'hungryforge', 210, 168, 336, { lit: 1.08 }); C.light(210, 250, 96, '#ffb040', 0.34);
    ground(C, '-178,322! -60,312 40,322 150,314 270,322 390,312 478,322!', BLACK, { R: 24, hatch: 0.8 }); C.light(210, 326, 130, '#ff9a40', 0.45);
    for (const [x, y, s] of [[-150, 334, 1.3], [448, 332, 1.4], [392, 348, 1]]) { rock(C, [[[x - 12 * s, y + 20 * s], [x - 10 * s, y], [x + 10 * s, y], [x + 12 * s, y + 20 * s]]], ST.ramp, { R: 7, lw: 1.3 }); gold(C, [oval(x, y, 10 * s, 3.4 * s)], { R: 3, lw: 0.9 }); }
    { const LINK = ['#2c1c14', '#6a4a30', '#b88a50', '#f0d090', '#ffffff']; for (let i = 0; i < 9; i++) solid(C, [oval(300 + i * 15, 346 + Math.sin(i * 0.9) * 6, 9, 5.5, i * 0.5)], LINK, { R: 3, lw: 1, hole: oval(300 + i * 15, 346 + Math.sin(i * 0.9) * 6, 5.4, 2.6, i * 0.5) }); } // the work, so far
    you(C, 20, 348, 27, '#ffd8a0', 1); K.motes(C, 170, ['#ffb040', '#ff7020', '#ffe890'], { x: [-170, 470], y: [10, 345] }); return END;
  },
};

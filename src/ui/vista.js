// The first page: the whole Ninefold on its board, seen in depth. Four painted layers slide over each other as you look about, and between them is everything that will not keep still:
// the whale and the paper crows, the dragon over its furnace, the lamp going round, and cards turning slowly in the light of the ninth square. They are your own cards, once you have some.
import { G, asset, $ } from './core.js';
import { follow } from './depth.js';
const layer = k => `<img class="vl v-${k}" src="${asset('table', 'title-' + k)}" alt="" draggable="false">`, beast = (id, cls) => `<span class="${cls}"><img src="${asset('cuts', id)}" alt="" draggable="false"></span>`;
const N = 9, turning = ids => Array.from({ length: N }, (_, i) => `<span class="rising" style="--k:${(i / N).toFixed(3)};--z:${(i * 47) % 40 - 20}deg"><b><img src="${asset('cards', ids[i % ids.length])}" alt=""><img src="${asset('frames', 'back')}" alt=""></b></span>`).join('');
const sparks = () => Array.from({ length: 22 }, (_, i) => `<u style="--l:${((i * 37) % 100) / 100};--d:${((i * 53) % 90) / 10}s;--s:${1 + (i % 4) * 0.5}"></u>`).join('');
/** The First Dealer's eyes and mouth are stars, and some of them twinkle. In hundredths of the figure. */
const stars = () => [[37.5, 25.6], [43.6, 26.6], [55.4, 26.8], [62.2, 25.2], [49.5, 39.2], [56.8, 37.6]].map(([x, y], i) => `<s style="left:${x}%;top:${y}%;--d:${(i * 1.7) % 5}s"></s>`).join('');
/** The name of the game in gold. Each half is there twice: the outline behind, and the metal in front. */
export const logo = () => `<h1 class="logo"><span class="the" data-t="The Grand">The Grand</span> <span class="con" data-t="Convergence">Convergence</span></h1>`;
/** The picture itself. `ids` are the cards that turn in the light; without any, the light is empty. */
export const vista = (ids = [], dealt = false) => `<div class="ninefold ${dealt ? 'dealt' : ''}" aria-hidden="true"><div class="pane">${layer('back')}${beast('papercrow', 'crow c1')}${beast('papercrow', 'crow c2')}${beast('papercrow', 'crow c3')}${beast('skywhale', 'whale')}${layer('far')}<i class="shaft"></i>${layer('mid')}<i class="lava"></i>${beast('pyredrake', 'drake')}${dealt ? '<i class="dusk"></i><i class="rays"></i>' : ''}<div class="column">${ids.length ? turning(ids) : ''}${sparks()}</div>${dealt ? `<div class="giver"><img src="${asset('table', 'title-dealer')}" alt="" draggable="false">${stars()}<b></b></div>` : ''}${layer('near')}<i class="lampray"></i><i class="lampeye"></i></div></div>`;
/** Lets it be looked about in: after the mouse, a finger or the phone, and by itself when left alone. */
export const lookAbout = () => { const t = $('.title'); if (t && G.S.settings.motion) follow(t, { calm: true }); };

// Every picture in the game, by name. Play begins once the pictures of the first few minutes are here (tools/first.mjs says which);
// the rest come in parts while it goes on. Until its part arrives a picture is a quiet stand-in, and every place showing it is filled in then.
const urls = {}, due = new Map(), MARK = 'data:image/svg+xml,%3Csvg%20id%3D%22later%22', NAMES = /data:image\/svg\+xml,%3Csvg%20id%3D%22later%22[^#"')]*#([\w./-]+)/g;
// On a web host each of the rest is a file of its own (GC_PICS has the names), and is fetched the first time something shows it.
const file = k => (window.GC_PICS?.[k] ? `pics/${k}.${window.GC_PICS[k]}.webp` : ''), ready = new Set(), asked = new Map();
/** Fetch one and say when it is here. A lost connection is given three more chances. */
const fetched = k => asked.get(k) || asked.set(k, new Promise(ok => { let n = 0; const go = () => { const i = new Image(); i.onload = () => { ready.add(k); ok(file(k)); }; i.onerror = () => { if (++n > 3) { asked.delete(k); ok(''); } else setTimeout(go, 800 * 2 ** n); }; i.src = file(k) + (n ? '?' + n : ''); }; go(); })).get(k);
globalThis.addEventListener?.('error', e => { const i = e.target, n = +(i.dataset?.tries || 0); if (i.tagName === 'IMG' && /^pics\//.test(i.getAttribute('src') || '') && n < 4) { i.dataset.tries = n + 1; setTimeout(() => i.isConnected && (i.src = i.getAttribute('src').split('?')[0] + '?' + (n + 1)), 800 * 2 ** n); } }, true);
/** Fetch what is likely to be wanted next, unless the player has asked their browser to save data. */
export const ahead = names => { if (window.GC_PICS && !navigator.connection?.saveData) for (const k of names) if (file(k)) fetched(k); };
const has = k => !!window.GC_ASSETS?.[k], left = () => window.GC_LEFT > 0;
/** A picture becomes a blob URL once, so that repeated cards share one decoded image. */
function url(k) {
  if (urls[k]) return urls[k]; const bin = atob(window.GC_ASSETS[k]), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
  return (urls[k] = URL.createObjectURL(new Blob([a], { type: 'image/webp' })));
}
const SIZE = { cards: [600, 720], cuts: [300, 360], stand: [300, 360], frames: [720, 864], places: [1440, 810], people: [360, 360], moods: [840, 156] }, CUT = /^(cuts|stand|frames|moods)\/|^table\/(crest|egg|keep|seal|hud|lamp|medal|nest|rumour|bough|rosette|hand|hearth)/;
/** What is shown until then: for a painting, nine squares of the map's grid, lighting one after another; for a wide one, which lies behind words, plain colour; for anything cut out, nothing at all. */
function standIn(k) {
  const [kind, id] = k.split('/'), [w, h] = SIZE[kind] || (/^wide-/.test(id) ? [1440, 810] : /^room-/.test(id) ? [1100, 440] : [900, 1080]), s = Math.min(w, h) * 0.07, cell = (i, x, y) => `<rect x="${w / 2 + (x - 1.5) * s * 1.3}" y="${h / 2 + (y - 1.5) * s * 1.3}" width="${s}" height="${s}" fill="#e0b764" opacity=".14"><animate attributeName="opacity" values=".14;.6;.14" dur="1.8s" begin="${i * 0.2}s" repeatCount="indefinite"/></rect>`;
  const body = CUT.test(k) ? '' : `<rect width="${w}" height="${h}" fill="#2a1a34"/>${/^places\/|\/wide-|\/plate-cup$/.test(k) ? '' : Array.from({ length: 9 }, (_, i) => cell(i, i % 3, Math.floor(i / 3))).join('')}`;
  return MARK + encodeURIComponent(` xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`) + '#' + k;
}
/** You may look like any of eight people: wherever a page asks for 'you', it is given the one you chose. */
let mine = () => 'you'; export const wearing = f => { mine = f; }; export const self = (kind, id) => (id === 'you' && (kind === 'people' || kind === 'moods') ? mine() : id);
/** An address to show now. */
export const picture = (kind, name, id = self(kind, name)) => { const k = kind + '/' + id; return has(k) ? url(k) : file(k) || (left() ? standIn(k) : ''); };
/** Is it here yet? */
export const here = (kind, id) => { const k = kind + '/' + id; if (!has(k) && file(k) && !ready.has(k)) fetched(k); return has(k) || ready.has(k); };
/** Its address once it is here, for anything that draws with it; empty if there is no such picture. */
export function have(kind, id) { const k = kind + '/' + id; if (!has(k) && file(k)) return fetched(k); if (has(k) || !left()) return Promise.resolve(has(k) ? url(k) : ''); if (!due.has(k)) { let ok; const p = new Promise(r => (ok = r)); due.set(k, { p, ok }); } return due.get(k).p; }
/** A part has arrived: put its pictures wherever their stand-ins are. */
export function fill() {
  for (const i of document.querySelectorAll(`img[src^="${MARK}"]`)) { const k = i.getAttribute('src').split('#')[1]; if (has(k)) i.src = url(k); }
  for (const e of document.querySelectorAll(`[style*="${MARK}"]`)) { const was = e.getAttribute('style'), now = was.replace(NAMES, (all, k) => (has(k) ? url(k) : all)); if (now !== was) e.setAttribute('style', now); }
  for (const [k, { ok }] of [...due]) if (has(k) || !left()) { due.delete(k); ok(has(k) ? url(k) : ''); }
}

// Small vector marks. Elements and abilities are recognisable by shape alone, never only by colour.
const p = (d, x = '') => `<path d="${d}" ${x}/>`;
export const ELEMENT = {
  ember: p('M12 2C13 7 19 9 19 15a7 7 0 0 1-14 0c0-3 2-4 2.5-7C10 9 10.5 11 10.5 12.5 13 10 12.5 6 12 2Z'),
  tide: p('M12 2C15 7 19 11 19 15.500a7 7 0 0 1-14 0C5 11 9 7 12 2Z') + p('M9 16a3.5 3.5 0 0 0 3 3', 'fill="none" stroke="#0008" stroke-width="1.8" stroke-linecap="round"'),
  stone: p('M12 3L21 10 18 20H6L3 10Z') + p('M12 3L9.5 11 12 20M9.5 11L3 10M9.5 11L21 10', 'fill="none" stroke="#0007" stroke-width="1.4"'),
  gale: p('M3 9H14a3 3 0 1 0-3-3M3 13H18a3 3 0 1 1-3 3M3 17H10a2.5 2.5 0 1 1-2.5 2.5', 'fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"'),
  lumen: `<circle cx="12" cy="12" r="4.5"/>` + p('M12 1.500V5M12 19V22.500M1.5 12H5M19 12H22.500M4.6 4.600L7 7M17 17L19.4 19.400M19.4 4.600L17 7M7 17L4.6 19.4', 'stroke="currentColor" stroke-width="2.4" stroke-linecap="round"'),
  umbra: p('M15 2.500A10 10 0 1 0 21.5 16 8 8 0 0 1 15 2.500Z'),
};
const S = 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
export const ABILITY = {
  bulwark: p('M12 2L20 5V12C20 17 16 20.5 12 22 8 20.5 4 17 4 12V5Z'),
  riposte: p('M4 4L15 15M4 4V8M4 4H8M20 4L9 15M20 4V8M20 4H16M7 13L4 20M17 13L20 20', S),
  silence: p('M3 9H7L12 5V19L7 15H3ZM16 9L22 15M22 9L16 15', S),
  rally: p('M12 20V6M6 11L12 4.5 18 11M4 20L4 15M20 20V15', S),
  attune: `<circle cx="12" cy="12" r="8.5" ${S}/><circle cx="12" cy="12" r="3.2"/>`,
  gyre: p('M20 12A8 8 0 1 1 17 5.800M20 3V8H15', S),
  surge: p('M13.5 2L5 13H11L9.5 22 19 10H12.500Z'),
  martyr: p('M12 21C5 15.5 3 12 3 8.500A4.7 4.7 0 0 1 12 6.5 4.7 4.7 0 0 1 21 8.500C21 12 19 15.5 12 21Z') + p('M12 7L10 11 13.5 13 11.5 17', 'fill="none" stroke="#000a" stroke-width="1.8"'),
  ripen: p('M12 21V11M12 13C12 8 8 6 4 6 4 11 7 13 12 13ZM12 11C12 6 15 3.5 20 3.5 20 8.5 17 11 12 11Z', S),
  reach: p('M12 21V9M7 13L12 8 17 13M12 5.5V5M12 3V2.500', S) + p('M4 21H20', S),
  tithe: `<circle cx="8" cy="15" r="5.5" ${S}/><circle cx="16.5" cy="7.5" r="3.800" ${S}/>` + p('M19 14V20M16 17H22', S),
  dread: p('M2 12C5 7 8.5 5 12 5S19 7 22 12C19 17 15.5 19 12 19S5 17 2 12Z', S) + `<circle cx="12" cy="12" r="3"/>`,
};
export const glyph = (set, k, cls = '') => `<svg class="gl ${cls}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${set[k] || ''}</svg>`;

/** Faction frames: seven silhouettes on a 300x360 card. `c` strokes take the owner's colour. */
const F = {
  lantern: '<path class="f0" d="M0 0H300V360H0ZM14 346H286V132C286 60 230 14 150 14S14 60 14 132Z"/><path class="f1" d="M14 346H286V132C286 60 230 14 150 14S14 60 14 132Z"/><circle class="f2" cx="26" cy="26" r="9"/><circle class="f2" cx="274" cy="26" r="9"/>',
  choir: '<path class="f0" d="M0 0H300V360H0ZM14 14V346q17-13 34 0t34 0 34 0 34 0 34 0 34 0 34 0 34 0V14q-17 13-34 0t-34 0-34 0-34 0-34 0-34 0-34 0-34 0Z"/><path class="f1" d="M14 14V346q17-13 34 0t34 0 34 0 34 0 34 0 34 0 34 0 34 0V14q-17 13-34 0t-34 0-34 0-34 0-34 0-34 0-34 0-34 0Z"/>',
  root: '<path class="f0" d="M0 0H300V360H0ZM14 14V346H286V14Z"/><path class="f1" d="M14 60Q4 30 14 14 40 4 70 14H230Q262 4 286 14 296 36 286 66V294Q296 330 286 346 258 356 226 346H74Q36 356 14 346 4 322 14 290Z"/><path class="f2" d="M14 14C44 16 58 32 58 58 32 56 16 44 14 14ZM286 14C256 16 242 32 242 58 268 56 284 44 286 14ZM14 346C44 344 58 328 58 302 32 304 16 316 14 346ZM286 346C256 344 242 328 242 302 268 304 284 316 286 346Z"/>',
  kiln: '<path class="f0" d="M0 0H300V360H0ZM48 14L14 48V312L48 346H252L286 312V48L252 14Z"/><path class="f1" d="M48 14L14 48V312L48 346H252L286 312V48L252 14Z"/><path class="f2" d="M20 11a9 9 0 1 0 .1 0ZM280 11a9 9 0 1 0 .1 0ZM20 331a9 9 0 1 0 .1 0ZM280 331a9 9 0 1 0 .1 0Z"/>',
  storm: '<path class="f0" d="M0 0H300V360H0ZM60 14L44 34H14V130L24 150 14 170V326H44L60 346H240L256 326H286V170L276 150 286 130V34H256L240 14Z"/><path class="f1" d="M60 14L44 34H14V130L24 150 14 170V326H44L60 346H240L256 326H286V170L276 150 286 130V34H256L240 14Z"/><path class="f2" d="M4 4H40L22 22 28 26 4 30ZM296 356H260L278 338 272 334 296 330Z"/>',
  lost: '<path class="f0" d="M0 0H300V360H0ZM14 20L40 12 74 18 128 11 190 17 236 12 288 18 284 80 289 140 283 210 288 280 284 346 230 341 180 348 120 342 66 348 13 342 17 280 11 220 16 150 12 84Z"/><path class="f1" stroke-dasharray="70 9 26 9" d="M14 20L40 12 74 18 128 11 190 17 236 12 288 18 284 80 289 140 283 210 288 280 284 346 230 341 180 348 120 342 66 348 13 342 17 280 11 220 16 150 12 84Z"/>',
  none: '<path class="f0" d="M0 0H300V360H0ZM14 14V346H286V14Z"/><path class="f1" d="M14 14V346H286V14Z"/><path class="f1 thin" d="M26 26V334H274V26Z"/><path class="f2" d="M6 6H36V36H6ZM264 6H294V36H264ZM6 324H36V354H6ZM264 324H294V354H264Z"/>',
};
export const frame = f => `<svg class="fr" viewBox="0 0 300 360" preserveAspectRatio="none" aria-hidden="true">${F[f]}</svg>`;

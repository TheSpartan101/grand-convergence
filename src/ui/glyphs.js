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


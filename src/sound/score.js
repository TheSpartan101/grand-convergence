// The music. One tune of nine notes runs through the whole game. Each Hold owns the note with its own number on the map, and plays it softly until it turns.
// The middle square has no number anyone will say aloud, so the fifth note, the highest, is missing: you hear the gap until the story is finished.
// Pure: what is played, and when. `voices.js` is how it sounds; `ui/audio.js` plays it.
const ion = [0, 2, 4, 5, 7, 9, 11], dor = [0, 2, 3, 5, 7, 9, 10], phr = [0, 1, 4, 5, 7, 8, 10], lyd = [0, 2, 4, 6, 7, 9, 11], mix = [0, 2, 4, 5, 7, 9, 10], aeo = [0, 2, 3, 5, 7, 8, 10], har = [0, 2, 3, 5, 7, 8, 11];
export const TUNE = [0, 4, 7, 5, 9, 8, 6, 4, 7], MISSING = 5; // steps of whichever scale is being played
const GAIT = { 8: [2, 2, 4, 2, 6, 4, 2, 2, 8], 6: [2, 2, 2, 2, 4, 2, 2, 2, 6], 10: [4, 2, 4, 4, 6, 4, 4, 2, 10], 9: [3, 3, 3, 3, 6, 3, 3, 3, 9] }; // the tune's rhythm in each time, always four bars
/** A tune is written 'note.length', and '-' is a rest. Both of a place's own tunes are four bars long. `bars` are sixteen chords, as steps of the scale.
 *  arp: [instrument, loudness, octave, [step in the bar, note of the chord]...]; beat: [instrument, loudness, note, steps in the bar, from how much heat]. */
const P = {
  title: { root: 50, mode: aeo, per: 8, step: 0.2, bold: true, bars: '0 5 6 0 3 0 5 6 0 5 6 0 5 3 6 6', lead: ['horn', 0.56], echo: ['choir', 0.2], own: '10.3 9.1 7.4|5.3 6.1 7.2 9.2|8.3 7.1 6.2 8.2|7.8', turn: '9.2 11.2 9.4|7.6 5.2|7.2 9.2 7.4|8.8', pad: ['strings', 0.15], low: ['bass', 0.62, [0, 3, 6]], arp: [['lute', 0.24, 0, [0, 0], [1, 0], [2, 2], [3, 0], [4, 3], [5, 0], [6, 2], [7, 0]], ['harp', 0.15, 2, [2, 2], [3, 3], [6, 1], [7, 2]]], beat: [['drum', 0.44, 38, [0, 3, 6], 0], ['drum', 0.17, 50, [1, 2, 4, 5, 7], 0], ['snare', 0.11, 60, [4], 1]] },
  lanternquay: { root: 50, mode: mix, per: 6, step: 0.2, bars: '0 5 4 0 3 0 6 4 0 5 4 0 3 6 4 4', lead: ['reed', 0.4], echo: ['lute', 0.34], own: '7.2 7.1 8.2 9.1|7.3 4.3|6.2 6.1 8.2 6.1|4.6', turn: '5.2 7.1 9.3|8.2 6.1 8.3|6.2 8.1 11.2 9.1|8.6', pad: ['strings', 0.07], low: ['bass', 0.55, [0, 3]], arp: [['lute', 0.27, 1, [1, 1], [2, 2], [4, 1], [5, 2]]], beat: [['drum', 0.24, 45, [0], 0], ['shaker', 0.1, 60, [2, 3, 5], 0]], air: 'sea' },
  rootholm: { root: 48, mode: ion, per: 8, step: 0.27, bars: '0 5 4 0 3 1 4 0 0 5 4 0 3 3 1 4', lead: ['flute', 0.3], echo: ['harp', 0.42], own: '5.2 7.2 9.4|8.3 7.1 5.4|4.2 6.2 8.4|7.8', turn: '7.1 8.1 7.2 5.4|7.2 9.2 10.4|8.2 10.2 8.2 5.2|6.8', pad: ['strings', 0.11], low: ['bass', 0.46, [0, 5]], arp: [['harp', 0.28, 1, [0, 0], [2, 2], [3, 3], [4, 4], [6, 3], [7, 2]]], air: 'wood' },
  ossuary: { root: 49, mode: phr, per: 10, step: 0.27, bars: '0 5 6 0 1 0 6 0 0 5 6 0 5 1 6 0', lead: ['reed', 0.36], echo: ['flute', 0.17], own: '7.1 8.1 9.4 8.4|7.6 4.4|6.1 7.1 8.4 6.4|7.10', turn: '9.4 10.2 9.4|8.1 9.1 8.4 5.4|6.4 8.2 6.4|4.10', pad: ['choir', 0.15], low: ['bass', 0.52, [0, 6]], arp: [['harp', 0.14, 0, [0, 0], [4, 2], [6, 1]]], beat: [['drum', 0.34, 41, [0, 6], 0], ['drum', 0.13, 53, [3, 4, 8, 9], 0]], air: 'sand' },
  hollowmere: { root: 51, mode: har, per: 6, step: 0.3, bars: '0 5 4 0 3 0 1 4 0 5 4 0 5 3 4 4', lead: ['glass', 0.54], echo: ['choir', 0.22], own: '7.4 9.2|8.2 7.2 4.2|5.4 8.2|7.2 6.4', turn: '9.4 11.2|10.2 8.2 5.2|6.4 8.2|4.6', pad: ['choir', 0.17], low: ['bass', 0.42, [0]], arp: [['glass', 0.15, 1, [2, 1], [4, 2]]], beat: [['bell', 0.1, 51, [0], 0, 8]], air: 'cave' },
  gloamgate: { root: 47, mode: har, per: 8, step: 0.25, bars: '0 5 4 0 3 0 1 4 0 5 4 0 5 1 4 4', lead: ['vibe', 0.48], echo: ['reed', 0.1], own: '-.1 9.2 8.1 7.2 4.2|4.3 7.5|-.1 8.2 6.1 4.2 6.2|8.8', turn: '-.1 11.2 9.1 7.4|8.3 5.5|-.1 6.2 8.1 10.2 8.2|6.8', pad: ['strings', 0.08], walk: ['bass', 0.52], arp: [['vibe', 0.14, 1, [3, 1], [3, 2], [3, 3], [7, 2]]], beat: [['shaker', 0.12, 60, [2, 6], 0], ['shaker', 0.05, 60, [0, 3, 4, 7], 0], ['drum', 0.13, 45, [0], 0]], swing: 0.3, air: 'evening' },
  cairn: { root: 52, mode: lyd, per: 8, step: 0.34, bars: '0 5 4 0 1 1 0 0 0 5 4 0 5 1 4 0', lead: ['horn', 0.3], echo: ['bell', 0.14], own: '8.4 5.4|8.8|7.4 9.4|4.8', turn: '9.4 7.4|8.2 10.2 8.4|6.4 8.4|7.8', pad: ['strings', 0.14], low: ['bass', 0.34, [0]], arp: [['box', 0.11, 2, [4, 2], [6, 3]]], beat: [['bell', 0.11, 40, [0], 0, 4]], air: 'peak' },
  cindermarch: { root: 45, mode: dor, per: 8, step: 0.19, bars: '0 5 4 0 0 6 3 0 0 5 4 0 3 3 4 4', lead: ['horn', 0.54], echo: ['choir', 0.2], own: '4.2 4.1 5.1 7.4|6.3 8.5|7.2 5.1 3.1 5.4|4.8', turn: '7.3 5.1 7.4|10.3 9.1 7.4|8.3 6.1 8.4|4.8', pad: ['strings', 0.08], low: ['bass', 0.6, [0, 3, 6]], arp: [['hammer', 0.17, 1, [0, 0], [2, 2], [3, 0], [5, 2], [6, 3]]], beat: [['drum', 0.5, 38, [0, 6], 0], ['drum', 0.2, 50, [3], 0], ['anvil', 0.12, 81, [4], 0], ['anvil', 0.05, 86, [2, 7], 0]], air: 'forge' },
  skarnspire: { root: 53, mode: dor, per: 6, step: 0.17, bars: '0 5 4 0 6 3 6 0 0 5 4 0 3 6 4 4', lead: ['flute', 0.32], echo: ['hammer', 0.24], own: '8.1 10.1 8.1 6.3|7.2 5.1 3.3|8.1 6.1 8.1 10.3|7.6', turn: '10.3 9.2 7.1|8.1 6.1 8.1 10.3|11.3 8.3|6.6', pad: ['strings', 0.1], low: ['bass', 0.5, [0, 3]], arp: [['hammer', 0.2, 1, [0, 0], [1, 2], [2, 3], [3, 4], [4, 3], [5, 2]]], beat: [['drum', 0.34, 41, [0], 0], ['drum', 0.13, 53, [3, 5], 0]], air: 'gale' },
  unwritten: { root: 50, mode: lyd, per: 9, step: 0.34, bars: '0 5 4 0 1 1 0 0 0 5 4 0 1 5 4 4', lead: ['box', 0.5], echo: ['glass', 0.2], own: '-.9|-.3 8.6|-.9|-.3 4.6', turn: '-.9|-.3 9.6|-.9|-.3 8.6', pad: ['choir', 0.1], low: ['bass', 0.24, [0]], arp: [['glass', 0.07, 2, [6, 2]]], air: 'paper' },
  cup: { root: 50, mode: mix, per: 8, step: 0.21, bars: '0 5 4 0 3 0 6 4 0 5 4 0 3 6 4 4', lead: ['horn', 0.42], echo: ['reed', 0.16], own: '7.2 7.1 7.1 9.4|7.2 4.2 7.4|6.2 6.1 8.1 10.4|8.8', turn: '10.3 9.1 7.4|8.3 6.1 8.4|8.2 6.2 8.2 11.2|8.8', pad: ['strings', 0.09], low: ['bass', 0.52, [0, 4]], arp: [['lute', 0.24, 1, [2, 1], [3, 2], [6, 2], [7, 1]]], beat: [['drum', 0.34, 43, [0, 4], 0], ['drum', 0.12, 55, [2, 3, 6, 7], 0]] },
  // At the table the music starts almost empty and fills as the board does: each part waits for its heat.
  match: { root: 48, mode: dor, per: 8, step: 0.19, bold: true, bars: '0 5 4 0 3 0 6 4 0 5 4 0 3 6 4 4', lead: ['horn', 0.5, 0], echo: ['reed', 0.2, 1], own: '9.3 8.1 7.2 9.2|10.3 8.1 7.4|8.3 7.1 6.2 8.2|7.8', turn: '5.2 7.2 10.4|8.2 6.2 8.4|6.3 8.1 11.4|8.8', pad: ['strings', 0.1], low: ['bass', 0.62, [0, 3, 6]], arp: [['lute', 0.25, 1, [0, 0], [2, 1], [3, 2], [5, 1], [6, 3]], ['harp', 0.13, 2, [1, 2], [4, 3], [7, 2], 2]], beat: [['drum', 0.36, 38, [0, 3], 0], ['drum', 0.4, 41, [3, 6], 1], ['snare', 0.1, 60, [4], 1], ['shaker', 0.1, 60, [2, 4, 6], 1], ['drum', 0.17, 53, [1, 5, 7], 2]] },
  duel: { root: 45, mode: har, per: 8, step: 0.17, bold: true, bars: '0 5 4 0 0 1 3 4 0 5 4 0 5 3 4 4', lead: ['horn', 0.5, 0], echo: ['choir', 0.24, 1], own: '7.2 6.1 7.1 4.4|8.3 10.1 8.4|7.2 5.1 3.1 5.4|6.8', turn: '9.3 7.1 5.4|10.3 7.1 5.4|8.2 6.2 8.2 11.2|8.8', pad: ['strings', 0.15], low: ['bass', 0.62, [0, 3, 6]], arp: [['hammer', 0.22, 1, [0, 0], [1, 2], [2, 3], [3, 1], [4, 2], [5, 3], [6, 4], [7, 2]]], beat: [['drum', 0.5, 36, [0, 3, 6], 0], ['drum', 0.2, 50, [2, 5, 7], 1], ['anvil', 0.06, 78, [4], 2], ['shaker', 0.1, 60, [1, 3, 5, 7], 2]] },
};
/** The part you go away humming: four bars that ask and four that answer, over chords of their own. The title, the Cup and every duel open with the same climb, a fifth up and a turn;
 *  each Hold has its own. The opening bars of the answer are the ask again, because a tune is remembered by being heard twice. */
const HOOKS = {
  title: { chords: ['0 5 6 4', '0 5 6 0'], ask: '0.2 4.3 3.1 2.1 3.1|7.3 6.1 5.2 7.2|8.3 7.1 6.2 8.2|8.2 7.1 6.1 4.4', answer: '0.2 4.3 3.1 2.1 3.1|7.3 6.1 5.2 7.2|8.2 9.1 8.1 10.4|7.8' },
  lanternquay: { chords: ['0 0 6 3', '0 0 6 0'], ask: '4.1 4.1 4.1 4.2 2.1|4.1 4.1 4.1 7.3|8.2 7.1 6.2 4.1|5.2 4.1 3.3', answer: '4.1 4.1 4.1 4.2 2.1|4.1 4.1 4.1 7.3|8.2 9.1 8.2 6.1|7.6' },
  rootholm: { chords: ['0 3 0 4', '0 3 4 0'], ask: '4.2 2.1 4.1 7.2 4.2|5.3 4.1 5.2 3.2|4.2 2.1 4.1 7.2 4.2|8.3 7.1 8.4', answer: '4.2 2.1 4.1 7.2 4.2|5.2 7.1 5.1 3.4|4.1 6.1 8.2 9.1 8.1 6.2|7.8' },
  ossuary: { chords: ['0 1 0 6', '0 1 6 0'], ask: '4.2 5.1 4.1 2.2 4.4|5.2 4.1 3.1 1.2 3.4|4.2 5.1 4.1 2.2 0.4|6.3 5.1 4.2 6.4', answer: '4.2 5.1 4.1 2.2 4.4|5.2 4.1 3.1 1.2 3.4|6.2 8.1 6.1 5.2 3.4|4.2 2.1 1.1 0.6' },
  hollowmere: { chords: ['0 3 4 0', '0 3 4 0'], ask: '7.3 6.1 7.2|10.4 9.2|8.3 7.1 6.2|4.6', answer: '7.3 6.1 7.2|10.4 9.2|8.2 9.2 6.2|7.6' },
  gloamgate: { chords: ['0 3 4 0', '0 3 4 0'], ask: '-.1 4.1 7.1 4.1 8.2 7.2|-.1 3.1 5.1 7.1 5.4|-.1 4.1 6.1 8.1 7.1 6.1 4.2|2.3 4.1 0.4', answer: '-.1 4.1 7.1 4.1 8.2 7.2|-.1 3.1 5.1 7.1 5.4|-.1 8.1 9.1 8.1 6.2 4.2|7.8' },
  cairn: { chords: ['0 1 0 4', '0 1 4 0'], ask: '0.4 4.4|5.3 4.1 3.4|4.4 7.4|8.6 6.2', answer: '0.4 4.4|5.3 4.1 3.4|8.4 6.4|7.8' },
  cindermarch: { chords: ['0 6 0 4', '0 6 4 0'], ask: '4.2 4.1 5.1 4.2 2.2|3.2 3.1 4.1 3.2 1.2|2.2 2.1 3.1 2.2 0.2|1.2 3.2 4.4', answer: '4.2 4.1 5.1 4.2 2.2|3.2 3.1 4.1 3.2 1.2|4.1 5.1 6.2 8.2 6.2|7.8' },
  skarnspire: { chords: ['0 3 6 0', '0 3 6 0'], ask: '7.1 8.1 9.1 11.3|10.2 9.1 7.3|8.1 9.1 8.1 6.3|7.2 6.1 4.3', answer: '7.1 8.1 9.1 11.3|10.2 9.1 7.3|8.1 9.1 8.1 6.1 5.1 6.1|7.6' },
  unwritten: { chords: ['0 4 1 0', '0 4 1 0'], ask: '-.3 4.3 7.3|8.6 6.3|-.3 3.3 5.3|4.9', answer: '-.3 4.3 7.3|8.6 6.3|5.3 3.3 1.3|0.9' },
  cup: { chords: ['0 6 3 0', '0 6 6 0'], ask: '0.1 0.1 0.2 4.3 5.1|6.3 5.1 6.4|7.2 5.1 7.1 10.4|9.3 8.1 7.4', answer: '0.1 0.1 0.2 4.3 5.1|6.3 5.1 6.4|6.2 8.1 9.1 10.2 8.2|7.8' },
  match: { chords: ['0 6 3 0', '0 6 3 0'], ask: '7.3 6.1 7.2 4.2|6.3 5.1 6.2 3.2|5.2 7.2 8.3 7.1|4.3 4.1 5.2 6.2', answer: '7.3 6.1 7.2 4.2|6.3 5.1 6.2 8.2|7.2 8.2 10.3 8.1|7.8' },
  duel: { chords: ['0 5 4 0', '0 5 4 0'], ask: '0.2 4.3 3.1 2.1 3.1|5.3 4.1 5.2 7.2|8.3 7.1 6.2 4.2|7.3 6.1 7.4', answer: '7.2 11.3 10.1 9.1 10.1|12.3 11.1 9.4|8.2 9.1 8.1 6.4|7.8' },
};
/** How much to turn each one down so that none is louder than its neighbours: measured with tools/listen.mjs. */
export const PLACES = P, LOUD = { title: 0.46, lanternquay: 0.56, rootholm: 0.61, ossuary: 0.66, hollowmere: 0.76, gloamgate: 0.58, cairn: 0.84, cindermarch: 0.45, skarnspire: 0.51, unwritten: 1.41, cup: 0.58, match: 0.45, duel: 0.42 };
/** The same for the other ways of playing it, on top of that. */
const LIFT = {
  quiet: { title: 1.2, lanternquay: 0.95, rootholm: 1.18, ossuary: 0.84, hollowmere: 1.07, gloamgate: 1.44, cairn: 1.18, cindermarch: 1.27, skarnspire: 1.32, unwritten: 0.9, cup: 1.23, match: 1.44, duel: 1.33 },
  lively: { title: 0.95, lanternquay: 0.95, rootholm: 0.91, ossuary: 0.93, hollowmere: 0.75, gloamgate: 0.9, cairn: 0.74, cindermarch: 1.01, skarnspire: 0.95, unwritten: 0.55, cup: 0.85, match: 0.97, duel: 1.0 },
  box: { title: 1.95, lanternquay: 1.54, rootholm: 1.68, ossuary: 1.6, hollowmere: 1.55, gloamgate: 1.77, cairn: 1.69, cindermarch: 2.07, skarnspire: 1.54, unwritten: 1.16, cup: 1.63, match: 2.14, duel: 2.18 },
};
export const loudness = (name, manner) => (LOUD[name] || 1) * (LIFT[manner]?.[name] ?? 1);
/** These stay small to the end: nobody brings a cymbal to a cave, a mountain or an empty square. */
const HUSHED = new Set(['hollowmere', 'cairn', 'unwritten']);
const NIGHT = { reed: ['harp', 0.5], flute: ['vibe', 0.4], lute: ['flute', 0.24], glass: ['box', 0.4], vibe: ['glass', 0.36], horn: ['strings', 0.2], box: ['box', 0.36] }; // after dark each place plays its tune on something softer
/** The ways any piece can be played, for the player to choose from. The notes of the tune never change; who plays them, how fast, and what is under them does. */
export const MANNERS = {
  written: { name: 'As written', text: 'Every place in its own voice' }, quiet: { name: 'Quiet', text: 'Slower, soft strings, and no drums' },
  lively: { name: 'Lively', text: 'Quicker, with a band behind it' }, box: { name: 'Music box', text: 'The whole world, wound up with a key' },
};
const SOFT = { horn: 'vibe', hammer: 'harp', lute: 'harp', reed: 'flute', anvil: 'glass' }, dressed = new Map();
/** A piece as it is played in one of those ways. */
function dress(name, manner) {
  const day = P[name]; if (!manner || manner === 'written' || !MANNERS[manner]) return day; const k = name + manner; if (dressed.has(k)) return dressed.get(k); const on = (part, v, g) => part && [v ?? part[0], part[1] * g, ...part.slice(2)], half = Math.floor(day.per / 2); let p;
  if (manner === 'quiet') p = { ...day, step: day.step * 1.2, lead: on(day.lead, SOFT[day.lead[0]], SOFT[day.lead[0]] ? 1.15 : 0.9), echo: on(day.echo, SOFT[day.echo[0]] || null, 0.75), pad: [day.pad[0], day.pad[1] * 1.15], low: ['bass', 0.34, [0]], walk: undefined, arp: (day.arp || []).slice(0, 1).map(([v, g, o, ...h]) => [SOFT[v] || v, g * 0.7, o, ...h]), beat: undefined, swing: 0 };
  else if (manner === 'lively') p = { ...day, step: Math.max(0.15, day.step * (day.step > 0.3 ? 0.66 : 0.85)), low: day.walk ? undefined : ['bass', Math.max(0.55, day.low[1]), [0, half]], arp: [...(day.arp || []), ['lute', 0.17, 1, ...Array.from({ length: half }, (_, i) => [i * 2 + 1, 1 + (i % 3)])]], beat: [...(day.beat || []).filter(b => b[0] !== 'bell'), ['drum', 0.34, 43, [0, half], 0], ['shaker', 0.1, 60, Array.from({ length: half }, (_, i) => i * 2 + 1), 0], ['tick', 0.06, 86, [half], 0]] };
  else p = { ...day, step: day.step * 1.05, lead: on(day.lead, 'box', 1), echo: on(day.echo, 'glass', 1), pad: undefined, low: ['harp', 0.3, [0]], walk: undefined, arp: (day.arp || []).map(([v, g, o, ...h]) => ['box', 0.1, Math.max(1, o), ...h]), beat: undefined, swing: 0 };
  if (manner === 'box') { p.lead[1] = 0.4; if (p.echo) p.echo[1] = 0.16; } dressed.set(k, p); return p;
}
const parse = t => t.split('|').map(b => b.split(' ').map(n => { const [d, l] = n.split('.'); return [d === '-' ? null : +d, +l]; }));
for (const p of Object.values(P)) { p.bars = p.bars.split(' ').map(Number); p.own = parse(p.own); p.turn = parse(p.turn); }
for (const [k, h] of Object.entries(HOOKS)) P[k].hook = { chords: h.chords.map(c => c.split(' ').map(Number)), ask: parse(h.ask), answer: parse(h.answer) };
/** How a piece goes, four bars at a time: the hook twice, a place's own verse, the hook; the nine-note tune, a climb, and the hook twice more with everybody in. */
export const FORM = ['ask', 'answer', 'own', 'answer', 'tune', 'turn', 'ask', 'answer'], BARS = FORM.length * 4, TUNE_AT = FORM.indexOf('tune') * 4;
/** The pitch of a step of a place's scale: 0 is its root, 7 the octave. */
export const pitch = (p, d, oct = 0) => p.root + 12 * (Math.floor(d / 7) + oct) + p.mode[((d % 7) + 7) % 7];
/** The four bars of the tune, as [which note of the nine, step of the scale, where, how long]. */
export function tune(p) { let at = 0; return TUNE.map((d, i) => { const l = GAIT[p.per][i], n = [i + 1, d, at, l]; at += l; return n; }); }
const stir = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
const chordAt = (p, b) => { const f = FORM[Math.floor(b / 4)], k = b % 4; return f === 'ask' ? p.hook.chords[0][k] : f === 'answer' ? p.hook.chords[1][k] : p.bars[{ tune: 0, own: 4, turn: 12 }[f] + k]; };
/** Everything played in one bar: [{ at, len, voice, midi, g, pan }], times in seconds. `known` is which of the nine notes are awake, `heat` how full the board is (0 to 2), `manner` one of the ways above. */
export function bar(name, n, { known = [], heat = 2, night = false, manner = 'written' } = {}) {
  const day = dress(name, manner), p = night && day.air && manner === 'written' ? { ...day, lead: NIGHT[day.lead[0]], beat: day.beat?.map(b => [b[0], b[1] * 0.45, ...b.slice(2)]) } : day, s = p.step, out = [], b = n % BARS, round = Math.floor(n / BARS), sec = Math.floor(b / 4), form = FORM[sec], big = sec > 5, c = chordAt(p, b), chord = [0, 2, 4, 7, 9, 11].map(k => c + k), lower = d => (d > 9 ? d - 7 : d), all = [1, 2, 3, 4, 5, 6, 7, 8, 9].every(k => known.includes(k)), kept = name === 'match' || name === 'duel', grand = !HUSHED.has(name) && !(night && day.air) && (manner === 'written' || manner === 'lively');
  const at = k => s * (k + (p.swing && k % 2 ? p.swing : 0)), put = (voice, g, m, k, len, pan = 0, loose = 1) => { const midi = voice === 'bass' ? 36 + ((m % 12) + 12) % 12 + (m > 47 ? 12 : 0) : m < 40 && !['drum', 'bell'].includes(voice) ? m + 12 : m; /* any lower and a phone cannot play it */ out.push({ at: at(k) + loose * 0.012 * stir(n * 9 + k, midi), len: len * s, voice, midi, g: g * (0.88 + 0.24 * stir(n + k * 3, midi + 1)), pan }); };
  if (p.pad) chord.slice(0, 3).forEach((d, i) => put(p.pad[0], p.pad[1], pitch(p, lower(d)), 0, p.per * 1.06, [-0.4, 0, 0.4][i], 0));
  if (p.low) p.low[2].forEach((k, i) => put(p.low[0], p.low[1] * (i ? 0.72 : 1), pitch(p, i % 2 ? c + 4 : c, c > 3 ? -2 : -1), k, 3));
  if (p.walk) { const next = chordAt(p, (b + 1) % BARS), up = next > c ? 1 : -1; [c, c + 2, c + 4, next === c ? c + 2 : next - up].forEach((d, i) => put(p.walk[0], p.walk[1] * (i ? 0.8 : 1), pitch(p, d, c > 3 ? -2 : -1), i * 2, 2)); }
  for (const [v, g, o, ...hits] of p.arp || []) { const from = typeof hits.at(-1) === 'number' ? hits.at(-1) : 0; if (heat < from) continue; hits.forEach((h, i) => Array.isArray(h) && (round % 2 && form === 'own' && i % 3 === 1 ? 0 : put(v, g, pitch(p, chord[h[1]], o - 1 + (c > 4 ? -1 : 0) + (o > 1 ? 1 : 0)), h[0], 3, i % 2 ? 0.35 : -0.35))); }
  for (const [v, g, m, hits, from, every] of p.beat || []) if (heat >= from && !(every && n % every) && !(form === 'tune' && b % 4 < 2 && !kept)) hits.forEach((k, i) => put(v, g * (i ? 0.85 : 1), m, k, 2, v === 'drum' ? 0 : 0.25));
  const sing = (who, d, k, l, soft = 1, oct = 1) => { if (d !== null && heat >= (who[2] || 0)) put(who[0], who[1] * soft, pitch(p, d, oct), k, l * 0.96, who[0] === p.lead[0] ? 0.08 : -0.12); };
  const under = d => [d - 2, d - 3, d - 4].find(q => [0, 2, 4].includes((((q - c) % 7) + 7) % 7)) ?? d - 7; // a second part, always on a note of the chord
  if (form === 'tune') for (const [k, d, t, l] of tune(p)) { // the tune: awake notes in full, sleeping ones far off, and the fifth not at all
    if (Math.floor(t / p.per) !== b % 4) continue; const w = t % p.per; if (known.includes(k)) { sing(p.lead, d, w, l, 1.1); sing(p.echo, d, w, l, 1, k === MISSING ? 1 : 0); if (k === MISSING) put('bell', 0.3, pitch(p, d, 1), w, l); } else if (k !== MISSING) put('box', 0.2, pitch(p, d, 1), w, l, -0.5);
  } else {
    const line = form === 'own' || form === 'turn' ? p[form] : p.hook[form], bars = line[b % 4]; let k = 0; for (const [d, l] of bars) {
      sing(form === 'turn' && round % 2 ? p.echo : p.lead, d, k, l, big ? 1.08 : 1); if (d !== null && ((big && l > 1) || (form === 'turn' && all))) sing(p.echo, under(d), k, l, big ? 0.85 : 0.7);
      if ((big || (p.bold && p.hook[form])) && grand && d !== null) sing(['brass', big ? 0.18 : 0.13, 1], d, k, l); k += l; }
    const [d, l] = bars.at(-1); if (b % 4 === 3 && l >= p.per / 2 && d !== null && !big && p.echo) [4, 2, 4].forEach((q, i) => i < l / 2 - 1 && sing(p.echo, lower(c + q + 7), p.per - l + 1 + i + Math.floor(l / 4), 1, 0.8)); // somebody always answers a long note
  }
  // The last time round everybody is in: a snare, a cymbal at the top, and a roll to bring them there.
  if (grand && heat >= 1) { const half = Math.floor(p.per / 2); if (big) { put('snare', 0.17, 60, half, 1, 0.1); if (p.per > 6) put('snare', 0.08, 60, p.per - 1, 1, 0.1); put('drum', 0.34, 38, 0, 2); } if (b === 24 || (p.bold && (b === 0 || b === 8)) || (b === 28 && round % 2)) put('crash', 0.2, 60, 0, 6, -0.2); if (b === 23) for (let k = half; k < p.per; k++) { put('snare', 0.07 + 0.1 * (k - half) / half, 60, k, 1, 0.1); put('drum', 0.2 + 0.2 * (k - half) / half, 41, k, 1); } }
  return out;
}
export const length = (name, manner) => P[name].per * dress(name, manner).step;
/** Which of the nine notes a player has woken. */
export const awake = (s, holds) => [...s.turned.map(h => holds[h]?.number).filter(Boolean), ...(s.ending ? [MISSING] : [])];

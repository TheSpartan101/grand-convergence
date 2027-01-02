// The pictures that have to be here before play can begin: the title, the prologue, the way out into Lanternquay, the first matches there, the page each ends on, the journal and the moth who teaches.
// Worked out from the game's own data, so a new dock hand or a new line of the prologue brings its picture with it. The browser suite `firstMinutes` checks that nothing else is asked for.
import { START_CARDS, PEOPLE, HOLDS, SCENES, ACHIEVEMENTS } from '../src/data/world.js';
import { REGIONS } from '../src/world/index.js';
import { CONCORDS } from '../src/data/cards.js';
import { PLAYERS } from '../src/data/folk.js';
import { TRIALS } from '../src/data/trials.js';
const HOME = 'lanternquay', H = HOLDS[HOME], spec = REGIONS[HOME].spec, face = id => PEOPLE[id]?.face || id.replace(/\d$/, '');
const people = [...new Set(['you', ...H.people, ...spec.objs.filter(o => o.k === 'npc').map(o => o.id)])], players = people.filter(p => PEOPLE[p]?.hands);
// The last five medals are the ones the page after an early match can say you are nearer to.
const wild = spec.objs.filter(o => o.k === 'wild').map(o => o.card), cards = new Set([...START_CARDS, ...wild, 'weaver', 'pyredrake', 'leviathan', 'heron', 'hollowstag', ...players.filter(p => (PEOPLE[p].level ?? PLAYERS[p]?.level ?? 1) <= 2).flatMap(p => PEOPLE[p].hands.flat())]);
const cuts = new Set(['bookmoth', 'skywhale', 'papercrow', 'pyredrake', TRIALS[HOME].card, ...wild, ...['first', 'ten', 'heart', 'chain3', 'sweep', 'humble', 'gilt', 'concordAll', 'half', 'master', 'taught'].map(a => ACHIEVEMENTS[a]?.of).filter(Boolean)]), plates = new Set(SCENES.opening.map(l => l[2]).filter(Boolean));
/** Is this picture, named kind/id, one of them? */
export const first = name => {
  const [kind, id] = name.split('/');
  if (kind === 'frames') return true; if (kind === 'people') return people.some(p => face(p) === id); if (kind === 'moods') return id === 'you' || id === 'pim'; /* the rest keep a straight face until theirs arrives */ if (kind === 'places') return id === HOME || id === 'in-journal' || (id.startsWith('pair-') && CONCORDS[id.slice(5)].pair.every(c => cards.has(c))); if (kind === 'cards') return cards.has(id); if (kind === 'cuts') return cuts.has(id);
  return kind === 'table' && (/^(hud|seal|crest)-/.test(id) || ['title-back', 'title-far', 'title-mid', 'title-near', 'title-dealer', 'board-tray', 'board-title', 'board-' + HOME, 'medal'].includes(id) || (id.startsWith('plate-') && plates.has(id.slice(6))));
};

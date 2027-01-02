// The people of the walkable world: route players, the two other rivals, and those who do not play.
// Same shape as PEOPLE in world.js, which merges PLAYERS in. `look` drives the walking figure; portraits are drawn from art/people.
import { ROAD_PLAYERS, ROAD_FOLK, ROAD_QUESTS, ROAD_LOOKS, ROAD_MYSTERIES } from './roads.js';
export const PLAYERS = {
  // --- Lanternquay and the Salt Road
  dorrit: { hold: 'lanternquay', name: 'Dorrit Pell', title: 'Walks the Salt Road', style: 'defensive', level: 1, hands: [['ledgercat', 'belljelly', 'ferryman', 'mosshog', 'heron']] },
  salt: { hold: 'lanternquay', name: 'Ives Calloway', title: 'Beachcomber', style: 'aggressive', level: 2, hands: [['crab', 'pearlfry', 'eel', 'tollgull', 'lampling']] },
  smuggler: { hold: 'lanternquay', name: 'Captain Isolde Marr', title: 'Officially drowned', style: 'opportunist', level: 3, secret: true, hands: [['leviathan', 'papercrow', 'straylight', 'crab', 'shade']] },
  // --- Rivals: Magpie Oduya
  magpie1: { hold: 'lanternquay', name: 'Magpie Oduya', title: 'Rival, once a champion', style: 'opportunist', level: 2, face: 'magpie', hands: [['heron', 'ledgercat', 'wickmoth', 'capsentinel', 'kitefox']] },
  magpie2: { hold: 'hollowmere', name: 'Magpie Oduya', title: 'Rival, once a champion', style: 'opportunist', level: 3, face: 'magpie', needs: { holds: 2 }, hands: [['heron', 'walkinglight', 'calmowl', 'capsentinel', 'kitefox'], ['walkinglight', 'cartographer', 'wickmoth', 'heron', 'idol']] },
  magpie3: { hold: 'cindermarch', name: 'Magpie Oduya', title: 'Rival, once a champion', style: 'opportunist', level: 4, face: 'magpie', needs: { holds: 5 }, hands: [['duelist', 'walkinglight', 'heron', 'capsentinel', 'kitefox'], ['walkinglight', 'nautilus', 'heron', 'tollgull', 'wickmoth']] },
  magpie4: { hold: 'unwritten', name: 'Magpie Oduya', title: 'Finalist, fifty-second time', style: 'opportunist', level: 5, face: 'magpie', needs: { holds: 8 }, hands: [['duelist', 'walkinglight', 'cartographer', 'capsentinel', 'kitefox']] },
  // --- Rivals: Ansel Grey
  ansel1: { hold: 'rootholm', name: 'Ansel Grey', title: 'Polite stranger in grey', style: 'defensive', level: 2, face: 'ansel', needs: { holds: 1 }, hands: [['redacted', 'sandclerk', 'shade', 'key', 'papercrow']] },
  ansel2: { hold: 'gloamgate', name: 'Ansel Grey', title: 'Polite stranger in grey', style: 'defensive', level: 3, face: 'ansel', needs: { holds: 3 }, hands: [['redacted', 'named', 'shade', 'key', 'papercrow'], ['redacted', 'forgotten', 'mask', 'key', 'idol']] },
  ansel3: { hold: 'cairn', name: 'Ansel Grey', title: 'Of the Quiet Hand, for now', style: 'defensive', level: 4, face: 'ansel', needs: { holds: 5 }, hands: [['redacted', 'named', 'clock', 'key', 'papercrow'], ['clock', 'forgotten', 'mask', 'key', 'cloudram']] },
  ansel4: { hold: 'unwritten', name: 'Ansel Grey', title: 'Formerly quiet', style: 'defensive', level: 5, face: 'ansel', needs: { holds: 8 }, hands: [['clock', 'forgotten', 'papercrow', 'key', 'redacted']] },
};

/** People who do not play. `say` is chosen by the first entry whose `when` holds (see logic.js). */
export const FOLK = {
  lamplighter: { name: 'Teodor, lamplighter', look: ['#8a5a3c', '#2a1a14', '#3a5a6a', 'cap'], say: [{ when: { flag: 'seq:lq' }, text: 'Who lit the harbour lamps? In the right order? The lighthouse is going round again! It hasn’t done that since I was a boy. I’d forgotten it ever did.' }, { text: 'Four lamps on the front: green, red, white and blue. They’ll only stay lit if you do them in the right order, and nobody’s ever told me what it is. I only work here. Ask one of the old folk. There used to be a rhyme.' }] },
  nan: { name: 'Nan Oster', look: ['#b97a52', '#e6e1d8', '#8c3a5a', 'bun'], clue: 'lq_rhyme', say: [{ text: 'Pim’s my grandson. If he’s cheeky, beat him at cards, it does him good. The lamps? Ooh, now. “White to greet you, green to guide you, blue to moor by, red to bide by.” My mother used to sing it. There was another line after that. I can’t get it. It’s gone, dear.' }] },
  fisher: { name: 'Old Barnaby', look: ['#c98f66', '#cfc9bf', '#c9a23a', 'cap'], quest: 'lq_catch', say: [{ text: 'Nothing’s biting. They’re all just sitting down there. I think they’re listening to something.' }] },
  lq_trader: { name: 'Yusra the pedlar', look: ['#a06a48', '#1c1210', '#7a3a6a', 'scarf'], trade: { hold: 'lanternquay', give: 'crab', get: 'beetle' }, say: [{ text: 'I’ve never paid for a thing in my life. I swap. I started with a button. See that donkey? I got him for a wardrobe. What have you got?' }] },
};
/** Errands. `need` is read by logic.js; `goal` is what the journal shows. */
export const QUESTS = {
  lq_catch: { hold: 'lanternquay', name: 'What the fish hear', ask: 'I dropped a card off the end of the pier. A Belljelly. It rings when the wind’s in the wrong place. If I had one up here I could work out which is the bell and which is the fish. Hesper sells them. Dorrit’s got one too, her that walks the Salt Road.', goal: 'Own the card Belljelly and show it to Old Barnaby.', need: { card: 'belljelly' }, done: 'Shh. Hear that? There’s something down there ringing back. One, two, three… it goes up to nine. Don’t tell Corvane. Here, this is for you.', give: { shards: 60, card: 'eel' } },
  lq_road: { hold: 'lanternquay', name: 'Known in the harbour', auto: true, goal: 'Win against three different players around Lanternquay. Corvane will not sit down with a stranger.', need: { beatIn: ['lanternquay', 3] }, give: { shards: 30 } },
};
/** Look of each walking figure: [skin, hair, coat, hat]. */
export const LOOKS = {
  you: ['#c98f66', '#3a2430', '#1f8f83', 'satchel'], pim: ['#c08458', '#4a2a1c', '#e0a02e', 'curls:#c8402e'], hesper: ['#d8a888', '#3a2a34', '#5a2c44', 'bun'], corvane: ['#8a5438', '#e6e1d8', '#1f3a5c', 'cap:#1f3a5c', 'beard'], wren: ['#d99c74', '#d9502a', '#2b2440', 'wild'], dorrit: ['#d8a07c', '#7a4a2c', '#7f8a6a', 'hood:#7f8a6a'], salt: ['#c8906a', '#d8b070', '#e8dcc0', 'wild', 'beard'], smuggler: ['#8f5a40', '#1c1218', '#5a2434', 'tricorn:#2a1622'], magpie: ['#6a4230', '#f1ece2', '#44307a', 'curls'], ansel: ['#ead0b8', '#8d8890', '#7d7a86', 'brim:#6d6a76'],
};
/** Crests of Mastery, one from each champion. */
export const CRESTS = { lanternquay: 'Crest of the Kept Light', rootholm: 'Crest of the Third Ring', ossuary: 'Crest of the Long Dusk', hollowmere: 'Crest of the Drowned Bell', gloamgate: 'Crest of the Curtain', cairn: 'Crest of the Counted Stone', cindermarch: 'Crest of the Second Heating', skarnspire: 'Crest of the Late Thunder' };
/** Things you can only work out by having been to several places. Solved in the journal once every piece is found. */
export const MYSTERIES = {
  harbour: { name: 'The landing nobody uses', about: 'Something is missing from the harbour. Three people who never speak to each other each know a third of it.', clues: ['lq_steps', 'tc_mark', 'lq_rhyme'], lines: [[null, 'You lay it out in your journal. Nine steps, the last one worn. NINE LANDINGS in chalk. A rhyme with a line gone from the end.'], [null, 'There was a ninth pier. Nobody ever pulled it down. Everybody was made to forget it, and the sea closed over the gap.']], give: { shards: 60, card: 'straylight' } },
};
for (const [a, b] of [[PLAYERS, ROAD_PLAYERS], [FOLK, ROAD_FOLK], [QUESTS, ROAD_QUESTS], [LOOKS, ROAD_LOOKS], [MYSTERIES, ROAD_MYSTERIES]]) Object.assign(a, b);

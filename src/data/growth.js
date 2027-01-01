// Renown, habits, standing, motes and binding: the data. The arithmetic is in game/growth.js.
/** What each new thing is worth. Everything here can happen once, so there is nothing to repeat for its own sake. */
export const RENOWN = { win: 6, crest: 40, errand: 15, mystery: 30, chest: 4, clue: 4, place: 4, cave: 10, puzzle: 15, feat: 25, gauntlet: 30, site: 10, concord: 10, evolve: 12, bound: 8, bred: 8, cup: 20, ending: 40, sign: 5, guardian: 40 };
/** Renown needed for levels 2, 3, 4 and so on. */
export const LEVELS_AT = [50, 140, 270, 440, 650, 900, 1200, 1560, 2000];
export const RANKS = ['Nobody in particular', 'Somebody’s cousin', 'A regular', 'A name on the coast', 'Good company', 'Known on eight roads', 'Trouble, in the best way', 'A person of the Ninefold', 'The one they tell stories about', 'Walker of the Ninefold'];
/** Three paths of four. Each habit needs the one before it, and there are fewer points than habits. None of them changes a card's numbers. */
export const PATHS = {
  road: { name: 'The Road', habits: ['stride', 'eye', 'forage', 'coach'] },
  table: { name: 'The Table', habits: ['scout', 'nerves', 'word', 'count'] },
  bench: { name: 'The Bench', habits: ['haggle', 'sparing', 'thanks', 'second'] },
};
export const HABITS = {
  stride: { name: 'Long stride', text: 'You walk half as fast again.' },
  eye: { name: 'Keen eye', text: 'Unopened chests glint, and the map counts what you have missed in each region.' },
  forage: { name: 'Forager', text: 'Mote blooms give three motes, not two.' },
  coach: { name: 'Coachman’s friend', text: 'The coach will come for you anywhere, even underground.' },
  scout: { name: 'Reads the room', text: 'See the hand someone will bring before you choose yours.' },
  nerves: { name: 'Steady nerves', text: 'Once in each match on the road, take back your last card.' },
  word: { name: 'First word', text: 'You decide who opens in matches on the road.' },
  count: { name: 'Counts it out', text: 'Once in each match on the road, with four cells or fewer left, be told the best placement.' },
  haggle: { name: 'Haggler', text: 'Shops take a fifth off for you.' },
  sparing: { name: 'Sparing hand', text: 'Every binding needs one mote fewer of each kind.' },
  thanks: { name: 'Good company', text: 'People you beat again give you a mote, as well as the first time.' },
  second: { name: 'Second thoughts', text: 'You may walk a card’s other path now, instead of after eight crests.' },
};
export const RESET_COST = 60;

/** The element people in each region give. */
export const MOTE_OF = { lanternquay: 'lumen', rootholm: 'stone', ossuary: 'ember', hollowmere: 'tide', gloamgate: 'umbra', cairn: 'lumen', cindermarch: 'ember', skarnspire: 'gale', unwritten: 'gale' };

/** Bindings. You must own both cards, and you keep them. Each region's bench knows two. */
export const RECIPES = {
  nightferry: { hold: 'lanternquay', from: ['ferryman', 'wickmoth'], motes: { lumen: 2, tide: 2 }, shards: 80 },
  astrolabe: { hold: 'lanternquay', from: ['cartographer', 'heron'], motes: { lumen: 4, gale: 3 }, shards: 180 },
  bramblearcher: { hold: 'rootholm', from: ['mosshog', 'burrowking'], motes: { stone: 2, gale: 2 }, shards: 80 },
  hive: { hold: 'rootholm', from: ['acorn', 'weaver'], motes: { stone: 4, ember: 3 }, shards: 180 },
  sphinx: { hold: 'ossuary', from: ['jackal', 'sandclerk'], motes: { ember: 4, stone: 3 }, shards: 180 },
  echo: { hold: 'ossuary', from: ['mask', 'shade'], motes: { gale: 2, stone: 2 }, shards: 80 },
  abbess: { hold: 'hollowmere', from: ['belljelly', 'pearlfry'], motes: { tide: 2, lumen: 2 }, shards: 80 },
  slowhand: { hold: 'hollowmere', from: ['eel', 'idol'], motes: { tide: 4, umbra: 3 }, shards: 180 },
  chandelier: { hold: 'gloamgate', from: ['key', 'mask'], motes: { umbra: 2, lumen: 2 }, shards: 80 },
  scales: { hold: 'gloamgate', from: ['key', 'sandclerk'], motes: { umbra: 4, stone: 3 }, shards: 180 },
  inkwell: { hold: 'cairn', from: ['papercrow', 'redacted'], motes: { umbra: 2, gale: 2 }, shards: 80 },
  abbot: { hold: 'cairn', from: ['cloudram', 'idol'], motes: { tide: 4, lumen: 3 }, shards: 180 },
  mortar: { hold: 'cindermarch', from: ['slag', 'kettleknight'], motes: { ember: 2, stone: 2 }, shards: 80 },
  hungryforge: { hold: 'cindermarch', from: ['toad', 'whelp'], motes: { ember: 4, umbra: 3 }, shards: 180 },
  lariat: { hold: 'skarnspire', from: ['cloudram', 'kitefox'], motes: { gale: 2, tide: 2 }, shards: 80 },
  thunderhead: { hold: 'skarnspire', from: ['swift', 'weathercock'], motes: { gale: 4, umbra: 3 }, shards: 180 },
};

/** Standing in a region, and what its champion gives you as it grows. */
export const TIERS = ['A stranger here', 'A known face', 'Trusted', 'One of ours'];
export const GIFTS = {
  lanternquay: { keep: 'wick', card: 'ninthbun', trusted: 'You’ve stood enough nights on this wall. Every keeper gets a wick of their own. Trim it before you need it.', ours: 'The baker sent this up for you. He says he finally worked out who the ninth one was for.' },
  rootholm: { keep: 'buckle', card: 'snail', trusted: 'The wood has been moving out of your way. I saw it. Wear this, and say please to it.', ours: 'This one followed you to my door. It took three days. I’d keep it, if I were you.' },
  ossuary: { keep: 'candle', card: 'scarab', trusted: 'I catalogue what people leave behind. This was never claimed, and I find I would like you to have it.', ours: 'It rolled in with an hour nobody had lost. I have marked it down as yours.' },
  hollowmere: { keep: 'glass', card: 'reedpiper', trusted: 'Hold it up when you feel out of your depth. The depth will look away first.', ours: 'He played for you last night, out by the drowned street. The street clapped. Take him along.' },
  gloamgate: { keep: 'lens', card: 'umbrella', trusted: 'You’ve started looking at things properly. Here. It helps with the bright ones.', ours: 'Forty years in Lost Property, and this is the first thing that ever asked to go home with someone.' },
  cairn: { keep: 'nails', card: 'bookmoth', trusted: 'You walk on ice as if it had promised you something. It has not. Put these on.', ours: 'It has eaten one sentence of your entry. Only one, and I agree with it.' },
  cindermarch: { keep: 'glove', card: 'hearthhound', trusted: 'I only have the left. You only need the left.', ours: 'She’s decided. I don’t get a say, and neither do you. She likes the crusts.' },
  skarnspire: { keep: 'vane', card: 'windsock', trusted: 'Everything up here gets turned round sooner or later. Not you. Not with this.', ours: 'It let go. After all that. It let go, and it landed on your hat.' },
};
export const LAST_GIFT = { card: 'walker', text: 'Eight regions call you theirs. There is a card for that. Nobody has ever been given it, so nobody is sure who should do it. I suppose it’s me.' };

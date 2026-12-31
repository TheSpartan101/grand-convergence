// Card definitions. Data only: adding a card means adding a row here and a plate in tools/art/plates.mjs.
// id, name, faction, element, rarity, kind, [N,E,S,W], ability|null, role, lore
const L = 'lantern', C = 'choir', R = 'root', K = 'kiln', S = 'storm', U = 'lost';
const c = 'common', u = 'uncommon', r = 'rare', l = 'legendary';
const ROWS = [
  // ---- Lantern Court ----
  ['wickmoth', 'Wickmoth', L, 'lumen', c, 'Spirit', [7, 3, 1, 7], null, 'Corner guard', 'It does not circle the flame. It is waiting for the flame to circle it.'],
  ['ferryman', 'Fogbell Ferryman', L, 'tide', c, 'Traveller', [2, 6, 7, 3], null, 'Corner guard', 'He rings once for each passenger. Some nights he rings, and the boat is empty, and it rides low in the water.'],
  ['ledgercat', 'Ledger Cat', L, 'umbra', c, 'Beast', [5, 5, 3, 5], null, 'All-rounder', 'The counting-houses of Lanternquay keep cats for the mice, and one cat for the debts.'],
  ['tollgull', 'Toll Gull', L, 'gale', c, 'Beast', [8, 2, 6, 2], null, 'Lane striker', 'Pay it before the bridge. After the bridge it takes interest.'],
  ['lampling', 'Lampling', L, 'lumen', c, 'Spirit', [4, 6, 4, 4], null, 'Seedling', 'Small enough to live in a lantern and proud enough to call it a palace.'],
  ['beaconsaint', 'Beacon Saint', L, 'lumen', u, 'Spirit', [6, 6, 4, 5], 'rally', 'Support', 'A Lampling that stayed. Sailors swear the light leans toward them.'],
  ['straylight', 'Stray Light', L, 'gale', u, 'Spirit', [6, 7, 4, 2], 'surge', 'Striker', 'A Lampling that left. It has seen every road once, very quickly.'],
  ['cartographer', 'Blind Cartographer', L, 'stone', u, 'Scholar', [3, 6, 6, 5], 'silence', 'Disruptor', 'She draws the Ninefold from memory and always leaves the same blank in the middle. Asked why, she says: “That is where the paper goes quiet.”'],
  ['heron', 'Lantern Heron', L, 'tide', u, 'Beast', [8, 3, 3, 6], null, 'Corner guard', 'Bred to stand in the shallows with a lamp in its beak. Nobody has told them the harbour closed.'],
  ['walkinglight', 'The Walking Light', L, 'lumen', r, 'Colossus', [6, 5, 7, 3], 'attune', 'Anchor', 'When the coast moved, the lighthouse got up and followed it.'],
  ['duelist', 'Saltglass Duelist', L, 'gale', r, 'Champion', [4, 7, 3, 7], 'riposte', 'Defender', 'She has never struck first. She has never needed to strike twice.'],
  ['orsolya', 'Orsolya, Keeper of the Last Lamp', L, 'lumen', l, 'Sovereign', [8, 7, 3, 6], 'rally', 'Commander', 'On the night the Ninth Hold went dark she lit one lamp on the harbour wall and refused to say who it was for.'],
  // ---- Drowned Choir ----
  ['belljelly', 'Bell Jelly', C, 'tide', c, 'Beast', [6, 1, 4, 7], null, 'Corner guard', 'It tolls when touched. Divers learn not to ask for whom.'],
  ['crab', 'Marsh Fiddler', C, 'stone', c, 'Beast', [2, 8, 2, 6], null, 'Lane striker', 'One claw for the fight, one for the tune played after.'],
  ['idol', 'Sunken Idol', C, 'stone', c, 'Relic', [3, 5, 8, 2], null, 'Ceiling breaker', 'The offerings around it are recent.'],
  ['eel', 'Eel of Nine Knots', C, 'tide', c, 'Beast', [5, 4, 5, 4], null, 'All-rounder', 'Fisherfolk count the knots for luck. There have been eight for three hundred years.'],
  ['pearlfry', 'Pearl Fry', C, 'tide', c, 'Beast', [4, 4, 6, 4], null, 'Seedling', 'It found something precious and is too young to know it should hide it.'],
  ['leviathan', 'Pearl Leviathan', C, 'tide', u, 'Beast', [4, 4, 5, 2], 'bulwark', 'Defender', 'It grew around the pearl, layer upon layer, until nothing could reach either of them.'],
  ['angler', 'Glass Angler', C, 'umbra', u, 'Beast', [3, 6, 5, 3], 'dread', 'Suppressor', 'It gave the pearl away and learned what follows a light into the dark.'],
  ['carp', 'Choirmaster Carp', C, 'lumen', u, 'Beast', [6, 5, 5, 5], 'rally', 'Support', 'Conducts from the font of a drowned chapel. Attendance is excellent.'],
  ['maren', 'Tidewitch Maren', C, 'tide', u, 'Scholar', [7, 5, 2, 5], 'gyre', 'Trickster', 'Ask her to turn back the tide and she will ask you which way back is.'],
  ['drownedbell', 'The Drowned Bell', C, 'umbra', r, 'Relic', [3, 7, 8, 5], 'silence', 'Disruptor', 'Eight towns claim it fell from their tower. The rope is cut on the inside.'],
  ['nautilus', 'Nautilus Cathedral', C, 'lumen', r, 'Colossus', [7, 2, 5, 4], 'bulwark', 'Anchor', 'Each century the congregation moves one chamber outward and seals the last behind them.'],
  ['ysmere', 'Ysmere, the Tide That Listened', C, 'tide', l, 'Sovereign', [5, 8, 6, 3], 'dread', 'Commander', 'She drowned Hollowmere because it asked her to. It wanted somewhere safe to put a secret.'],
  // ---- Rootbound ----
  ['mosshog', 'Mosshog', R, 'stone', c, 'Beast', [3, 3, 7, 6], null, 'Corner guard', 'Sleeps a decade at a time. Picnics have been interrupted.'],
  ['capsentinel', 'Cap Sentinel', R, 'umbra', c, 'Champion', [6, 5, 3, 5], null, 'All-rounder', 'Stands guard over a ring of grass no one is allowed to step in, for reasons it is still growing.'],
  ['beetle', 'Stag Beetle Herald', R, 'gale', c, 'Beast', [8, 5, 1, 4], null, 'Ceiling breaker', 'Announces the arrival of the king. The king is always a little behind.'],
  ['burrowking', 'Burrow King', R, 'stone', c, 'Sovereign', [2, 7, 6, 2], null, 'Lane striker', 'His kingdom is one hill. He has never lost any of it.'],
  ['acorn', 'Acorn Squire', R, 'stone', c, 'Champion', [6, 4, 4, 4], null, 'Seedling', 'Swore an oath to a tree before it was one.'],
  ['oakmarshal', 'Oakheart Marshal', R, 'stone', u, 'Champion', [6, 5, 5, 4], 'rally', 'Support', 'The Squire kept the oath and the oath kept him. He has not needed to move since.'],
  ['blightsquire', 'Blighted Squire', R, 'umbra', u, 'Champion', [7, 4, 4, 6], 'martyr', 'Sacrifice', 'The Squire broke the oath to save the wood. The wood has not forgiven him, and will not let him die.'],
  ['antlershrine', 'Antler Shrine', R, 'lumen', u, 'Relic', [4, 5, 3, 6], 'attune', 'Anchor', 'Leave a candle. Take nothing. Do not count the points.'],
  ['weaver', 'Weaver of Briars', R, 'umbra', u, 'Beast', [4, 3, 5, 7], 'dread', 'Suppressor', 'The web is not to catch you. It is to show you where you have already been.'],
  ['grove', 'The Moving Grove', R, 'stone', r, 'Colossus', [5, 5, 8, 4], 'ripen', 'Slow engine', 'Three villages were built on its back. Two of them know.'],
  ['hollowstag', 'Hollow Stag', R, 'lumen', r, 'Beast', [8, 6, 2, 6], 'martyr', 'Sacrifice', 'Hunters who strike it find an arrow in their own quiver, already bloody.'],
  ['yew', 'Grandmother Yew', R, 'stone', l, 'Sovereign', [5, 8, 7, 5], 'ripen', 'Commander', 'She remembers the Ninth Hold as an itch: a root that reached for the centre of the world and found it gone.'],
  // ---- Kilnborn ----
  ['cinderhare', 'Cinder Hare', K, 'ember', c, 'Beast', [7, 6, 2, 3], null, 'Corner guard', 'Runs because it is burning. Burns because it runs.'],
  ['toad', 'Bellows Toad', K, 'ember', c, 'Beast', [3, 4, 5, 7], null, 'All-rounder', 'Every good forge has one. No good forge will admit it.'],
  ['slag', 'Slag Golem', K, 'stone', c, 'Construct', [1, 4, 8, 5], null, 'Ceiling breaker', 'Made from what was left over. It knows, and works harder.'],
  ['kettleknight', 'Kettle Knight', K, 'tide', c, 'Construct', [6, 3, 6, 5], null, 'Lane striker', 'Sworn to defend the hearth. Whistles when enemies approach.'],
  ['whelp', 'Ember Whelp', K, 'ember', c, 'Beast', [4, 4, 4, 6], null, 'Seedling', 'Hatched in a bread oven. Still faintly smells of it.'],
  ['pyredrake', 'Pyre Drake', K, 'ember', u, 'Beast', [7, 3, 2, 7], 'surge', 'Striker', 'The Whelp, set loose. Villages leave their ovens open for it, hoping it remembers being small.'],
  ['kilnwarden', 'Kiln Warden', K, 'stone', u, 'Beast', [4, 3, 4, 4], 'bulwark', 'Defender', 'The Whelp, given a door to guard. It has never once asked what is behind it.'],
  ['anvilsaint', 'Anvil Saint', K, 'lumen', u, 'Relic', [3, 5, 6, 4], 'attune', 'Anchor', 'Strike it and it rings true. Lie near it and it rings anyway.'],
  ['mantis', 'Brass Mantis', K, 'gale', u, 'Construct', [6, 7, 1, 5], 'riposte', 'Defender', 'Its maker wound it once, to see. It has been winding itself ever since.'],
  ['colossus', 'Furnace Colossus', K, 'ember', r, 'Colossus', [5, 7, 3, 6], 'surge', 'Striker', 'Nine were cast to hold up the sky over nine Holds. The foundry’s books say eight.'],
  ['salamander', 'Salamander Crown', K, 'umbra', r, 'Relic', [6, 4, 6, 7], 'gyre', 'Trickster', 'The crown chooses the king by not burning him. It has been some time.'],
  ['vael', 'Vael, Who Burned the Sun’s Name', K, 'ember', l, 'Sovereign', [7, 4, 5, 8], 'surge', 'Commander', 'It rose every morning before there was a word for morning. Then it ate the word.'],
  // ---- Stormwheel ----
  ['kitefox', 'Kite Fox', S, 'gale', c, 'Beast', [5, 7, 2, 4], null, 'All-rounder', 'Someone on the ground is holding the string. It has never dared look.'],
  ['swift', 'Cliff Swift', S, 'gale', c, 'Beast', [7, 7, 3, 1], null, 'Corner guard', 'Hatches falling. Never quite gets over it.'],
  ['weathercock', 'Weathercock', S, 'ember', c, 'Construct', [6, 2, 3, 7], null, 'Corner guard', 'For three hundred years it has pointed, in all winds, at the middle of the map.'],
  ['cloudram', 'Cloud Ram', S, 'stone', c, 'Beast', [3, 5, 6, 5], null, 'All-rounder', 'Shear it in spring, or it rains until autumn.'],
  ['fledgling', 'Spark Fledgling', S, 'gale', c, 'Beast', [4, 4, 5, 5], null, 'Seedling', 'Has not learned to fly. Has learned to be thrown.'],
  ['roc', 'Thunder Roc', S, 'gale', u, 'Beast', [8, 5, 3, 4], 'surge', 'Striker', 'The Fledgling chose the storm. You see it, and then some seconds later you hear it.'],
  ['calmowl', 'Eye of Calm', S, 'lumen', u, 'Beast', [5, 5, 5, 4], 'silence', 'Disruptor', 'The Fledgling chose the silence at the centre. Thunder goes around it, apologising.'],
  ['drummer', 'Tempest Drummer', S, 'ember', u, 'Champion', [4, 7, 5, 4], 'rally', 'Support', 'She keeps the beat. The storm keeps up.'],
  ['skywhale', 'Skywhale Calf', S, 'tide', u, 'Beast', [5, 3, 7, 5], 'martyr', 'Sacrifice', 'Its mother is the weather. Be gentle.'],
  ['stormwheel', 'The Stormwheel', S, 'gale', r, 'Relic', [6, 6, 5, 4], 'gyre', 'Trickster', 'It turns once for every lie told in Skarnspire. The bearings are replaced annually.'],
  ['voltsteed', 'Voltsteed', S, 'lumen', r, 'Beast', [3, 9, 1, 8], 'surge', 'Striker', 'It is already gone. What you are looking at is where it was.'],
  ['caelith', 'Caelith, the Unlanding', S, 'gale', l, 'Sovereign', [9, 7, 2, 6], 'gyre', 'Commander', 'She took off from the Ninth Hold the hour before it vanished. There is nowhere left she is willing to call the ground.'],
  // ---- Unremembered ----
  ['papercrow', 'Paper Crow', U, 'gale', c, 'Spirit', [6, 6, 3, 3], null, 'Corner guard', 'Folded from a torn-out page. Unfold it and it is blank. Refold it and it is angry.'],
  ['key', 'Doorless Key', U, 'stone', c, 'Relic', [9, 1, 6, 2], null, 'Lane striker', 'Fits nothing. Turns anyway.'],
  ['mask', 'Borrowed Face', U, 'umbra', c, 'Relic', [3, 6, 4, 6], null, 'All-rounder', 'You have met. You are almost sure you have met.'],
  ['sandclerk', 'Sand Clerk', U, 'stone', c, 'Construct', [4, 2, 5, 7], null, 'Corner guard', 'It files the hours. It has found one missing and will not close the book.'],
  ['shade', 'Nameless Shade', U, 'umbra', c, 'Spirit', [5, 4, 4, 5], null, 'Seedling', 'It follows you because you looked back. Nobody had, in years.'],
  ['named', 'The Named', U, 'lumen', u, 'Spirit', [4, 5, 3, 3], 'bulwark', 'Defender', 'You gave the Shade a name. It has decided to deserve it.'],
  ['forgotten', 'The Forgotten', U, 'umbra', u, 'Spirit', [7, 2, 3, 6], 'dread', 'Suppressor', 'You let the Shade keep its silence. In return it teaches others theirs.'],
  ['jackal', 'Ossuary Jackal', U, 'ember', u, 'Beast', [2, 7, 6, 4], 'riposte', 'Defender', 'Buries bones in the Sands. Digs up different ones.'],
  ['redacted', 'The Redacted', U, 'umbra', u, 'Scholar', [6, 3, 6, 5], 'silence', 'Disruptor', 'The first Keeper of the Archive at Cairn, or possibly the second. Someone has been careful.'],
  ['clock', 'Clock Without Hands', U, 'gale', r, 'Construct', [5, 6, 6, 6], 'ripen', 'Slow engine', 'It is not broken. It simply knows, and is trying to be tactful.'],
  ['eclipse', 'Eclipse Serpent', U, 'umbra', r, 'Beast', [5, 3, 6, 7], 'attune', 'Anchor', 'It does not eat the sun. It holds it, briefly, the way you hold a breath.'],
  ['ashkerah', 'Ashkerah, the Door That Opened Twice', U, 'umbra', l, 'Sovereign', [7, 6, 8, 2], 'silence', 'Commander', 'It opened once to let the Ninth Hold out of the world. No one has asked about the second time.'],
  // ---- Of No Hold ----
  ['blank', 'Blank Tessera', 'none', 'lumen', r, 'Relic', [5, 5, 5, 5], 'bulwark', 'Universal fit', 'A card for something that has not happened yet.'],
  ['dealer', 'The First Dealer', 'none', 'umbra', l, 'Sovereign', [3, 9, 3, 9], 'gyre', 'Wild card', 'They dealt the first hand to settle an argument about the shape of the world. Both players were right, which was the trouble.'],
  ['ninth', 'The Ninth Hold', 'none', 'lumen', l, 'Colossus', [7, 5, 7, 5], 'bulwark', 'Keystone', 'It was a city. It had bridges, and a bad theatre, and a street that smelled of oranges. You remember it now. That is all it needed.'],
];
export const CARDS = ROWS.map(([id, name, faction, element, rarity, kind, values, ability, role, lore]) => ({ id, name, faction, element, rarity, kind, values, ability, role, lore }));
export const CARD = Object.fromEntries(CARDS.map(x => [x.id, x]));

/** Evolutions: a goal, then a permanent choice between two sideways paths. */
export const EVOLUTIONS = {
  lampling: { into: ['beaconsaint', 'straylight'], goal: 'plays', need: 6, ask: 'Play Lampling in 6 matches', prompt: 'The Lampling presses against the glass. The harbour is behind it and the road is ahead.', paths: ['Close the lantern gently', 'Open the lantern'] },
  pearlfry: { into: ['leviathan', 'angler'], goal: 'held', need: 4, ask: 'Still own Pearl Fry at the end of 4 wins', prompt: 'The Fry noses the pearl toward you, then hesitates.', paths: ['Let it keep the pearl', 'Take the pearl'] },
  acorn: { into: ['oakmarshal', 'blightsquire'], goal: 'wins', need: 4, ask: 'Win 4 matches with Acorn Squire', prompt: 'The Squire kneels. The oath is long and the wood is burning at one edge.', paths: ['Let him keep the oath', 'Let him break it'] },
  whelp: { into: ['pyredrake', 'kilnwarden'], goal: 'captures', need: 8, ask: 'Capture 8 cards with Ember Whelp', prompt: 'The Whelp no longer fits in the oven.', paths: ['Open the window', 'Give it a door to guard'] },
  fledgling: { into: ['roc', 'calmowl'], goal: 'captures', need: 8, ask: 'Capture 8 cards with Spark Fledgling', prompt: 'The Fledgling stands on the rail at Skarnspire. The storm is very loud and, in the middle, very quiet.', paths: ['Throw it to the storm', 'Hold it until the quiet comes'] },
  shade: { into: ['named', 'forgotten'], goal: 'plays', need: 6, ask: 'Play Nameless Shade in 6 matches', prompt: 'It has followed you for a long time. It seems to be waiting for a word.', paths: ['Give it a name', 'Say nothing'] },
};

/** Concords: hidden pairs. Hints surface through lore and conversation. */
export const CONCORDS = {
  passage: { pair: ['ferryman', 'drownedbell'], name: 'The Last Passage', text: 'The bell he rings is the smaller of a pair.' },
  flame: { pair: ['wickmoth', 'lampling'], name: 'A Very Small Sun', text: 'At last, something that circles back.' },
  coast: { pair: ['walkinglight', 'ysmere'], name: 'Why the Coast Moved', text: 'It was following her all along.' },
  oath: { pair: ['acorn', 'yew'], name: 'The Oath Before the Tree', text: 'She was the tree.' },
  morning: { pair: ['whelp', 'vael'], name: 'Bread and Morning', text: 'The oven it hatched in was lit by the first dawn.' },
  page: { pair: ['papercrow', 'cartographer'], name: 'The Missing Page', text: 'She tore it out herself and folded it so it could get away.' },
  lock: { pair: ['key', 'ashkerah'], name: 'It Fits', text: 'It was never the key that was missing. It was the door.' },
  vane: { pair: ['weathercock', 'stormwheel'], name: 'True Bearing', text: 'Two instruments, one direction: the middle.' },
  hour: { pair: ['idol', 'sandclerk'], name: 'The Missing Hour', text: 'The offerings are always left at the same time, and it is never on the books.' },
  truce: { pair: ['ledgercat', 'tollgull'], name: 'The Harbour Truce', text: 'They have an understanding. The fish do not.' },
  name: { pair: ['blank', 'redacted'], name: 'Room to Write', text: 'Under the ink there was a name. There is space for it now.' },
};
export const CONCORD_KEY = {};
for (const [k, { pair: [a, b] }] of Object.entries(CONCORDS)) CONCORD_KEY[a + '+' + b] = CONCORD_KEY[b + '+' + a] = k;

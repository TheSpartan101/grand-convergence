// The Ninefold. The map is itself a 3x3 board; each Hold sits in the cell given by `cell`.
// `number` is each Hold's count. Opposite Holds always make ten, and the missing centre is the only
// number that makes ten with itself. That is the main mystery; testimonies each give up one number.
import { PLAYERS } from './folk.js';
import { TALK, TURNED } from './talk.js';
const TEN = { converge: true }, CH = { converge: true, chain: true, concord: true };
const ground = (o, walls = []) => ({ cells: Array.from({ length: 9 }, (_, i) => o[i] || null), walls });
export const START_HAND = ['wickmoth', 'tollgull', 'mosshog', 'kitefox', 'toad'];
export const START_CARDS = [...START_HAND, 'crab', 'mask'];

export const PEOPLE = {
  // --- Lanternquay
  pim: { name: 'Pim Oster', title: 'Dock runner', style: 'aggressive', level: 1, hands: [['ferryman', 'ledgercat', 'tollgull', 'crab', 'belljelly']] },
  hesper: { name: 'Hesper Vane', title: 'Keeps the Salted Ledger', style: 'balanced', level: 2, hands: [['ledgercat', 'heron', 'ferryman', 'lampling', 'wickmoth']] },
  corvane: { name: 'Harbourmaster Corvane', title: 'Keeper of Lanternquay', style: 'defensive', level: 2, keeper: true, hands: [['heron', 'tollgull', 'duelist', 'ferryman', 'wickmoth']] },
  wren1: { name: 'Wren Castellane', title: 'Rival', style: 'aggressive', level: 2, hands: [['cinderhare', 'swift', 'papercrow', 'kitefox', 'mask']], needs: { beat: 'pim' } },
  // --- Rootholm
  tamsin: { name: 'Tamsin Reed', title: 'Hedge doctor', style: 'opportunist', level: 2, hands: [['capsentinel', 'beetle', 'mosshog', 'acorn', 'weaver']] },
  burr: { name: 'Elder Burr', title: 'Keeper of Rootholm', style: 'defensive', level: 3, keeper: true, hands: [['burrowking', 'mosshog', 'antlershrine', 'grove', 'beetle']] },
  gardener: { name: 'The Gardener', title: 'Wears a face that isn’t theirs', style: 'elemental', level: 4, needs: { evolved: 'acorn' }, secret: true, hands: [['hollowstag', 'weaver', 'blightsquire', 'capsentinel', 'antlershrine']] },
  // --- Ossuary
  imre: { name: 'Dr. Imre Salt', title: 'Archaeologist, disputed', style: 'planner', level: 3, hands: [['sandclerk', 'idol', 'key', 'jackal', 'mosshog']] },
  nahla: { name: 'Scribe Nahla of the Hours', title: 'Keeper of the Ossuary', style: 'planner', level: 3, keeper: true, hands: [['clock', 'sandclerk', 'redacted', 'key', 'jackal']] },
  // --- Hollowmere
  bly: { name: 'Cantor Bly', title: 'Sings for the ferry', style: 'elemental', level: 3, hands: [['belljelly', 'eel', 'carp', 'pearlfry', 'crab']] },
  loris: { name: 'Abbess Loris', title: 'Keeper of Hollowmere', style: 'elemental', level: 3, keeper: true, hands: [['maren', 'drownedbell', 'eel', 'idol', 'carp'], ['maren', 'nautilus', 'eel', 'belljelly', 'carp']] },
  wren2: { name: 'Wren Castellane', title: 'Rival', style: 'aggressive', level: 3, needs: { holds: 2 }, hands: [['cinderhare', 'mantis', 'papercrow', 'fledgling', 'swift']] },
  // --- Gloamgate
  sable: { name: 'Madame Sable', title: 'Runs the Under-Table', style: 'opportunist', level: 4, hands: [['mask', 'papercrow', 'shade', 'forgotten', 'salamander']] },
  osric: { name: 'Osric Thule', title: 'Keeper of Gloamgate', style: 'opportunist', level: 4, keeper: true, hands: [['eclipse', 'mask', 'redacted', 'shade', 'jackal'], ['eclipse', 'forgotten', 'mask', 'key', 'sandclerk']] },
  // --- Cairn Vigil
  tacet: { name: 'Brother Tacet', title: 'Under a vow of silence', style: 'defensive', level: 3, hands: [['cloudram', 'calmowl', 'idol', 'cartographer', 'named']] },
  sorrel: { name: 'Archivist Sorrel', title: 'Keeper of Cairn Vigil', style: 'planner', level: 4, keeper: true, adaptive: true, hands: [['cartographer', 'redacted', 'nautilus', 'calmowl', 'papercrow'], ['nautilus', 'drownedbell', 'cloudram', 'cartographer', 'idol'], ['clock', 'redacted', 'nautilus', 'cloudram', 'papercrow']] },
  // --- Cindermarch
  jonna: { name: 'Jonna Flint', title: 'Journeyman smith', style: 'aggressive', level: 4, hands: [['slag', 'colossus', 'kettleknight', 'anvilsaint', 'whelp']] },
  adaeze: { name: 'Forgemistress Adaeze Kohl', title: 'Keeper of Cindermarch', style: 'aggressive', level: 4, keeper: true, hands: [['colossus', 'anvilsaint', 'cinderhare', 'mantis', 'kilnwarden'], ['colossus', 'pyredrake', 'toad', 'slag', 'anvilsaint']],
    stages: [{ name: 'The first heating', hand: 0, board: ground({ 0: 'ember', 8: 'ember' }) }, { name: 'The second heating', hand: 1, line: 'Good. That was me being polite. Now we light the middle.' }] },
  wren3: { name: 'Wren Castellane', title: 'Rival', style: 'aggressive', level: 4, needs: { holds: 5 }, hands: [['pyredrake', 'mantis', 'voltsteed', 'swift', 'cinderhare']] },
  // --- Skarnspire
  rook: { name: 'Captain Rook Ferrant', title: 'Sky courier', style: 'opportunist', level: 4, hands: [['weathercock', 'swift', 'skywhale', 'fledgling', 'drummer']] },
  isaura: { name: 'Wheelwarden Isaura', title: 'Keeper of Skarnspire', style: 'planner', level: 5, keeper: true, hands: [['stormwheel', 'voltsteed', 'drummer', 'weathercock', 'swift'], ['stormwheel', 'roc', 'skywhale', 'kitefox', 'drummer']],
    stages: [{ name: 'The light', hand: 1, rules: { converge: true, chain: true, concord: true, abilities: true, kinship: true, vow: true } }, { name: 'The sound', hand: 0, level: 4, line: 'You were quick. Right. The wind’s coming up now, and the board’s going to turn while you’re playing on it. Hold on to your cards.' }] },
  wren4: { name: 'Wren Castellane', title: 'Rival, and possibly friend', style: 'aggressive', level: 5, needs: { holds: 7 }, hands: [['voltsteed', 'colossus', 'mantis', 'papercrow', 'swift']] },
  // --- The Unwritten
  redactor: { name: 'Hesper Vane', title: 'First of the Quiet Hand', style: 'defensive', level: 5, keeper: false, hands: [['orsolya', 'redacted', 'walkinglight', 'ledgercat', 'wickmoth']] },
  dealer: { name: 'The First Dealer', title: 'Holds your own cards', style: 'planner', level: 5, mirror: true, hands: [['dealer', 'eclipse', 'stormwheel', 'idol'], []] },
};

export const HOLDS = {
  lanternquay: { name: 'Lanternquay', cell: 6, number: 8, faction: 'lantern', people: ['pim', 'hesper', 'wren1', 'corvane'], keeper: 'corvane', open: true,
    blurb: 'A harbour city of lamps and ledgers. The sea is excellent for business and never answers questions.', turned: 'The lamps along the harbour have been turned to face the hills. People say it was always like that.',
    tip: 'Corvane’s big numbers fall to anything that makes ten with them. A 2 beats an 8, a 3 beats a 7. Keep a low card for his high side.',
    rules: { }, board: ground({}), keeperRules: TEN,
    testimony: 'Eight piers, eight lamps, eight bells. But there are nine steps down the harbour wall, and the bottom one’s worn, as if people used it. It doesn’t lead to anything. I’ve looked at that step every day of my life, and I’ve never told anybody until now.',
    shop: { name: 'The Salted Ledger', keeper: 'hesper', stock: ['belljelly', 'ferryman', 'lampling', 'papercrow', 'heron', 'cinderhare', 'walkinglight'] },
    site: { id: 'lamp', name: 'The unlit lamp', text: 'At the end of the eighth pier is an iron lamp-post with nothing on it. Something small and bright is watching you from a drain.', choices: [{ label: 'Hold still', then: 'A Lampling climbs your sleeve, inspects your cards, and gets into the lamp as if it had been waiting for an excuse. A moth arrives almost at once. The two of them look at each other for a long time.', card: 'lampling' }, { label: 'Reach for it', then: 'It bolts into the drain and glares. Perhaps with a slower hand.' }] },
    feat: { name: 'One small light', text: 'Beat Corvane using only common cards.', vs: 'corvane', level: 3, cond: { rarity: 'common' }, card: 'orsolya' } },
  rootholm: { name: 'Rootholm', cell: 3, number: 3, faction: 'root', people: ['tamsin', 'burr', 'gardener'], keeper: 'burr', near: ['lanternquay'],
    blurb: 'A town grown rather than built, inside and around a tree that was old when the maps were young.', turned: 'The paths have moved overnight so that they lead to wherever you are standing.',
    tip: 'Cards of one faction standing side by side grow stronger here. Bring several from the same family, and use the brambles to guard a weak side.',
    rules: { ...TEN, kinship: true, concord: true, vow: true }, board: ground({}, [[0, 1], [7, 8]]),
    testimony: 'Three rings, that’s us. The bark, the wood and the heart. There was a root once that went from our heart off to somebody else’s. When they cut it we wept sap for a year, and nobody could remember what we were so upset about. I still can’t.',
    site: { id: 'cellar', name: 'The root cellar', text: 'Three doors under the tree, marked with acorns: two, three and four. A voice like a hinge says: “How many rings has Rootholm?”', answer: { ask: 'Which door?', options: ['Two', 'Three', 'Four'], right: 1 }, then: 'Behind the door is a very small knight standing very straight. He has been guarding an empty shelf for a week because no one told him to stop. He asks if you are a tree. You say you will try.', wrong: 'The door opens on a wall. Something giggles in the plaster.', card: 'acorn' },
    feat: { name: 'Kith and kin', text: 'Beat Burr with a hand of five Rootbound cards.', vs: 'burr', level: 4, cond: { faction: 'root' }, card: 'yew' } },
  ossuary: { name: 'The Ossuary Sands', cell: 7, number: 1, faction: 'lost', people: ['imre', 'nahla'], keeper: 'nahla', near: ['lanternquay'],
    blurb: 'A desert with one very large skeleton in it, and a building that keeps the hours.', turned: 'The shadow on the great sundial has shifted by one hour. No one will admit to noticing.',
    tip: 'The last four cards of the match are stronger. Play your lighter cards first and keep the best two for dusk.',
    rules: { ...CH, dusk: true, vow: true }, board: ground({ 2: 'stone' }),
    testimony: 'One hour is missing from the book. One. I’ve checked every line, and it took me forty years. In the hour before it, there are nine Holds. In the hour after it, somebody has asked for them all to be counted again.',
    site: { id: 'clock', name: 'The stopped clock', text: 'A clock taller than you, with a kind face and no hands. A brass plate says: SET ME TO WHAT IS MISSING. There is a dial, from one to nine.', answer: { ask: 'Turn the dial to…', options: ['1', '2', '3', '4', '5', '6', '7', '8', '9'], right: 0 }, then: 'One hour. The clock lets out a breath it has been holding for three hundred years, and hands you its card with the air of someone passing on a responsibility.', wrong: 'The clock looks at you with infinite patience. Perhaps someone here keeps a book of hours.', card: 'clock', after: 'nahla' },
    feat: { name: 'To the minute', text: 'Beat Nahla by seven cards to three, or better.', vs: 'nahla', level: 3, cond: { margin: 7 }, shards: 220 } },
  hollowmere: { name: 'Hollowmere', cell: 0, number: 4, faction: 'choir', people: ['bly', 'loris', 'wren2'], keeper: 'loris', near: ['rootholm'],
    blurb: 'Three spires and a great deal of water. Services are held at low tide, in boots.', turned: 'The bells have changed key. It is subtle, and everyone is in a slightly better mood.',
    tip: 'Put each card on a cell of its own element, and remember that the elements move one cell clockwise after every second card.',
    rules: { ...CH, resonance: true, vow: true }, board: ground({ 1: 'tide', 7: 'tide', 3: 'ember', 5: 'lumen' }), keeperRules: { ...CH, resonance: true, drift: true, vow: true },
    testimony: 'There are four quarters under the water: the market, the school, the gardens and the gate. The gate faced inland, on to a road that doesn’t go anywhere now. Ysmere covered it so that nobody would ask where it used to go.',
    shop: { name: 'The Dry Shelf', keeper: 'bly', stock: ['eel', 'idol', 'pearlfry', 'crab', 'carp', 'maren', 'ferryman'] },
    site: { id: 'chapel', name: 'The flooded chapel', text: 'A bell-rope hangs into the water. Carved in the stone above it: RING FOR EVERY HOLD THAT STILL ANSWERS.', answer: { ask: 'How many times do you ring?', options: ['7', '8', '9', '10'], right: 1 }, then: 'Eight. The note goes down a long way, and from far below something answers it, a ninth time, very quietly. A card floats up.', wrong: 'The bell sulks. The water looks at you.', card: 'drownedbell' },
    feat: { name: 'Four-part harmony', text: 'Beat Loris in a match where you take two or more cards by chain.', vs: 'loris', level: 4, cond: { chain: 2 }, card: 'ysmere' } },
  gloamgate: { name: 'Gloamgate', cell: 8, number: 6, faction: 'lost', people: ['sable', 'osric'], keeper: 'osric', near: ['ossuary'],
    blurb: 'It has been late evening here for three hundred years. The coffee is superb.', turned: 'There is a thin bright line at the edge of the eclipse. People have started leaving their curtains open a crack.',
    tip: 'Low beats high under the eclipse. Build a hand of small numbers, not a strong one.',
    rules: { ...CH, eclipse: true, abilities: true, vow: true }, board: ground({}),
    testimony: 'There are six gates in our wall, and all six face out. You’d build it like that if there was something in the middle you wanted to look after. They hung the eclipse the same night. People think it was to hide a crime. I think it was so that somebody could sleep.',
    shop: { name: 'Lost Property', keeper: 'sable', stock: ['shade', 'key', 'sandclerk', 'mask', 'jackal', 'redacted', 'salamander'] },
    gauntlet: { id: 'under', name: 'The Under-Table', text: 'Three matches in a row, low beats high, no losses. Sable deals; the regulars play.', foes: ['imre', 'bly', 'sable'], card: 'ashkerah' },
    feat: { name: 'A light touch', text: 'Beat Osric with a hand weighing 6 or less.', vs: 'osric', level: 4, cond: { weight: 6 }, shards: 260 } },
  cairn: { name: 'Cairn Vigil', cell: 1, number: 9, faction: 'none', people: ['tacet', 'sorrel'], keeper: 'sorrel', near: ['hollowmere'],
    blurb: 'A monastery that keeps a record of everything, in the cold, where nothing spoils.', turned: 'Someone has dusted an empty shelf and put a chair in front of it.',
    tip: 'Sorrel plans for the cards you usually play. Bring some you have never shown here. A card set down on ice captures nothing.',
    rules: { ...CH, abilities: true }, board: ground({ 1: 'ice', 5: 'ice' }), keeperRules: { ...CH, abilities: true, veiled: true },
    testimony: 'Nine peaks, nine cairns. Nobody ever took one away, because nobody could face the climb. The Archive says there are eight Holds. The mountain says nine. I’m the Archivist, and I think the mountain’s right.',
    site: { id: 'stacks', name: 'The missing shelf', text: 'Between two books there is a gap exactly one card wide. The dust around it is the shape of a folded bird.', needsCard: 'papercrow', then: 'Paper Crow hops off your hand, shuffles into the gap, and unfolds. It is a title page. There is no title. Behind it, untouched, is a card with nothing on it at all. The crow refolds itself and refuses to discuss it.', wrong: 'Whatever belongs here, you are not carrying it.', card: 'blank' },
    feat: { name: 'Plainsong', text: 'Beat Sorrel using only cards without abilities.', vs: 'sorrel', level: 4, cond: { plain: true }, shards: 300 } },
  cindermarch: { name: 'Cindermarch', cell: 5, number: 7, faction: 'kiln', people: ['jonna', 'adaeze', 'wren3'], keeper: 'adaeze', near: ['gloamgate'],
    blurb: 'Seven furnaces, one volcano, and no working definition of “too hot”.', turned: 'The night shift has been humming. Nobody will say what the tune is. It smells, faintly, of oranges.',
    tip: 'Ember cards love the warm corners. In the second stage the middle burns down whatever sits in it, so take it late.',
    rules: { ...CH, abilities: true, resonance: true, vow: true, fuse: true }, board: ground({ 4: 'caldera', 0: 'ember', 8: 'ember' }),
    testimony: 'Seven furnaces. But the big flue’s far too wide for seven, and it pulls from the middle of the map. And we cast nine colossi that year. I’ve seen the bill. Somebody paid us for nine.',
    shop: { name: 'Seconds and Offcuts', keeper: 'jonna', stock: ['slag', 'kettleknight', 'whelp', 'toad', 'anvilsaint', 'mantis', 'colossus'] },
    site: { id: 'moulds', name: 'The mould store', text: 'Nine great racks. Eight are empty. In the ninth, asleep in the curve where a colossus’s hand should be, is something small that smells of bread.', choices: [{ label: 'Let it sleep', then: 'You sit with it a while. Eventually it wakes, sneezes a spark, and gets into your pocket as though that had been agreed.', card: 'whelp' }, { label: 'Wake it', then: 'It wakes, is outraged, and disappears up a flue. It leaves a small scorch in the shape of an opinion.' }] },
    feat: { name: 'Trial by fire', text: 'Beat Adaeze with a hand of five Kilnborn cards.', vs: 'adaeze', level: 4, cond: { faction: 'kiln' }, card: 'vael' } },
  skarnspire: { name: 'Skarnspire', cell: 2, number: 2, faction: 'storm', people: ['rook', 'isaura', 'wren4'], keeper: 'isaura', near: ['cairn', 'cindermarch'],
    blurb: 'Towers above the cloud, joined by rope bridges and a shared disregard for falling.', turned: 'Every weathercock in the city has swung to face the centre, and stopped.',
    tip: 'Five cards of one faction stand far taller than five good strangers up here. In the second stage the whole board turns after the third and sixth card, so aim for where your numbers will be.',
    rules: { ...CH, abilities: true, storm: true, kinship: true, vow: true }, board: ground({}),
    testimony: 'Two strikes. First you see it, then you hear it. Three hundred years ago there was a flash from the middle of the map, and I’m still waiting for the bang. I think it might be you.',
    site: { id: 'rail', name: 'The launching rail', text: 'A Spark Fledgling stands on the rail, looking down, making a noise like a kettle deciding.', choices: [{ label: 'Stand beside it', then: 'You both look at the drop. After a time it leans on your shoulder, and then it is asleep there, crackling faintly.', card: 'fledgling' }, { label: 'Give it a push', then: 'It flaps, falls, swears, and climbs all the way back up the tower to give you a look.' }] },
    feat: { name: 'Travelling light', text: 'Beat Isaura with a hand weighing 7 or less.', vs: 'isaura', level: 5, cond: { weight: 7 }, card: 'caelith' } },
  unwritten: { name: 'The Unwritten', cell: 4, number: 5, faction: 'none', people: [], keeper: null, near: [],
    blurb: 'The middle of the map. The paper goes quiet here.', rules: { ...CH, abilities: true, resonance: true, kinship: true, vow: true, fuse: true }, board: ground({ 4: 'lumen', 0: 'tide', 2: 'gale', 6: 'lumen', 8: 'umbra' }) },
};
for (const [id, p] of Object.entries(PLAYERS)) { PEOPLE[id] = p; if (p.hold !== 'unwritten') HOLDS[p.hold].people.push(id); }
for (const [id, t] of Object.entries(TALK)) Object.assign(PEOPLE[id], t, { turned: TURNED[id] }); // what they say lives in talk.js
export const HOLD_ORDER = ['hollowmere', 'cairn', 'skarnspire', 'rootholm', 'unwritten', 'cindermarch', 'lanternquay', 'ossuary', 'gloamgate'];

/** Story scenes: [speaker or null, line, plate]. A plate is a painting shown over the words, and stays until the next one. */
export const SCENES = {
  opening: [
    [null, 'The Ninefold has eight Holds. Everyone knows this. It is on the coins.', 'coin'],
    [null, 'You were left two things by someone whose name you can’t quite bring to mind: a hand of old cards, and a map drawn on a grid of nine squares. The middle one is blank.', 'legacy'],
    [null, 'The cards are called Vestiges. Each holds something the world has mostly forgotten. When two players set them down, the world leans toward whoever holds more of the board.', 'lean'],
    [null, 'Turn a Keeper’s board and the Hold turns with it. Earn the crests of all eight, and you will sit at the Grand Championship as one of the great players. That is why you are going. You may also find out what the paper is being so quiet about.', 'square']],
  afterThree: [[null, 'Three Holds have turned. On the road, a stranger in grey tips their hat to you and says, very pleasantly, “You could stop there, you know. Lots of people do.” When you look back there is nobody on the road, and you can’t remember the face.', 'grey'], ['wren1', 'You saw one too? Grey coat? That’s the Quiet Hand. My mum used to cross the street when she saw one. She’d never say why.']],
  allEight: [
    [null, 'The eighth Hold turns. On your map, eight squares are your colour. The middle one is still blank, but now it has edges.', 'edges'],
    ['wren4', 'That’s where they hold the Grand Championship. Every year, right in the middle of nothing, and nobody’s ever asked why. Eight crests gets you in. I’ve got mine, too. And listen, all the Keepers gave you a number, didn’t they? Write them down. Look at which ones are opposite each other.']],
  champion: [
    [null, 'The last card goes down. Someone starts to clap and then stops, because the clapping is coming back half a second late, as if there were a wall there with a much bigger crowd behind it.'],
    ['magpie4', 'That’s it! That’s the sound! That’s the final I couldn’t place. It was here. I won it HERE!'],
    ['ansel4', 'I took that from you. I remember doing it. I’m so sorry. I took it from everyone.'],
    ['wren5', 'You’re the Champion. You actually did it. So why’s everybody looking over there?'],
    [null, 'At the north side of the court, where there was nothing, there is a red door. It has a dial on it, from one to nine.', 'door']],
  gateRight: [
    [null, 'Five. The number that makes ten with itself.', 'door'],
    [null, 'Eight and two. Four and six. Three and seven. One and nine. Every Hold makes ten with the one across from it, and they all lean on the one in the middle. The Law of Ten has been drawn on the map the whole time.'],
    [null, 'The door opens. Inside, at a small table, someone has already put the kettle on.', 'kettle']],
  redactorWin: [
    ['redactor', 'Three hundred years ago the First Dealer came to settle an argument, and somebody bet the Ninth Hold on it. Our champion lost. By morning it would all have been gone, dear. Every street. Everyone who lived there.', 'struck'],
    ['redactor', 'But you can’t collect a debt if nobody remembers it. So I took a pen and I made us forget. All of us. I hid a whole city in a hole in the map, and I’ve been dusting round it ever since.'],
    ['redactor', 'And now you’ve remembered. So we owe it again. And the one we owe it to is standing just behind you.', 'behind']],
  ending: [[null, 'The Dealer lays down the pen in front of you. The square in the middle of the map is waiting. Outside, eight Holds are holding their breath.', 'pen'], [null, 'You could write the Ninth Hold back into the world, with everyone in it, and everything they will want to know. Or you could leave it in the quiet, safe, and yours, and take the Dealer’s chair so no one can ever stake a city again.']],
  endWrite: [
    [null, 'You write it back. It comes in all at once, like a sound arriving after the light: bridges, a bad theatre, a great many people in the middle of sentences.', 'city'],
    ['wren4', 'There’s a street. There’s a STREET. It smells of… oh. Oh, she wasn’t making it up.'],
    ['hesper', 'They’re all going to be furious with me. I can’t wait. I’d forgotten what they look like.'],
    [null, 'High over Skarnspire, someone who has been flying for three hundred years looks down, and begins, at last, to land.'],
    [null, 'The Ninefold has nine Holds. It will be on the coins by spring.', 'nine']],
  endHide: [
    [null, 'You put the pen down, and sit in the Dealer’s chair. It fits. The hat is a little large.', 'chair'],
    ['dealer', 'YOU WILL KEEP THE BETS SMALL. GOOD. I WAS NEVER ABLE TO.'],
    ['hesper', 'So there are two of us who know. I can’t tell you what a relief that is, dear. I’ve had nobody to talk to about it.'],
    ['wren4', 'You’re not telling me something. Fine. I’m coming back every week till you do. … Is that an orange?'],
    [null, 'The Ninefold has eight Holds. Everyone knows this. You smile when they say it, and deal another hand.', 'coin']],
};
export const SPOILS_BLOCK = new Set(['blank', 'dealer', 'ninth', 'orsolya', 'yew', 'ysmere', 'vael', 'caelith', 'ashkerah']);
export const PRICES = { common: 40, uncommon: 90, rare: 180 };

export const ACHIEVEMENTS = {
  beside: { of: 'echo', name: 'Beside yourself', text: 'Beat your own reflection at cards.' },
  first: { of: 'duelist', name: 'First hand', text: 'Win a match.' }, taught: { of: 'sandclerk', name: 'Every last sentence', text: 'Take all of the Archive Moth’s lessons.' }, million: { of: 'nightferry', name: 'A million relations', text: 'Write a million cards in the Book of Kin.' }, everyone: { of: 'ninth', name: 'Everybody there could be', text: 'Fill the Book of Kin.' }, ten: { of: 'acorn', name: 'The One and the Nine', text: 'Take a 9 with a 1.' }, chain3: { of: 'inkwell', name: 'Well-kept sentence', text: 'Take three or more cards in a single placement, at least one by chain.' }, deep: { of: 'eel', name: 'Running on', text: 'Reach a chain three links deep.' },
  heart: { of: 'hollowstag', name: 'By the heart', text: 'Win a level match by holding the centre.' }, sweep: { of: 'chandelier', name: 'Clean table', text: 'Win nine cards to one, or better.' }, humble: { of: 'mosshog', name: 'Common ground', text: 'Beat a level 4 opponent with an all-common hand.' }, evolve: { of: 'mask', name: 'A choice, kept', text: 'Take a card down one of its two paths.' },
  concord: { of: 'wickmoth', name: 'They know each other', text: 'Discover a Concord.' }, concordAll: { of: 'walkinglight', name: 'All the old friends', text: 'Discover every Concord.' }, master: { of: 'heron', name: 'Nothing left to teach it', text: 'Bring a card to the fifth rank.' }, kin: { of: 'ledgercat', name: 'It runs in the family', text: 'Hatch a child of two who share a Concord.' }, home: { of: 'snail', name: 'A place to be', text: 'Send a card to live in a region.' }, chose: { of: 'scales', name: 'It will remember', text: 'Decide something for a region.' }, guardian: { of: 'grove', name: 'One foot on the board', text: 'Win a Guardian Trial.' }, sign: { of: 'calmowl', name: 'Good eyes', text: 'Read a sign and win over whoever left it.' }, signs: { of: 'papercrow', name: 'Sixteen strangers', text: 'Win over everyone who leaves a sign.' }, hearths: { of: 'hearthhound', name: 'Every hearth', text: 'Have someone living in all eight regions at once.' }, named: { of: 'named', name: 'What shall I call you?', text: 'Give a card a name of your own.' }, bred: { of: 'fledgling', name: 'Something new', text: 'Hatch a card of your own.' }, woken: { of: 'voltsteed', name: 'Exactly ten', text: 'Hatch a card whose ability woke.' }, line: { of: 'yew', name: 'Grandparent', text: 'Hatch a child of a child.' }, blood: { of: 'sphinx', name: 'Four roads in one', text: 'Hatch a card with four homes in its blood.' }, half: { of: 'bookmoth', name: 'Half remembered', text: 'Own 50 different Vestiges.' }, survive5: { of: 'colossus', name: 'Still here', text: 'Win 5 in a row in Survival.' }, cup: { of: 'lampling', name: 'Nine Lamps', text: 'Win the Nine Lamps Cup.' }, puzzle10: { of: 'key', name: 'Fine print', text: 'Solve 10 puzzles.' }, wren: { of: 'swift', name: 'All right. You’re better.', text: 'Beat Wren at every meeting.' }, champion: { of: 'oakmarshal', name: 'Champion of the Ninefold', text: 'Win the Grand Championship.' }, end: { of: 'dealer', name: 'On the coins by spring', text: 'Finish the story.' }, gilt: { of: 'blank', name: 'Worn at the corners', text: 'Win 12 matches with one card.' }, rosette: { of: 'kitefox', name: 'Best in show', text: 'Win a rosette with a card you bred.' },
};
/** The story so far, to look back on: [scene, its name, its plate]. */
export const TALES = [['opening', 'What you were left', 'legacy'], ['afterThree', 'The stranger in grey', 'grey'], ['allEight', 'The ninth square', 'edges'], ['champion', 'The red door', 'door'], ['gateRight', 'Five', 'kettle'], ['redactorWin', 'What was struck out', 'struck'], ['ending', 'The pen', 'pen'], ['endWrite', 'Nine Holds', 'city'], ['endHide', 'The Dealer’s chair', 'chair']];

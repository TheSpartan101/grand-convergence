// The Ninefold. The map is itself a 3x3 board; each Hold sits in the cell given by `cell`.
// `number` is each Hold's count. Opposite Holds always make ten, and the missing centre is the only
// number that makes ten with itself. That is the main mystery; testimonies each give up one number.
import { PLAYERS } from './folk.js';
const TEN = { converge: true }, CH = { converge: true, chain: true, concord: true };
const ground = (o, walls = []) => ({ cells: Array.from({ length: 9 }, (_, i) => o[i] || null), walls });
export const START_HAND = ['wickmoth', 'tollgull', 'mosshog', 'kitefox', 'toad'];
export const START_CARDS = [...START_HAND, 'crab', 'mask'];

export const PEOPLE = {
  // --- Lanternquay
  pim: { name: 'Pim Oster', title: 'Dock runner', style: 'aggressive', level: 1, hands: [['ferryman', 'ledgercat', 'tollgull', 'crab', 'belljelly']],
    intro: 'You’ve got cards! Real ones! Nobody my age has real ones. Well. I have five. Sit down, sit down, before Corvane sees us.', again: 'Again? Good. I’ve been practising on my sister. She cries less now.',
    lose: 'Oh, that’s how you do it. You put the big number next to the little number. I kept doing it the kind way.', win: 'HA! Sorry. Ha, though.', gossip: 'Eight piers in this harbour. Count them yourself, everyone does. Corvane gets funny if you ask what happened to the ninth.' },
  hesper: { name: 'Hesper Vane', title: 'Keeps the Salted Ledger', style: 'balanced', level: 2, hands: [['ledgercat', 'heron', 'ferryman', 'lampling', 'wickmoth']],
    intro: 'You’ll be wanting to buy something, or to sit down. I prefer people who sit down. Shall we?', again: 'I had the kettle on for you. Deal.',
    lose: 'Lovely. You think before you put things down. It is a rarer habit than you would hope.', win: 'Never mind, dear. The board forgets faster than people do.', gossip: 'Old cards? I buy them, I sell them, I look after them. Some things are better off looked after than looked at.' },
  corvane: { name: 'Harbourmaster Corvane', title: 'Keeper of Lanternquay', style: 'defensive', level: 2, keeper: true, hands: [['heron', 'tollgull', 'duelist', 'ferryman', 'wickmoth']],
    intro: 'A Keeper holds a Hold by holding a board. That is the whole of the law. There is one more thing you should know before you sit: two sides that make ten will turn, whatever their size. I have seen a One take a Nine. I have been the Nine.', again: 'The lamps are lit. Sit.',
    lose: 'So. The harbour turns to you. I would call it a loss, but a harbour is only a place for things to leave from.', win: 'You were watching the big numbers. Everyone watches the big numbers.', gossip: 'I light eight lamps every night. My grandmother lit eight. Her hands always moved as if there were one more.' },
  wren1: { name: 'Wren Castellane', title: 'Rival', style: 'aggressive', level: 2, hands: [['cinderhare', 'swift', 'papercrow', 'kitefox', 'mask']], needs: { beat: 'pim' },
    intro: 'You beat Pim. Everyone beats Pim. I’m Wren. I’m going to turn all eight Holds before the year is out, and I don’t mind telling you, because you won’t be in the way.', again: 'Oh, it’s you. In the way.',
    lose: 'No. No, I had that. You got lucky. Keep walking and get lucky somewhere I can see it.', win: 'See? Quick hands. You think too long. The board can smell it.', gossip: 'My mother dealt cards for a living. She always dealt nine hands to eight people. I used to think she couldn’t count.' },
  // --- Rootholm
  tamsin: { name: 'Tamsin Reed', title: 'Hedge doctor', style: 'opportunist', level: 2, hands: [['capsentinel', 'beetle', 'mosshog', 'acorn', 'weaver']],
    intro: 'Mind the ring of mushrooms. No, the other ring. Right: watch the brambles on the board too. Cards can’t fight through a hedge. It’s the only medicine I know that always works.', again: 'What seems to be the trouble? Losing? I can treat that.',
    lose: 'Healthy. Very healthy. I’m a bit annoyed.', win: 'Take two days’ rest and come back.', gossip: 'Leave a card beside its own kind and it stands taller. People, too. That’s Kinship. Burr will bore you about it.' },
  burr: { name: 'Elder Burr', title: 'Keeper of Rootholm', style: 'defensive', level: 3, keeper: true, hands: [['burrowking', 'mosshog', 'antlershrine', 'grove', 'beetle']],
    intro: 'Hm? Oh. I was listening to the roots. There’s one that goes down and in, toward the middle of everything, and stops. Cut clean. Never mind. Sit where the moss is thin.', again: 'You’ve grown. No, I mean it. Half an inch.',
    lose: 'There. The wood leans to you now. Don’t lean back too hard; it’s been leaning a long time.', win: 'You planted in a hurry. It shows by the third card.', gossip: 'Grandmother Yew says there was an oath made to her before she was a tree. I said, who swears an oath to an acorn? She said: another acorn. Name your cell before you play here. We still take vows seriously.' },
  gardener: { name: 'The Gardener', title: 'Wears a face that isn’t theirs', style: 'planner', level: 4, needs: { evolved: 'acorn' }, secret: true, hands: [['hollowstag', 'weaver', 'blightsquire', 'capsentinel', 'antlershrine']],
    intro: 'You chose for the Squire. I felt it. Every tree in the wood felt it. I tend what is left over when people choose. Show me your hands.', again: 'Something you decided has flowered. Come and see.',
    lose: 'Pruned. Good. Things grow back in the direction of the cut.', win: 'Compost.', gossip: 'The Quiet Hand sends people to pull up memories by the root. I let them think they got it all.' },
  // --- Ossuary
  imre: { name: 'Dr. Imre Salt', title: 'Archaeologist, disputed', style: 'planner', level: 3, hands: [['sandclerk', 'idol', 'key', 'jackal', 'mosshog']],
    intro: 'Don’t step there, that’s a rib. Or there, also a rib. It’s all one rib, really. Do you play? The dig is suspended until somebody finds the missing hour, and I am losing my mind.', again: 'Marvellous. A living person.',
    lose: 'I’ll note that down. “Defeated by visitor. Visitor insufferable.” No, I’ll take out insufferable.', win: 'Aha! And that is why one does not rush a dig.', gossip: 'Watch the last four cards of any match here. Dusk makes them strong. Hold something back for it.' },
  nahla: { name: 'Scribe Nahla of the Hours', title: 'Keeper of the Ossuary', style: 'planner', level: 3, keeper: true, hands: [['clock', 'sandclerk', 'redacted', 'key', 'jackal']],
    intro: 'Every hour that has happened is written in this building. I can tell you what you were doing in all of them but one, and in that one I cannot tell you what anyone was doing. Begin.', again: 'You are four minutes late. Begin.',
    lose: 'It is entered. In ink. The Sands are yours, and it is eleven minutes past six.', win: 'You spent your strength at noon. The match was at dusk.', gossip: 'When a number is taken by the Law of Ten, it does not merely turn. It strikes onward. A good chain is simply a well-kept sentence.' },
  // --- Hollowmere
  bly: { name: 'Cantor Bly', title: 'Sings for the ferry', style: 'elemental', level: 3, hands: [['belljelly', 'eel', 'carp', 'pearlfry', 'crab']],
    intro: 'Welcome-to-Hol-low-mere, sorry, force of habit. The water plays favourites here. Put a Tide card on a Tide cell and it stands taller; put an Ember one there and it sulks. You’ll hear it.', again: 'From the top?',
    lose: 'Oh, that was a lovely phrase in the middle. I’d have gone up a third at the end.', win: 'And… rest.', gossip: 'There’s a big bell down there and a little bell on a boat in Lanternquay, and I swear to you they’re in tune.' },
  loris: { name: 'Abbess Loris', title: 'Keeper of Hollowmere', style: 'elemental', level: 3, keeper: true, hands: [['maren', 'drownedbell', 'eel', 'idol', 'carp'], ['maren', 'nautilus', 'eel', 'belljelly', 'carp']],
    intro: 'This city was not drowned. It asked to be covered. There is a difference, and I have spent my life keeping it. Sit down; you may leave your shoes on, they are ruined already.', again: 'The tide said you would come. The tide says that every day. Still.',
    lose: 'Then hold it gently. It is mostly water, and all of it is listening.', win: 'You pushed. Water does not mind being pushed. That is how it wins.', gossip: 'Ysmere drowned four quarters of this town in one night, and not a single person was lost. Ask yourself what else she was covering.' },
  wren2: { name: 'Wren Castellane', title: 'Rival', style: 'aggressive', level: 3, needs: { holds: 2 }, hands: [['cinderhare', 'mantis', 'papercrow', 'fledgling', 'swift']],
    intro: 'Two Holds. Fine. I have two as well. I had two first. Did they tell you about the ninth one? Nobody will say it. They all just… stop talking, like they’ve put their foot on a stair that isn’t there.', again: 'Best of however many it takes.',
    lose: 'Stop being good at this for one minute so I can think.', win: 'That’s one back. I’m keeping count. Somebody should.', gossip: 'My mother’s cards had a city on the back. I asked her which one. She turned the card over and looked at it for a really long time.' },
  // --- Gloamgate
  sable: { name: 'Madame Sable', title: 'Runs the Under-Table', style: 'opportunist', level: 4, hands: [['mask', 'papercrow', 'shade', 'forgotten', 'salamander']],
    intro: 'Darling. Up there they play for Holds. Down here we play upside down, because the eclipse says so: low beats high. Do try to forget everything you know. Everyone here has.', again: 'Back under the table. I knew you had it in you.',
    lose: 'How delicious. I shall tell everyone it was close.', win: 'You brought your biggest cards to an eclipse. Sweet thing.', gossip: 'Win three in a row at my table without a loss and I’ll show you the door that opened twice. Nobody asks why twice.' },
  osric: { name: 'Osric Thule', title: 'Keeper of Gloamgate', style: 'opportunist', level: 4, keeper: true, hands: [['eclipse', 'mask', 'redacted', 'shade', 'jackal'], ['eclipse', 'forgotten', 'mask', 'key', 'sandclerk']],
    intro: 'The sun has been behind that for three hundred years. People assume it is a curse. It is a curtain. I am the one who holds the cord, and I would rather not be asked what it is in front of.', again: 'Close the door. You’re letting the light in.',
    lose: 'Then you hold the cord. Pull it if you like. I never had the nerve.', win: 'In the dark, small things are safe. That is all this place has ever been for.', gossip: 'The Quiet Hand are not villains. I knew one. She was kind. She was the kindest person I ever saw do something unforgivable.' },
  // --- Cairn Vigil
  tacet: { name: 'Brother Tacet', title: 'Under a vow of silence', style: 'defensive', level: 3, hands: [['cloudram', 'calmowl', 'idol', 'cartographer', 'named']],
    intro: '(He gestures at the board, at the ice on it, and shakes his head slowly. A card set down on ice captures nothing. Then he smiles and offers you half a biscuit.)', again: '(He is already dealing. There is a biscuit on your side of the table.)',
    lose: '(He applauds without making a sound. It is extremely moving.)', win: '(He pats your shoulder. He takes back the biscuit.)', gossip: '(He holds up nine fingers. He looks at them for a while, and folds one down, and seems sad.)' },
  sorrel: { name: 'Archivist Sorrel', title: 'Keeper of Cairn Vigil', style: 'planner', level: 4, keeper: true, adaptive: true, hands: [['cartographer', 'redacted', 'nautilus', 'calmowl', 'papercrow'], ['nautilus', 'drownedbell', 'cloudram', 'cartographer', 'idol'], ['clock', 'redacted', 'nautilus', 'cloudram', 'papercrow']],
    intro: 'I have read every match you have played. That is my job. So we will play with our hands veiled, which is only fair: I know your habits, and you do not know mine.', again: 'I have updated your file.',
    lose: 'Then I will tell you what I was told not to. Someone has been through my shelves with a very sharp pen. The cuts are three hundred years old, and last week there was a fresh one.', win: 'You led with the card you always lead with.', gossip: 'I remember the cards you have shown me. Bring something I have not seen.' },
  // --- Cindermarch
  jonna: { name: 'Jonna Flint', title: 'Journeyman smith', style: 'aggressive', level: 4, hands: [['slag', 'colossus', 'kettleknight', 'anvilsaint', 'whelp']],
    intro: 'See the middle of the board? That’s a caldera. Anything you set there cooks down, one off every side, every turn. But hold the middle at five-all and you’ve won. So. How brave are you?', again: 'Pull up an anvil.',
    lose: 'Good clean strike. I felt that in my teeth.', win: 'Hot, wasn’t it?', gossip: 'In the mould store there’s racks for the colossi. Eight colossi. Go and count the racks.' },
  adaeze: { name: 'Forgemistress Adaeze Kohl', title: 'Keeper of Cindermarch', style: 'aggressive', level: 4, keeper: true, hands: [['colossus', 'anvilsaint', 'cinderhare', 'mantis', 'kilnwarden'], ['colossus', 'pyredrake', 'toad', 'slag', 'anvilsaint']],
    stages: [{ name: 'The first heating', hand: 0, board: ground({ 0: 'ember', 8: 'ember' }) }, { name: 'The second heating', hand: 1, line: 'Good. That was the first heating. Anyone can stand up to one. Now we light the middle.' }],
    intro: 'I do not hold this Hold because I am clever. I hold it because when I hit something it stays hit. You may take that as advice or as a warning. I find it works as both.', again: 'You came back. Good. Metal wants the second heating.',
    lose: 'Well struck. The March is yours. Feed the furnaces; they get lonely.', win: 'You flinched at the fourth card. I heard it.', gossip: 'Vael burned the sun’s name out of the sky so nobody could call it. I have always thought that was a strange sort of crime. Protective.' },
  wren3: { name: 'Wren Castellane', title: 'Rival', style: 'planner', level: 4, needs: { holds: 5 }, hands: [['pyredrake', 'mantis', 'voltsteed', 'swift', 'cinderhare']],
    intro: 'I went to Cairn and looked up my mother. There’s a page for everyone. Hers has a square cut out of it where it should say where she was born. So I’m not racing you any more. I’m just… going to the same place, faster.', again: 'Come on. I think better when I’m losing. Don’t tell anyone.',
    lose: 'All right. You’re better. I said it once and I’ll deny it. When you get to the middle, don’t go in without me knowing.', win: 'Ha! Okay. I needed that.', gossip: 'She used to hum something about a street that smelled of oranges. There’s no such street. I’ve looked. I’ve looked in all eight.' },
  // --- Skarnspire
  rook: { name: 'Captain Rook Ferrant', title: 'Sky courier', style: 'opportunist', level: 4, hands: [['weathercock', 'swift', 'skywhale', 'fledgling', 'drummer']],
    intro: 'Hold on to the table. After the third card and again after the sixth, the whole board turns a quarter. Every card, clockwise. Plan for where your numbers are going to be, not where they are.', again: 'Wind’s up. Sit down before you don’t.',
    lose: 'Smooth landing. I’d fly with you.', win: 'You forgot the turn. Everyone forgets the turn. I once forgot the turn over open sea.', gossip: 'Every weathercock in the Ninefold points at the middle of the map. I flew there once. The compass went round twice and the clouds were the colour of paper.' },
  isaura: { name: 'Wheelwarden Isaura', title: 'Keeper of Skarnspire', style: 'planner', level: 5, keeper: true, hands: [['stormwheel', 'voltsteed', 'drummer', 'weathercock', 'swift'], ['stormwheel', 'roc', 'skywhale', 'kitefox', 'drummer']],
    stages: [{ name: 'The light', hand: 1, rules: { converge: true, chain: true, concord: true, abilities: true, kinship: true, vow: true } }, { name: 'The sound', hand: 0, level: 4, line: 'That was the light. You were quick. Now the wind comes up, and the whole board turns under your hands. This is the sound.' }],
    intro: 'Two strikes. That is what a storm is: the light, and then the sound. Between them is the only time anyone has ever had to think. I have made a career of that gap. Sit.', again: 'I heard you coming. Then I saw you. You are doing it backwards.',
    lose: 'Ah. There it is. I have waited for that sound for forty years. The Wheel is yours, and so, I think, is the middle of the map.', win: 'You saw the light. You did not wait for the sound.', gossip: 'Caelith has been in the air for three hundred years. We send up food on kites. She sends down one word, always the same: “Is it back?”' },
  wren4: { name: 'Wren Castellane', title: 'Rival, and possibly friend', style: 'planner', level: 5, needs: { holds: 7 }, hands: [['voltsteed', 'colossus', 'mantis', 'papercrow', 'swift']],
    intro: 'Last one before the end. No jokes. If you can’t get past me at my best you’ve no business walking into a hole in the world. And if you can, then take this with you: I hope it’s real. I hope there’s a street.', again: 'Once more. For the hands.',
    lose: 'Good. Go. I’ll be right here at the edge, being furious if you die.', win: 'Not yet, then. Again. I’ve got all day. I’ve got nowhere I’m from.', gossip: 'If you get in there and there’s oranges, bring me one.' },
  // --- The Unwritten
  redactor: { name: 'Hesper Vane', title: 'First of the Quiet Hand', style: 'planner', level: 5, keeper: false, hands: [['orsolya', 'redacted', 'walkinglight', 'ledgercat', 'wickmoth']],
    intro: 'I did hope it would be you, and I did hope you would not come. Sit down, dear. You will be angry in a moment, and it is easier sitting.', again: 'You are very stubborn. I was, too.',
    lose: 'Then you must meet the one we owe. I am so tired of being the only person who misses it.', win: 'Go home. Forget this. I can help with that.', gossip: '' },
  dealer: { name: 'The First Dealer', title: 'Holds your own cards', style: 'planner', level: 5, mirror: true, hands: [['dealer', 'eclipse', 'stormwheel', 'idol'], []],
    intro: 'NINE HOLDS WERE STAKED AND ONE WAS LOST. THEN NOBODY COULD TELL ME WHICH. I HAVE BEEN VERY PATIENT. I SHALL PLAY THE CARDS YOU LOVE BEST. IT IS ONLY FAIR THAT THEY SHOULD GET TO CHOOSE.', again: 'THE STAKE STANDS.',
    lose: 'OH. YES. THAT IS HOW IT SHOULD HAVE GONE THE FIRST TIME. THE DEBT IS PAID. WHAT WOULD YOU LIKE WRITTEN IN THE SPACE?', win: 'NOT YET. I DO NOT MIND. I HAVE HELD THIS HAND FOR THREE HUNDRED YEARS.', gossip: '' },
};

export const HOLDS = {
  lanternquay: { name: 'Lanternquay', cell: 6, number: 8, faction: 'lantern', people: ['pim', 'hesper', 'wren1', 'corvane'], keeper: 'corvane', open: true,
    blurb: 'A harbour city of lamps and ledgers. The sea is excellent for business and never answers questions.', turned: 'The lamps along the harbour have been turned to face the hills. People say it was always like that.',
    tip: 'Corvane’s big numbers fall to anything that makes ten with them. A 2 beats an 8, a 3 beats a 7. Keep a low card for his high side.',
    rules: { }, board: ground({}), keeperRules: TEN,
    testimony: 'Eight piers, eight lamps, eight bells. But the harbour wall was built with nine steps down to the water, and the last one leads to a pier that nobody took away. It simply is not there.',
    shop: { name: 'The Salted Ledger', keeper: 'hesper', stock: ['belljelly', 'ferryman', 'lampling', 'papercrow', 'heron', 'cinderhare', 'walkinglight'] },
    site: { id: 'lamp', name: 'The unlit lamp', text: 'At the end of the eighth pier is an iron lamp-post with nothing on it. Something small and bright is watching you from a drain.', choices: [{ label: 'Hold still', then: 'A Lampling climbs your sleeve, inspects your cards, and gets into the lamp as if it had been waiting for an excuse. A moth arrives almost at once. The two of them look at each other for a long time.', card: 'lampling' }, { label: 'Reach for it', then: 'It bolts into the drain and glares. Perhaps with a slower hand.' }] },
    feat: { name: 'One small light', text: 'Beat Corvane using only common cards.', vs: 'corvane', level: 3, cond: { rarity: 'common' }, card: 'orsolya' } },
  rootholm: { name: 'Rootholm', cell: 3, number: 3, faction: 'root', people: ['tamsin', 'burr', 'gardener'], keeper: 'burr', near: ['lanternquay'],
    blurb: 'A town grown rather than built, inside and around a tree that was old when the maps were young.', turned: 'The paths have moved overnight so that they lead to wherever you are standing.',
    tip: 'Cards of one faction standing side by side grow stronger here. Bring several from the same family, and use the brambles to guard a weak side.',
    rules: { ...TEN, kinship: true, concord: true, vow: true }, board: ground({}, [[0, 1], [7, 8]]),
    testimony: 'We are three rings: the bark, the wood, the heart. There was a root that ran from our heart to another. When it was cut we wept sap for a year, and could not remember what we were crying about.',
    site: { id: 'cellar', name: 'The root cellar', text: 'Three doors under the tree, marked with acorns: two, three and four. A voice like a hinge says: “How many rings has Rootholm?”', answer: { ask: 'Which door?', options: ['Two', 'Three', 'Four'], right: 1 }, then: 'Behind the door is a very small knight standing very straight. He has been guarding an empty shelf for a week because no one told him to stop. He asks if you are a tree. You say you will try.', wrong: 'The door opens on a wall. Something giggles in the plaster.', card: 'acorn' },
    feat: { name: 'Kith and kin', text: 'Beat Burr with a hand of five Rootbound cards.', vs: 'burr', level: 4, cond: { faction: 'root' }, card: 'yew' } },
  ossuary: { name: 'The Ossuary Sands', cell: 7, number: 1, faction: 'lost', people: ['imre', 'nahla'], keeper: 'nahla', near: ['lanternquay'],
    blurb: 'A desert with one very large skeleton in it, and a building that keeps the hours.', turned: 'The shadow on the great sundial has shifted by one hour. No one will admit to noticing.',
    tip: 'The last four cards of the match are stronger. Play your lighter cards first and keep the best two for dusk.',
    rules: { ...CH, dusk: true, vow: true }, board: ground({ 2: 'stone' }),
    testimony: 'One hour is missing from the book. One. I have checked every line for forty years. In the hour before it, the Ninefold had nine Holds. In the hour after it, the census-takers were asked to count again.',
    site: { id: 'clock', name: 'The stopped clock', text: 'A clock taller than you, with a kind face and no hands. A brass plate says: SET ME TO WHAT IS MISSING. There is a dial, from one to nine.', answer: { ask: 'Turn the dial to…', options: ['1', '2', '3', '4', '5', '6', '7', '8', '9'], right: 0 }, then: 'One hour. The clock lets out a breath it has been holding for three hundred years, and hands you its card with the air of someone passing on a responsibility.', wrong: 'The clock looks at you with infinite patience. Perhaps someone here keeps a book of hours.', card: 'clock', after: 'nahla' },
    feat: { name: 'To the minute', text: 'Beat Nahla by seven cards to three, or better.', vs: 'nahla', level: 3, cond: { margin: 7 }, shards: 220 } },
  hollowmere: { name: 'Hollowmere', cell: 0, number: 4, faction: 'choir', people: ['bly', 'loris', 'wren2'], keeper: 'loris', near: ['rootholm'],
    blurb: 'Three spires and a great deal of water. Services are held at low tide, in boots.', turned: 'The bells have changed key. It is subtle, and everyone is in a slightly better mood.',
    tip: 'Put each card on a cell of its own element, and remember that the elements move one cell clockwise after every second card.',
    rules: { ...CH, resonance: true, vow: true }, board: ground({ 1: 'tide', 7: 'tide', 3: 'ember', 5: 'lumen' }), keeperRules: { ...CH, resonance: true, drift: true, vow: true },
    testimony: 'Four quarters lie under the water: the market, the school, the gardens, the gate. The gate faced inland, down a road with no other end. Ysmere covered it so that nobody would ask where it used to go.',
    shop: { name: 'The Dry Shelf', keeper: 'bly', stock: ['eel', 'idol', 'pearlfry', 'crab', 'carp', 'maren', 'ferryman'] },
    site: { id: 'chapel', name: 'The flooded chapel', text: 'A bell-rope hangs into the water. Carved in the stone above it: RING FOR EVERY HOLD THAT STILL ANSWERS.', answer: { ask: 'How many times do you ring?', options: ['7', '8', '9', '10'], right: 1 }, then: 'Eight. The note goes down a long way, and from far below something answers it, a ninth time, very quietly. A card floats up.', wrong: 'The bell sulks. The water looks at you.', card: 'drownedbell' },
    feat: { name: 'Four-part harmony', text: 'Beat Loris in a match where you take two or more cards by chain.', vs: 'loris', level: 4, cond: { chain: 2 }, card: 'ysmere' } },
  gloamgate: { name: 'Gloamgate', cell: 8, number: 6, faction: 'lost', people: ['sable', 'osric'], keeper: 'osric', near: ['ossuary'],
    blurb: 'It has been late evening here for three hundred years. The coffee is superb.', turned: 'There is a thin bright line at the edge of the eclipse. People have started leaving their curtains open a crack.',
    tip: 'Low beats high under the eclipse. Build a hand of small numbers, not a strong one.',
    rules: { ...CH, eclipse: true, abilities: true, vow: true }, board: ground({}),
    testimony: 'Six gates in the wall, and all six face outward. A city with something in the middle to guard. The eclipse was hung the same night. You do not draw a curtain over a crime. You draw it over someone sleeping.',
    shop: { name: 'Lost Property', keeper: 'sable', stock: ['shade', 'key', 'sandclerk', 'mask', 'jackal', 'redacted', 'salamander'] },
    gauntlet: { id: 'under', name: 'The Under-Table', text: 'Three matches in a row, low beats high, no losses. Sable deals; the regulars play.', foes: ['imre', 'bly', 'sable'], card: 'ashkerah' },
    feat: { name: 'A light touch', text: 'Beat Osric with a hand weighing 6 or less.', vs: 'osric', level: 4, cond: { weight: 6 }, shards: 260 } },
  cairn: { name: 'Cairn Vigil', cell: 1, number: 9, faction: 'none', people: ['tacet', 'sorrel'], keeper: 'sorrel', near: ['hollowmere'],
    blurb: 'A monastery that keeps a record of everything, in the cold, where nothing spoils.', turned: 'Someone has dusted an empty shelf and put a chair in front of it.',
    tip: 'Sorrel plans for the cards you usually play. Bring some you have never shown here. A card set down on ice captures nothing.',
    rules: { ...CH, abilities: true }, board: ground({ 1: 'ice', 5: 'ice' }), keeperRules: { ...CH, abilities: true, veiled: true },
    testimony: 'Nine peaks, nine cairns. We never lost count, because nobody thought to come up here and take a stone away. The Archive says eight Holds. The mountain says nine. I have begun to believe the mountain.',
    site: { id: 'stacks', name: 'The missing shelf', text: 'Between two books there is a gap exactly one card wide. The dust around it is the shape of a folded bird.', needsCard: 'papercrow', then: 'Paper Crow hops off your hand, shuffles into the gap, and unfolds. It is a title page. There is no title. Behind it, untouched, is a card with nothing on it at all. The crow refolds itself and refuses to discuss it.', wrong: 'Whatever belongs here, you are not carrying it.', card: 'blank' },
    feat: { name: 'Plainsong', text: 'Beat Sorrel using only cards without abilities.', vs: 'sorrel', level: 4, cond: { plain: true }, shards: 300 } },
  cindermarch: { name: 'Cindermarch', cell: 5, number: 7, faction: 'kiln', people: ['jonna', 'adaeze', 'wren3'], keeper: 'adaeze', near: ['gloamgate'],
    blurb: 'Seven furnaces, one volcano, and no working definition of “too hot”.', turned: 'The night shift has been humming. Nobody will say what the tune is. It smells, faintly, of oranges.',
    tip: 'Ember cards love the warm corners. In the second stage the middle burns down whatever sits in it, so take it late.',
    rules: { ...CH, abilities: true, resonance: true, vow: true, fuse: true }, board: ground({ 4: 'caldera', 0: 'ember', 8: 'ember' }),
    testimony: 'Seven furnaces. But the great flue was cut to draw for more than seven, and it draws from the middle of the map. We cast nine colossi. I have the bill. We were paid for nine.',
    shop: { name: 'Seconds and Offcuts', keeper: 'jonna', stock: ['slag', 'kettleknight', 'whelp', 'toad', 'anvilsaint', 'mantis', 'colossus'] },
    site: { id: 'moulds', name: 'The mould store', text: 'Nine great racks. Eight are empty. In the ninth, asleep in the curve where a colossus’s hand should be, is something small that smells of bread.', choices: [{ label: 'Let it sleep', then: 'You sit with it a while. Eventually it wakes, sneezes a spark, and gets into your pocket as though that had been agreed.', card: 'whelp' }, { label: 'Wake it', then: 'It wakes, is outraged, and disappears up a flue. It leaves a small scorch in the shape of an opinion.' }] },
    feat: { name: 'Trial by fire', text: 'Beat Adaeze with a hand of five Kilnborn cards.', vs: 'adaeze', level: 4, cond: { faction: 'kiln' }, card: 'vael' } },
  skarnspire: { name: 'Skarnspire', cell: 2, number: 2, faction: 'storm', people: ['rook', 'isaura', 'wren4'], keeper: 'isaura', near: ['cairn', 'cindermarch'],
    blurb: 'Towers above the cloud, joined by rope bridges and a shared disregard for falling.', turned: 'Every weathercock in the city has swung to face the centre, and stopped.',
    tip: 'Five cards of one faction stand far taller than five good strangers up here. In the second stage the whole board turns after the third and sixth card, so aim for where your numbers will be.',
    rules: { ...CH, abilities: true, storm: true, kinship: true, vow: true }, board: ground({}),
    testimony: 'Two strikes: light, then sound. Three hundred years ago the light came from the middle of the map. We are still waiting for the sound. I believe that you may be it.',
    site: { id: 'rail', name: 'The launching rail', text: 'A Spark Fledgling stands on the rail, looking down, making a noise like a kettle deciding.', choices: [{ label: 'Stand beside it', then: 'You both look at the drop. After a time it leans on your shoulder, and then it is asleep there, crackling faintly.', card: 'fledgling' }, { label: 'Give it a push', then: 'It flaps, falls, swears, and climbs all the way back up the tower to give you a look.' }] },
    feat: { name: 'Travelling light', text: 'Beat Isaura with a hand weighing 7 or less.', vs: 'isaura', level: 5, cond: { weight: 7 }, card: 'caelith' } },
  unwritten: { name: 'The Unwritten', cell: 4, number: 5, faction: 'none', people: [], keeper: null, near: [],
    blurb: 'The middle of the map. The paper goes quiet here.', rules: { ...CH, abilities: true, resonance: true, kinship: true, vow: true, fuse: true }, board: ground({ 4: 'lumen', 0: 'tide', 2: 'gale', 6: 'lumen', 8: 'umbra' }) },
};
for (const [id, p] of Object.entries(PLAYERS)) { PEOPLE[id] = p; if (p.hold !== 'unwritten') HOLDS[p.hold].people.push(id); }
export const HOLD_ORDER = ['hollowmere', 'cairn', 'skarnspire', 'rootholm', 'unwritten', 'cindermarch', 'lanternquay', 'ossuary', 'gloamgate'];

/** Story scenes: [speaker or null, line, plate]. A plate is a painting shown over the words, and stays until the next one. */
export const SCENES = {
  opening: [
    [null, 'The Ninefold has eight Holds. Everyone knows this. It is on the coins.', 'coin'],
    [null, 'You were left two things by someone whose name you can’t quite bring to mind: a hand of old cards, and a map drawn on a grid of nine squares. The middle one is blank.', 'legacy'],
    [null, 'The cards are called Vestiges. Each holds something the world has mostly forgotten. When two players set them down, the world leans toward whoever holds more of the board.', 'lean'],
    [null, 'Turn a Keeper’s board and the Hold turns with it. Earn the crests of all eight, and you will sit at the Grand Championship as one of the great players. That is why you are going. You may also find out what the paper is being so quiet about.', 'square']],
  afterThree: [[null, 'Three Holds have turned. On the road, a stranger in grey tips their hat and says, very pleasantly, “You might stop there. A lot of people do.” When you look back the road is empty, and you can’t remember the face.', 'grey'], ['wren1', 'You saw one too? Grey coat? That’s the Quiet Hand. My mother used to cross the street.']],
  allEight: [
    [null, 'The eighth Hold turns. On your map, eight squares are your colour. The middle one is still blank, but now it has edges.', 'edges'],
    ['wren4', 'That’s where they hold the Grand Championship. Every year, in the middle of nothing, and nobody’s ever asked why. Eight crests gets you a seat. Me too. And listen, every Keeper gave you a number, didn’t they? Hang on to those. Look at what’s opposite what.']],
  champion: [
    [null, 'The last card goes down and the whole court breathes out. Someone starts to clap and then stops, puzzled, because the applause is coming back a half-second late. As if from the far side of a wall. As if from a much larger crowd.'],
    ['magpie4', 'That’s it. That’s the sound. That’s the final I could never account for. I won it HERE.'],
    ['ansel4', 'I took that from you. I remember now. I’m so sorry. I took it from everybody.'],
    ['wren5', 'Champion of the Ninefold. You did it. So why does it feel like that was only the thing that got everyone looking the right way?'],
    [null, 'At the north side of the court, where there was nothing, there is a red door. It has a dial on it, from one to nine.', 'door']],
  gateRight: [
    [null, 'Five. The number that makes ten with itself.', 'door'],
    [null, 'Eight and two. Four and six. Three and seven. One and nine. Every Hold leaned on the one across from it, and all of them leaned on this. The Law of Ten was never a rule of the game. It was a map.'],
    [null, 'The door opens. Inside, at a small table, someone has already put the kettle on.', 'kettle']],
  redactorWin: [
    ['redactor', 'Three hundred years ago the First Dealer came to settle an argument, and the Ninth Hold was the stake. Our champion lost. By dawn it would have been unmade: every street, every person.', 'struck'],
    ['redactor', 'But you cannot collect a debt that nobody remembers. So I took a pen, and I made us forget. All of us. I hid a city inside a hole in the world, and I have dusted around it ever since.'],
    ['redactor', 'And now you have remembered it. So the debt is live again, dear, and the one we owe is standing behind you.', 'behind']],
  ending: [[null, 'The Dealer lays down the pen in front of you. The square in the middle of the map is waiting. Outside, eight Holds are holding their breath.', 'pen'], [null, 'You could write the Ninth Hold back into the world, with everyone in it, and everything they will want to know. Or you could leave it in the quiet, safe, and yours, and take the Dealer’s chair so no one can ever stake a city again.']],
  endWrite: [
    [null, 'You write it back. It comes in all at once, like a sound arriving after the light: bridges, a bad theatre, a great many people in the middle of sentences.', 'city'],
    ['wren4', 'It’s got a street. It’s got a STREET. It smells of, oh. Oh, she wasn’t making it up.'],
    ['hesper', 'They will be furious with me. How wonderful. I had forgotten what their furious faces look like.'],
    [null, 'High over Skarnspire, someone who has been flying for three hundred years looks down, and begins, at last, to land.'],
    [null, 'The Ninefold has nine Holds. It will be on the coins by spring.', 'nine']],
  endHide: [
    [null, 'You put the pen down, and sit in the Dealer’s chair. It fits. The hat is a little large.', 'chair'],
    ['dealer', 'YOU WILL KEEP THE STAKES SMALL. GOOD. I NEVER COULD.'],
    ['hesper', 'So now there are two of us who know. That is twice as many as there were. You have no idea, dear, what a comfort that is.'],
    ['wren4', 'You’re not telling me something. Fine. I’ll be back every week until you do. …Is that an orange?'],
    [null, 'The Ninefold has eight Holds. Everyone knows this. You smile when they say it, and deal another hand.', 'coin']],
};
export const SPOILS_BLOCK = new Set(['blank', 'dealer', 'ninth', 'orsolya', 'yew', 'ysmere', 'vael', 'caelith', 'ashkerah']);
export const PRICES = { common: 40, uncommon: 90, rare: 180 };

export const ACHIEVEMENTS = {
  first: { of: 'duelist', name: 'First hand', text: 'Win a match.' }, taught: { of: 'sandclerk', name: 'Every last sentence', text: 'Take all of the Archive Moth’s lessons.' }, million: { of: 'nightferry', name: 'A million relations', text: 'Write a million cards in the Book of Kin.' }, everyone: { of: 'ninth', name: 'Everybody there could be', text: 'Fill the Book of Kin.' }, ten: { of: 'acorn', name: 'The One and the Nine', text: 'Take a 9 with a 1.' }, chain3: { of: 'inkwell', name: 'Well-kept sentence', text: 'Take three or more cards in a single placement, at least one by chain.' }, deep: { of: 'eel', name: 'Running on', text: 'Reach a chain three links deep.' },
  heart: { of: 'hollowstag', name: 'By the heart', text: 'Win a level match by holding the centre.' }, sweep: { of: 'chandelier', name: 'Clean table', text: 'Win nine cards to one, or better.' }, humble: { of: 'mosshog', name: 'Common ground', text: 'Beat a level 4 opponent with an all-common hand.' }, evolve: { of: 'mask', name: 'A choice, kept', text: 'Take a card down one of its two paths.' },
  concord: { of: 'wickmoth', name: 'They know each other', text: 'Discover a Concord.' }, concordAll: { of: 'walkinglight', name: 'All the old friends', text: 'Discover every Concord.' }, master: { of: 'heron', name: 'Nothing left to teach it', text: 'Bring a card to the fifth rank.' }, kin: { of: 'ledgercat', name: 'It runs in the family', text: 'Hatch a child of two who share a Concord.' }, home: { of: 'snail', name: 'A place to be', text: 'Send a card to live in a region.' }, chose: { of: 'scales', name: 'It will remember', text: 'Decide something for a region.' }, guardian: { of: 'grove', name: 'One foot on the board', text: 'Win a Guardian Trial.' }, sign: { of: 'calmowl', name: 'Good eyes', text: 'Read a sign and win over whoever left it.' }, signs: { of: 'papercrow', name: 'Sixteen strangers', text: 'Win over everyone who leaves a sign.' }, hearths: { of: 'hearthhound', name: 'Every hearth', text: 'Have someone living in all eight regions at once.' }, named: { of: 'named', name: 'What shall I call you?', text: 'Give a card a name of your own.' }, bred: { of: 'fledgling', name: 'Something new', text: 'Hatch a card of your own.' }, woken: { of: 'voltsteed', name: 'Exactly ten', text: 'Hatch a card whose ability woke.' }, line: { of: 'yew', name: 'Grandparent', text: 'Hatch a child of a child.' }, blood: { of: 'sphinx', name: 'Four roads in one', text: 'Hatch a card with four homes in its blood.' }, half: { of: 'bookmoth', name: 'Half remembered', text: 'Own 50 different Vestiges.' }, survive5: { of: 'colossus', name: 'Still here', text: 'Win 5 in a row in Survival.' }, cup: { of: 'lampling', name: 'Nine Lamps', text: 'Win the Nine Lamps Cup.' }, puzzle10: { of: 'key', name: 'Fine print', text: 'Solve 10 puzzles.' }, wren: { of: 'swift', name: 'All right. You’re better.', text: 'Beat Wren at every meeting.' }, champion: { of: 'oakmarshal', name: 'Champion of the Ninefold', text: 'Win the Grand Championship.' }, end: { of: 'dealer', name: 'On the coins by spring', text: 'Finish the story.' }, gilt: { of: 'blank', name: 'Worn at the corners', text: 'Win 12 matches with one card.' }, rosette: { of: 'kitefox', name: 'Best in show', text: 'Win a rosette with a card you bred.' },
};
/** The story so far, to look back on: [scene, its name, its plate]. */
export const TALES = [['opening', 'What you were left', 'legacy'], ['afterThree', 'The stranger in grey', 'grey'], ['allEight', 'The ninth square', 'edges'], ['champion', 'The red door', 'door'], ['gateRight', 'Five', 'kettle'], ['redactorWin', 'What was struck out', 'struck'], ['ending', 'The pen', 'pen'], ['endWrite', 'Nine Holds', 'city'], ['endHide', 'The Dealer’s chair', 'chair']];

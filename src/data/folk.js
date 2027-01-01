// The people of the walkable world: route players, the two other rivals, and those who do not play.
// Same shape as PEOPLE in world.js, which merges PLAYERS in. `look` drives the walking figure; portraits are drawn from art/people.
import { ROAD_PLAYERS, ROAD_FOLK, ROAD_QUESTS, ROAD_LOOKS, ROAD_MYSTERIES } from './roads.js';
export const PLAYERS = {
  // --- Lanternquay and the Salt Road
  dorrit: { hold: 'lanternquay', name: 'Dorrit Pell', title: 'Walks the Salt Road', style: 'defensive', level: 1, hands: [['ledgercat', 'belljelly', 'ferryman', 'mosshog', 'heron']],
    intro: 'Hold up, traveller. I carry salt from here to the Sands and back, and it is the dullest road alive. One game. I’ve got the cards in with the salt.', again: 'There you are. The road was getting long.',
    lose: 'Ah well. I’ll have forty miles to think about that.', win: 'Slow and steady. That’s salt for you.', gossip: 'Nan Oster in Lower Wick knows a rhyme about the harbour lamps. Everyone else has forgotten it. Lamps still turn, though, if you try them.' },
  salt: { hold: 'lanternquay', name: 'Ives Calloway', title: 'Beachcomber', style: 'aggressive', level: 2, hands: [['crab', 'pearlfry', 'eel', 'tollgull', 'lampling']],
    intro: 'Finders keepers. I found this beach, so I’m keeping it. You can walk on it if you beat me. I’m told that’s how kings do it.', again: 'Tide’s turned. Care to?',
    lose: 'Fine. It’s your beach. Mind the crabs, they don’t recognise the change in leadership.', win: 'Still king of the crabs.', gossip: 'There’s a cave under the point. Someone’s living in it. I hear cards being shuffled at low tide.' },
  smuggler: { hold: 'lanternquay', name: 'Captain Isolde Marr', title: 'Officially drowned', style: 'opportunist', level: 3, secret: true, hands: [['leviathan', 'papercrow', 'straylight', 'crab', 'shade']],
    intro: 'Well. Nobody finds this place by being sensible. I used to run cargo to nine harbours, and one day the charts said eight, and nobody would pay me for the last one. So I stopped being on the charts, too.', again: 'Back in the dark? You’ve a taste for it.',
    lose: 'You’d have made crew. Here. I don’t need it where I’m not going.', win: 'The sea takes its cut.', gossip: 'I still have the ninth bill of lading. Oranges, forty crates. I can remember the smell and not the name of the town. Isn’t that a thing to do to a person.' },
  // --- Rivals: Magpie Oduya
  magpie1: { hold: 'lanternquay', name: 'Magpie Oduya', title: 'Rival, once a champion', style: 'planner', level: 2, face: 'magpie', hands: [['heron', 'ledgercat', 'wickmoth', 'capsentinel', 'kitefox']],
    intro: 'Sit, sit. I am seventy-one and I won the Grand Championship before your parents met. I am walking to all eight Holds one more time. Doctor says rest. I said, rest is what they’ll put on the stone. Your deal.', again: 'Did we play already? No, don’t tell me. Yes. We did. You lead with your left.',
    lose: 'Ha! Oh, that’s good. I haven’t been beaten by anyone new in years. Write your name down for me, would you? Clearly.', win: 'Never mind. I had a fifty-year start.', gossip: 'I keep a notebook now. Names, faces, who beat whom. Things have started to slip. Ordinary slipping, I expect. I would like it to be ordinary.' },
  magpie2: { hold: 'hollowmere', name: 'Magpie Oduya', title: 'Rival, once a champion', style: 'planner', level: 3, face: 'magpie', needs: { holds: 2 }, hands: [['heron', 'walkinglight', 'calmowl', 'capsentinel', 'kitefox'], ['walkinglight', 'cartographer', 'wickmoth', 'heron', 'idol']],
    intro: 'Hello, dear. You’re in the notebook. “Good hands, leads left.” I went to see my own name in the hall of champions here. There are fifty names. I remember fifty-one finals. I sat down on the steps for a while.', again: 'Leads left. See? I do write things down.',
    lose: 'There, now, that’s going in the book, with a star.', win: 'Fifty years, dear. Fifty years.', gossip: 'The final I can’t account for: I remember the lamps, and a street, and the crowd. I can’t remember where it was. I remember that I won.' },
  magpie3: { hold: 'cindermarch', name: 'Magpie Oduya', title: 'Rival, once a champion', style: 'planner', level: 4, face: 'magpie', needs: { holds: 5 }, hands: [['duelist', 'walkinglight', 'heron', 'capsentinel', 'kitefox'], ['walkinglight', 'nautilus', 'heron', 'tollgull', 'wickmoth']],
    intro: 'I went to a doctor who says my memory is perfectly good. She was very kind about it. So it isn’t me. Do you see? It isn’t me that’s wrong. I have never been so frightened or so pleased.', again: 'Page forty. You again. Good.',
    lose: 'Then I’ll see you at the Championship, and I shall want a better game than that from the pair of us.', win: 'Still got it. All of it, apparently.', gossip: 'If I won a final in a place that isn’t there, then it was there. That’s only logic. I’d like to stand in that street again.' },
  magpie4: { hold: 'unwritten', name: 'Magpie Oduya', title: 'Finalist, fifty-second time', style: 'planner', level: 5, face: 'magpie', needs: { holds: 8 }, hands: [['duelist', 'walkinglight', 'cartographer', 'capsentinel', 'kitefox']],
    intro: 'One more time under the lamps. I’ve left the notebook at home. I don’t think I need it any more. Play properly, now. I’ll know.', again: 'Properly, I said.',
    lose: 'Oh, well played. Well played. That’s the best game I’ve lost in my life. I’ll remember it. I really will.', win: 'Hah! Come back when you’ve a few more years on you.', gossip: '' },
  // --- Rivals: Ansel Grey
  ansel1: { hold: 'rootholm', name: 'Ansel Grey', title: 'Polite stranger in grey', style: 'defensive', level: 2, face: 'ansel', needs: { holds: 1 }, hands: [['redacted', 'sandclerk', 'shade', 'key', 'papercrow']],
    intro: 'Good afternoon. You’ve had a pleasant journey and you’re ready to go home. No? How odd, that usually works. I’m Ansel. I don’t believe we’ve met. Shall we settle it on the board?', again: 'Good afternoon. I don’t believe we’ve met.',
    lose: 'That’s inconvenient. I’ll have to put it in the report. And then I’ll have to forget the report.', win: 'There. Now go home and think about something nice.', gossip: 'I tidy things, for people who can’t bear them. You’d be surprised how many people can’t bear things.' },
  ansel2: { hold: 'gloamgate', name: 'Ansel Grey', title: 'Polite stranger in grey', style: 'opportunist', level: 3, face: 'ansel', needs: { holds: 3 }, hands: [['redacted', 'named', 'shade', 'key', 'papercrow'], ['redacted', 'forgotten', 'mask', 'key', 'idol']],
    intro: 'Good evening. I don’t believe we’ve met. … You’re looking at me as if we have. My cards keep turning up in the order you play them. I must have written that down somewhere and thrown it away.', again: 'Good evening. I don’t… no. I do. A bit. Something about your left hand.',
    lose: 'How many times have you done that? No. Tell me. I think I would like to know, actually.', win: 'Go home. Please. I say it to everyone, but I think I mean it, this time.', gossip: 'We take our own memories out afterwards. It’s considered good manners. You wouldn’t want us carrying other people’s griefs about.' },
  ansel3: { hold: 'cairn', name: 'Ansel Grey', title: 'Of the Quiet Hand, for now', style: 'planner', level: 4, face: 'ansel', needs: { holds: 5 }, hands: [['redacted', 'named', 'clock', 'key', 'papercrow'], ['clock', 'forgotten', 'mask', 'key', 'cloudram']],
    intro: 'We’ve met. Twice, and I lost, or you did. I stopped taking them out. It hurts rather a lot, did you know that? Remembering. And I found my own handwriting in the Archive, on a page that’s been cut. I made that cut. I’d like to know what I took.', again: 'Yes. Hello. I know exactly who you are. It’s wonderful.',
    lose: 'Good. Keep going. If I turn up later and tell you to stop, don’t listen to me.', win: 'You can’t lose to me now. I’m the wrong side.', gossip: 'She’s called Hesper. The first of us. She sells cards. I shouldn’t have told you that, and for once I’ll know I did.' },
  ansel4: { hold: 'unwritten', name: 'Ansel Grey', title: 'Formerly quiet', style: 'planner', level: 5, face: 'ansel', needs: { holds: 8 }, hands: [['clock', 'forgotten', 'papercrow', 'key', 'redacted']],
    intro: 'Good afternoon. We’ve met. I have been practising saying that. I entered the Championship under my own name; I had to look it up. Shall we?', again: 'We’ve met. I still like saying it.',
    lose: 'I’ll remember this. That isn’t a threat. It’s the nicest thing I’ve got.', win: 'Oh! I’ve never kept a win before. May I keep it?', gossip: '' },
};

/** People who do not play. `say` is chosen by the first entry whose `when` holds (see logic.js). */
export const FOLK = {
  lamplighter: { name: 'Teodor, lamplighter', look: ['#8a5a3c', '#2a1a14', '#3a5a6a', 'cap'], say: [{ when: { flag: 'seq:lq' }, text: 'Who lit the harbour lamps in order? I haven’t seen the lighthouse swing like that since I was a boy. I’d forgotten I’d forgotten it.' }, { text: 'Four lamps on the harbour front, green, red, white, blue. They only stay lit if you do them in the right order, and nobody’s told me the order. There’s an old rhyme. Ask an old person.' }] },
  nan: { name: 'Nan Oster', look: ['#b97a52', '#e6e1d8', '#8c3a5a', 'bun'], clue: 'lq_rhyme', say: [{ text: 'Pim’s my grandson. If he’s cheeky, beat him, it’s good for him. The lamps? “White to greet you, green to guide you, blue to moor by, red to bide by.” My mother sang it. There was a fifth line. It’s gone, dear. It’s just gone.' }] },
  fisher: { name: 'Old Barnaby', look: ['#c98f66', '#cfc9bf', '#c9a23a', 'cap'], quest: 'lq_catch', say: [{ text: 'Fish aren’t biting. They’re listening to something.' }] },
  lq_trader: { name: 'Yusra the pedlar', look: ['#a06a48', '#1c1210', '#7a3a6a', 'scarf'], trade: { give: 'crab', get: 'beetle' }, say: [{ text: 'Everything I own, I swapped for. Except the donkey. The donkey came with the story.' }] },
};
/** Errands. `need` is read by logic.js; `goal` is what the journal shows. */
export const QUESTS = {
  lq_catch: { hold: 'lanternquay', name: 'What the fish hear', ask: 'There’s a card I dropped off the end of the pier, a Bell Jelly. It rings when the wind’s wrong. If you had one, I could tell the fish from the bell. Hesper sells them, and that road-walker Dorrit carries one.', goal: 'Own the card Belljelly and show it to Old Barnaby.', need: { card: 'belljelly' }, done: 'That’s the note. That’s what’s under the water: it’s ringing back. One, two… it goes to nine. I’d not tell Corvane. Here, for your trouble.', give: { shards: 60, card: 'eel' } },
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
  harbour: { name: 'The landing nobody uses', about: 'Something is missing from the harbour. Three people who never speak to each other each know a third of it.', clues: ['lq_steps', 'tc_mark', 'lq_rhyme'], lines: [[null, 'You lay it out in your journal. Nine steps, the last one worn. NINE LANDINGS in chalk. A rhyme with a line gone from the end.'], [null, 'There was a ninth pier. It was not pulled down. It was unremembered, so thoroughly that the sea closed over the space.']], give: { shards: 60, card: 'straylight' } },
};
for (const [a, b] of [[PLAYERS, ROAD_PLAYERS], [FOLK, ROAD_FOLK], [QUESTS, ROAD_QUESTS], [LOOKS, ROAD_LOOKS], [MYSTERIES, ROAD_MYSTERIES]]) Object.assign(a, b);

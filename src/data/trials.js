// Guardian Trials. The board itself is the opponent: each guardian has a law (src/engine/laws.js) that runs at the end of every turn, the same for both sides.
const ground = (o, walls = []) => ({ cells: Array.from({ length: 9 }, (_, i) => o[i] || null), walls });
export const TRIALS = {
  rootholm: {
    name: 'The Grove That Walks', card: 'grove', look: 'A green hill', near: 'the hill', entry: 'You played the hill, and the hill lay down again. It left you something.', law: 'walk', level: 4, first: 1, hand: ['hollowstag', 'oakmarshal', 'weaver', 'antlershrine', 'bramblearcher'],
    rules: { converge: true, chain: true, abilities: true, kinship: true }, board: ground({}), wake: 'seq:rh', keep: 'seed', hill: 'The hill with three houses',
    lawName: 'The Grove walks', lawText: 'It stands on the board from the start, and it always lets its own side open. After every card, yours or theirs, it walks one cell round the edge. Briars close behind it, which only it can push through, and it strikes whatever it now stands beside, for whoever holds it. Take it, and it walks for you.',
    asleep: ['A hill with three houses on it. The shutters are closed and the chimneys are cold. You put a hand on the grass. It is warm. It goes up, very slowly, and after a while it comes down.'],
    needStones: 'It is asleep. So are the four animals on the stones in the clearing beside it.', needCrest: 'The stones are awake, and under the grass something has turned over. But it does not get up for strangers. Somebody would have to speak for you, and in this wood that means Elder Burr.',
    stirs: ['You knock on the hill. A light goes on in one of the houses. Somebody says “Not now,” though not to you.', 'The hill stands up.', 'It has four legs, and one eye that you can see. It has been carrying this wood about since before the wood had a name. Three villages were built on its back. Two of them know.', 'It looks at the cards in your hand for a long time. Then it puts one foot, very carefully, on the board.'],
    again: ['The eye is open before you reach it. It was not really asleep.'],
    won: ['The Grove thinks it over. Then it lies down, a leg at a time, so as not to wake the third village.', 'A seed has rolled out of the moss and stopped against your foot. It is the size of an egg, and it is trying to get up.'], wonAgain: ['It lies down again, a leg at a time. In one of the houses somebody is clapping, and being told to stop.'],
    lost: ['It lies down again. You are not sure it noticed that it won. A door opens on its back, and somebody shakes out a rug.'],
  },
  lanternquay: {
    look: 'A lighthouse on no chart', near: 'the lighthouse', entry: 'You played the lighthouse, and the lighthouse waded home. It left a light on for you.',
    name: 'The Light That Turns', card: 'walkinglight', law: 'beam', level: 5, first: 1, hand: ['duelist', 'cartographer', 'beaconsaint', 'heron', 'tollgull'],
    rules: { converge: true, chain: true, abilities: true, kinship: true }, board: ground({}), wake: 'seq:lq', keep: 'pilot', hill: 'The lighthouse with its feet in the sea',
    lawName: 'The Light turns', lawText: 'The Light stands in the middle of the board, and its own side always opens. After every card, yours or theirs, its beam lights two opposite cells, beginning with the top left and the bottom right, and then turns one cell clockwise. If a lit card belongs to whoever holds the Light, it gains 1 on every side and strikes again. Take the Light, and it shines for you.',
    asleep: ['The harbour has a lighthouse, and it is over by the Hall. This is a different one, standing out past the sand where no chart has anything. The lamp is dark. At the waterline there are two very large knees.'],
    needStones: 'It is asleep. It faces the harbour, where nobody has lit the lamps in the right order for a long time.', needCrest: 'The harbour lamps are lit, and behind the glass something has opened one eye. But it does not come ashore for strangers. Somebody would have to speak for you, and on this coast that means Harbourmaster Corvane.',
    stirs: ['You call up to the lighthouse. Nothing. Then, a long way up, a match is struck.', 'The lighthouse stands up.', 'The sea runs off it for some time. It has been here since the coast moved, looking for the rest of the coast. It takes one step in over the sand, and stops, so as not to tread on anybody’s boat.', 'The beam comes round, slowly, and finds you. It waits there. You hold up your cards, and it reads them all at once.'],
    again: ['The beam has found you before you find it. It dips, twice, which is manners.'],
    won: ['The beam goes once round the whole horizon, as if to tell somebody. Then the lighthouse wades back out to its place and sits, and the sea comes back up to its knees.', 'There is a flame on the sand where it stood, no bigger than your thumb. It is not burning anything. It hops into your lantern as though it had been asked.'], wonAgain: ['It dips the beam to you and wades home. Out past the eighth pier, a ferry rings its bell to say thank you for the light.'],
    lost: ['The beam swings out to sea again. It was very polite about it. You have the feeling it is used to people not quite arriving.'],
  },
};

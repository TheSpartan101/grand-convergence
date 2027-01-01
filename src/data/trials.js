// Guardian Trials. The board itself is the opponent: each guardian has a law (src/engine/laws.js) that runs at the end of every turn, the same for both sides.
const ground = (o, walls = []) => ({ cells: Array.from({ length: 9 }, (_, i) => o[i] || null), walls });
export const TRIALS = {
  rootholm: {
    name: 'The Grove That Walks', card: 'grove', law: 'walk', level: 4, first: 1, hand: ['hollowstag', 'oakmarshal', 'weaver', 'antlershrine', 'bramblearcher'],
    rules: { converge: true, chain: true, abilities: true, kinship: true }, board: ground({}), wake: 'seq:rh', keep: 'seed', hill: 'The hill with three houses',
    lawName: 'The Grove walks', lawText: 'It stands on the board from the start, and it always lets its own side open. After every card, yours or theirs, it walks one cell round the edge. Briars close behind it, which only it can push through, and it strikes whatever it now stands beside, for whoever holds it. Take it, and it walks for you.',
    asleep: ['A hill with three houses on it. The shutters are closed and the chimneys are cold. You put a hand on the grass. It is warm. It goes up, very slowly, and after a while it comes down.'],
    needStones: 'It is asleep. So are the four animals on the stones in the clearing beside it.', needCrest: 'The stones are awake, and under the grass something has turned over. But it does not get up for strangers. Somebody would have to speak for you, and in this wood that means Elder Burr.',
    stirs: ['You knock on the hill. A light goes on in one of the houses. Somebody says “Not now,” though not to you.', 'The hill stands up.', 'It has four legs, and one eye that you can see. It has been carrying this wood about since before the wood had a name. Three villages were built on its back. Two of them know.', 'It looks at the cards in your hand for a long time. Then it puts one foot, very carefully, on the board.'],
    again: ['The eye is open before you reach it. It was not really asleep.'],
    won: ['The Grove thinks it over. Then it lies down, a leg at a time, so as not to wake the third village.', 'A seed has rolled out of the moss and stopped against your foot. It is the size of an egg, and it is trying to get up.'], wonAgain: ['It lies down again, a leg at a time. In one of the houses somebody is clapping, and being told to stop.'],
    lost: ['It lies down again. You are not sure it noticed that it won. A door opens on its back, and somebody shakes out a rug.'],
  },
};

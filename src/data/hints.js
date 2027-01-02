// What the Hints page says. Every hint has three steps, and the player decides how far to go: [a nudge, a bit more, just tell me].
// Which of them apply, and anything that can be counted, is worked out from the save in game/hints.js. Signs keep their own three in data/signs.js.
// {…} is filled in there. How these should sound: docs/VOICES.md.

/** Pim runs the page. People say things in front of children. */
export const PIM = ['People say all sorts in front of me. They think I’m not listening. What are you stuck on?', 'I won’t tell you all of it unless you ask me to. I’ll tell you a bit, and you say when.', 'It isn’t cheating. I asked my nan. She said it’s only cheating if you’re playing her.', 'You again! What is it this time?'];

/** The things in each Hold that only work in one order. `who` is somebody who knows it. The order itself comes from the puzzle. */
export const ORDERS = {
  lq: { who: 'nan', says: ['They only stay lit if you light them in the right order, and the man who looks after them doesn’t know it.', 'There’s an old rhyme about them. My nan sings it. She’s up in Lower Wick.'] },
  rh: { who: 'peg', says: ['They’re animals, and they don’t all wake up at once.', 'Go and see Peg Underhill in Knotwick. She knows who’s up first.'] },
  os: { who: 'bashir', says: ['It’s not the order the day goes in. It’s somebody’s round.', 'Bashir takes the water to all four of them. He’s at Third Rib. Ask him for the news.'] },
  hm: { who: 'ibb', says: ['Somebody still rings them every night, and doesn’t know she’s doing it.', 'Go and stand next to Mother Ibb at Stilt End, and listen to her mutter.'] },
  gg: { who: 'bertrand', says: ['It’s the order the Watch used to change in. They all had different coats.', 'The coats are still on their pegs in the Watch house. Or ask Bertrand for the news. He’ll say he doesn’t know.'] },
  cv: { who: 'berit', says: ['The monks do them in the same order as their day.', 'Berit cooks for them, at Lower Bench, so she has to know when everything is.'] },
  cm: { at: 'Ashby foundry', says: ['Each bell is for a different part of the shift. Morning’s first.', 'It’s written over the door of the old foundry in Ashby, in iron.'] },
  sk: { who: 'tuva', says: ['Four winds. They take turns, and there’s a polite way to do it.', 'There’s a rhyme. Tuva says it before she jumps off things. She’s at Tull’s Landing.'] },
};
/** Riddles, and small creatures with opinions. */
export const RIDDLES = {
  lamp: ['It’s much more frightened of you than you are of it.', 'How would you get a cat to come to you? You wouldn’t grab it.', 'Choose “Hold still”.'],
  cellar: ['It’s not a trick. There really are a number of rings.', 'It’s in the name of the crest that Elder Burr gives out.', 'It’s the Crest of the Third Ring. Take the door marked Three.'],
  clock: ['Something’s gone missing out of every single day. The Hourhouse knows how much.', 'Go and look at the shelves in the Hourhouse. There’s a gap, and it’s as wide as one of whatever’s on them.', '{after} It’s one hour. Turn the dial to 1.'],
  chapel: ['Count the Holds on your map. Then read what it says on the wall again.', 'There are nine squares on the map, and one of them never answers.', 'Ring it eight times.'],
  stacks: ['Look at the shape in the dust.', 'You want a bird, and it has to be made of paper. It’s a card.', 'Have Paper Crow with you when you go back to the shelf. {from}'],
  moulds: ['It’s asleep. What would you want, if you were asleep?', 'Try not being the sort of person who wakes things up.', 'Choose “Let it sleep”.'],
  rail: ['It’s making its mind up. It doesn’t need any help with that.', 'It might like some company, though.', 'Choose “Stand beside it”.'],
};
/** People you have to go looking for. `cave` is where they are, and `after` is what has to be open first. */
export const HIDDEN = {
  smuggler: { name: 'Someone under Lanternquay', cave: 'tidecave', says: ['Not everybody round here plays cards in the daytime.', 'Go along the Salt Road and then south, until you can hear the sea under your feet.', 'Go into the tide caves, and keep going until you get to the far room.'] },
  thistle: { name: 'Someone under the Tree', cave: 'rootcellar', after: 'rh', says: ['There’s a gate down under the Tree, and somebody lives on the other side of it.', 'It hasn’t got a keyhole. It’s got four animals carved on it, and they’re asleep.', 'Wake the four stones in the clearing in the right order. Then go in under the Tree, and the gate will be open.'] },
  ossian: { name: 'Someone under the dig', cave: 'dig', after: 'os', says: ['The diggers say one of the ribs says good morning to them.', 'It’s right at the bottom, past a slab with four suns on it.', 'Put the hour stones in order and the slab opens. Then go to the bottom of the dig.'] },
  chorister: { name: 'Someone under the water', cave: 'drowned', after: 'hm', says: ['If you stand in the drowned quarter and keep quiet, somebody’s singing.', 'There’s a grille down there with water up to the bars, and four bells drawn over it.', 'Ring the bank bells in the right order. The water goes down and the grille goes up.'] },
  sable: { name: 'Someone under Gloamgate', cave: 'undertable', after: 'gg', says: ['There’s a card game going on underneath Gloamgate. There always has been.', 'It’s members only. Two very big coats are on the door, and they care a lot about the Watch’s lamps.', 'Light the Watch lamps in order. Then go down under the wall, and they’ll let you through.'] },
  foreman: { name: 'Someone on the night shift', cave: 'mouldstore', after: 'cm', says: ['You can hear hammering in the mould store, and it’s locked.', 'The shutter’s got a time-clock on it. It’s waiting for somebody to ring in a shift.', 'Ring the four shift bells in order. Then go into the mould store, south of the town.'] },
  quill: { name: 'Someone at the end of a string', cave: 'kiteloft', after: 'sk', says: ['Somebody up there sends their supper up on a kite, every single night.', 'There’s a stair behind the falls. You can’t see it yet, because of the falls.', 'Set the four wind-stones in order and the falls open. The kite loft’s at the end of the stair.'] },
  gardener: { name: 'Someone in the wood', says: ['Something in Rootholm has been waiting for an acorn to grow up.', 'You grew one. Go back to where it came from.', 'Walk to the north-west corner of Rootholm, past the last house.'] },
};
/** The first step for each Keeper. The second is their Hold's own tip, and the third is what they play. */
export const KEEPERS = {
  corvane: 'The big numbers look worse than they are. Have a look at what they add up to with yours.', burr: 'Look at how Burr’s cards stand next to each other. They’re all related.', nahla: 'Out there it’s the end of the match that counts, not the beginning.', loris: 'Look at the floor before you look at your cards.',
  osric: 'Your best cards are the wrong ones to bring.', sorrel: 'You’re being studied. Do something you wouldn’t normally do.', adaeze: 'It’s hot in there. Some of your cards would like that, and some of them really wouldn’t.', isaura: 'Good cards aren’t enough up there. They’ve got to be family.',
};
/** What to do next. Chosen in game/hints.js by how far the story has got. */
export const NEXT = {
  pim: ['You don’t have to go far. I can see you from here.', 'Look for a yellow coat and a red scarf. It’s me! I’ve got my cards with me.', 'I’m in Lanternquay, a few steps up from where you started. Click or tap on me.'],
  wins: ['{keeper} won’t play just anybody. People round here have to have heard of you first.', 'Beat {left} in {hold}. It doesn’t matter who, so start with whoever looks friendly.', 'Try {who}, {place}. {others}'],
  ready: ['Before you go charging in, {keeper} gets to pick the rules round here. Have you got a hand that suits them?', 'You’ll find {keeper} {place}. You get to see the rules before you agree to anything.', 'Talk to {keeper}, and choose the match for the crest. If you lose, have a look at “Beating {keeper}”, further down.'],
  court: ['You’ve got all eight crests, and there’s still one square on the map you’ve never stood in.', 'It’s the middle one. They hold the Grand Championship there.', 'Walk to the middle of the map. You have to beat Ansel Grey, then Magpie Oduya, and then whoever’s left.'],
  door: ['All the way round the map, people have been counting to the same number and stopping one short.', 'How many squares has the map got? Count the one you’re standing in.', 'Turn the dial on the door to nine.'],
  table: ['The door’s open. Somebody’s on the other side of it, and they’ve been tidying up.', 'They’re at the table in the middle of the map. You’ve seen their handwriting before.', 'Sit down and beat them. After that there’s one more chair, and one more match.'],
  dealer: ['There’s only one person left that you haven’t played.', 'You’ve been using their cards the whole time.', 'Sit down with the First Dealer, in the middle of the map, and win.'],
  homes: ['You’ve finished the story. Well done! Some of these places are still a bit empty, though.', 'Any card that’s played a match can go and live somewhere. It changes the place.', 'Open a card on the Cards page and give it a home in {hold}.'],
  done: ['You’ve finished the story, and there’s somebody of yours living everywhere. I haven’t got anything left!', 'There’s always the Halls. And the Book of Kin’s got room in it for more cards than there are people.', 'Play whatever you like best. I’ll be on the docks.'],
};
/** Things worth knowing. Short, true, and not about any one place. `when`: shown only once it is any use. */
export const TIPS = {
  'At the table': [
    ['It’s quicker to count to ten', 'Where the Law of Ten is played, two touching sides that add up to ten take the card, even if yours is the smaller one. A 1 takes a 9.'],
    ['Corners are safer', 'A card in a corner has only two sides that anybody can get at. Put the weak sides against the wall.'],
    ['Play your worst card first', 'Nobody gets a turn after the last card, so whatever it takes stays taken. Keep a good one for the end.'],
    ['You can look before you leap', 'Choose a card and then a cell, and you’ll see what it would take before you let go. You can turn that on and off in Settings.'],
    ['Losing isn’t the end of the world', 'You never lose a card by losing a match. You still get five shards, and your cards still learn from it.'],
  ],
  'Your cards': [
    ['If there’s one you’re after', 'Open it on the Cards page, even if you haven’t got it. It says where it turns up.'],
    ['Cards get better if you play them', 'One point for a match, two more for winning it, and one for each capture. There’s a mark on Cards when one’s ready to grow.'],
    ['Eleven is the most a hand can weigh', 'A common card weighs 1, an uncommon 2, a rare 3 and a legendary 4. One really good one usually means two small ones.'],
    ['Keep more than one hand', 'Some places want low numbers, some want five of a family. You can save a hand for each, and give it a name.'],
    ['You can name your cards', 'There’s a box for it on the card’s own page. Some things in the world would rather meet somebody with a name.'],
    ['Nobody tells you about Concords', 'Two cards with a history are both stronger next to each other. If a card’s story mentions somebody, see if they’re a card too.', { crests: 1 }],
    ['Ten works in the nest, as well', 'Turn the second card until the two sides that touch make ten, and an ability wakes up in the child.', { crests: 1 }],
  ],
  'On the road': [
    ['Look at the ground', 'There are marks left by cards you can’t win from anybody. Read one and it’ll be in your journal, and on this page.'],
    ['Press Look', 'It tells you what’s near you, in words. It’s good for finding things behind trees.'],
    ['You don’t have to walk everywhere twice', 'Choose somewhere you’ve been on the Map, and take the coach.'],
    ['People change their minds', 'They say different things once you’ve beaten them, and again once their Keeper’s crest is yours. Ask for the news.'],
    ['Have a sit down', 'The inns have usually heard about something you haven’t found. You can sleep until morning there, too.'],
    ['You can see further', 'There are + and − buttons at the edge of the world. − shows you more of it at once.'],
    ['The flowers are for something', 'The blooms by the road give you motes. A binder’s bench turns motes, shards and two of your cards into a new one.'],
  ],
};

// What opens as the story goes on. Nobody is handed everything on the first evening: each crest brings something new to do, and a lesson in it.
// `holds` is how many Holds have to have turned. Saves from before this keep everything they had. The rules are in game/steps.js.
export const STEPS = {
  nest: { holds: 1, name: 'The nest', text: 'Two of your cards can have a child. There is room for one egg, and the children will be common or uncommon.', pic: ['table', 'egg-lantern'], go: 'nest', lesson: 'nest' },
  advanced: { holds: 1, name: 'Advanced matches', text: 'In the Halls: every law you have heard of, at one table.', pic: ['table', 'room-advanced'], go: 'halls' },
  draft: { holds: 1, name: 'The draft duel', text: 'In the Halls: fifteen cards face up, chosen turn by turn.', pic: ['table', 'room-draft'], go: 'halls' },
  nest2: { holds: 2, name: 'A second nest', text: 'Two eggs can keep warm at once, and rare children can hatch.', pic: ['table', 'egg-root'], go: 'nest' },
  survival: { holds: 2, name: 'The stair', text: 'In the Halls: somebody lives on every landing, and you have one life.', pic: ['table', 'room-survival'], go: 'halls' },
  kin: { holds: 3, name: 'Children of children', text: 'A child of yours can have a child of its own: four creatures in one card.', pic: ['table', 'egg-storm'], go: 'nest' },
  show: { holds: 3, name: 'The Chimera Show', text: 'In the Halls: nothing but bred cards on either side, and an egg for the winner.', pic: ['table', 'room-show'], go: 'halls' },
  cup: { holds: 3, name: 'The Nine Lamps Cup', text: 'In the Halls: eight players, three rounds, and one cup.', pic: ['table', 'lamp-cup'], go: 'halls' },
  nest3: { holds: 4, name: 'A third nest', text: 'Three eggs at once, and legendary children can hatch.', pic: ['table', 'egg-none'], go: 'nest' },
  book: { holds: 5, name: 'The Book of Kin', text: 'A place for every card there could ever be. Whoever is yours when a match ends writes 198 of them.', pic: ['table', 'room-book'], go: 'book', lesson: 'book' },
  book2: { holds: 6, name: 'The second part of every chapter', text: 'In the Book of Kin: a child of yours writes 39,600 cards at once.', pic: ['table', 'room-book'], go: 'book' },
  book3: { holds: 8, name: 'The long part', text: 'In the Book of Kin: a child of a child writes 7,880,004 cards at once.', pic: ['table', 'room-book'], go: 'book' },
};

// Decisions a region remembers. Each is made once and has two outcomes, neither of them wrong; both can be seen in the world from then on.
// `walls` replaces the brambles on that region's ordinary tables. `gift` is a creature that comes with you. `mark` is how the journal puts it.
export const CHOICES = {
  rootholm: {
    name: 'The root that grew back', waits: 'Something is growing where the old root was cut.',
    scene: [
      [null, 'The old cut is not as dead as it looked. One green shoot has come up through three hundred years of polish. It is leaning east.'],
      ['tamsin', 'I’ve a knife for this. When that root was whole the paths walked about all night, and half the town woke up in the wrong bed. Cut it, and people can wake up where they lay down.'],
      ['burr', 'We wept sap for a year when they cut it, and no one could tell us why. If it wants to go and look for whatever it lost, I would rather not be the one who stopped it twice.'],
      [null, 'They both look at you. Neither of them wants to be the one to say.']],
    ask: 'One green shoot',
    ways: {
      grow: { act: 'Let it grow', means: 'The root runs east across the wood again. The paths go on moving at night, and the brambles thicken: four on every ordinary table here.',
        then: [[null, 'You fold Tamsin’s fingers back over the knife. By the time you turn round the shoot is as thick as your arm, and running.'], ['burr', 'There. Look at it go. I do hope someone is in.'], ['tamsin', 'I am going to need a great many more socks.'], [null, 'A bud opens by your foot. Something on long legs steps out of it, and decides on you.']],
        gift: 'x1.mosshog.hollowstag', walls: [[0, 1], [7, 8], [2, 5], [3, 6]], mark: 'You let the old root grow back.' },
      cut: { act: 'Cut it back', means: 'The shoot is cut, and the old root is laid as a path. Everything here stays where it was put, and the brambles let go: none on any ordinary table here.',
        then: [[null, 'One stroke. It comes away clean, and smells of rain. All through the wood there is a sound like a great many people sitting down.'], ['tamsin', 'Hear that? That’s the paths. Forty years I’ve wanted to hear nothing.'], ['burr', 'It will not hurt for long. It never remembers. That is rather the trouble.'], [null, 'Something that had been living in the old wood climbs out with everything it owns, and decides on you.']],
        gift: 'x1.beetle.bramblearcher', walls: [], mark: 'You cut the shoot, and the paths stand still.' },
    },
    /** What people say about it, once each. */
    talk: {
      grow: { burr: 'It went under the stones last night. It knocked first. I thought that was polite.', tamsin: 'I have treated eleven people this week for walking into a root. They all say the same thing. They say it got out of their way.', oona: 'My whole patch has moved two trees to the left. I’m not complaining. The light’s better.', hob: 'I sat down on a log for my dinner. I got up in Knotwick.' },
      cut: { burr: 'It does not hurt. I keep going to the place to check that it does not hurt.', tamsin: 'Nobody has come in with wet feet for days. I’ve alphabetised the jars. I’ve alphabetised them backwards.', oona: 'I found my way home with my eyes shut. Then I opened them, and it was home. I don’t know what to do with my evenings.', hob: 'They laid the old root as a path. Round slices, lovely grain. You can count the years as you go, until you get to one that isn’t there.' },
    },
  },
};

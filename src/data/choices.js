// Decisions a region remembers. Each is made once and has two outcomes, neither of them wrong; both can be seen in the world from then on.
// `walls` replaces the brambles on that region's ordinary tables. `gift` is a creature that comes with you. `mark` is how the journal puts it.
export const CHOICES = {
  rootholm: {
    name: 'The root that grew back', waits: 'Something is growing where the old root was cut.',
    scene: [
      [null, 'The old cut is not as dead as it looked. One green shoot has come up through three hundred years of polish. It is leaning east.'],
      ['tamsin', 'I’ve got a knife for this. When that root was whole the paths walked about all night, and half the town woke up in the wrong bed. Cut it. Let people stay where they are.'],
      ['burr', 'We wept sap for a year when they cut it, and nobody could tell us why. If it wants to go and find whatever it lost, I’m not going to stop it. Not twice.'],
      [null, 'They both look at you. Neither of them wants to decide.']],
    ask: 'One green shoot',
    ways: {
      grow: { by: 'burr', act: 'Let it grow', means: 'The root runs east across the wood again. The paths go on moving at night, and the brambles thicken: four on every ordinary table here.',
        then: [[null, 'You fold Tamsin’s fingers back over the knife. By the time you turn round the shoot is as thick as your arm, and running.'], ['burr', 'There it goes. Look at it. I do hope there’s somebody in.'], ['tamsin', 'I’m going to need a lot more bandages.'], [null, 'A bud opens by your foot. Something on long legs steps out of it, and decides on you.']],
        gift: 'x1.mosshog.hollowstag', walls: [[0, 1], [7, 8], [2, 5], [3, 6]], mark: 'You let the old root grow back.' },
      cut: { by: 'tamsin', act: 'Cut it back', means: 'The shoot is cut, and the old root is laid as a path. Everything here stays where it was put, and the brambles let go: none on any ordinary table here.',
        then: [[null, 'One stroke. It comes away clean, and smells of rain. All through the wood there is a sound like a great many people sitting down.'], ['tamsin', 'Hear that? That’s the paths stopping. Forty years I’ve lived with that noise.'], ['burr', 'It won’t hurt for long. It won’t remember. … I think that’s the part I don’t like.'], [null, 'Something that had been living in the old wood climbs out with everything it owns, and decides on you.']],
        gift: 'x1.beetle.bramblearcher', walls: [], mark: 'You cut the shoot, and the paths stand still.' },
    },
    /** What people say about it, once each. */
    talk: {
      grow: { burr: 'It went under the stones last night. It knocked first. I thought that was nice of it.', tamsin: 'Eleven people this week. All of them walked into a root. They all say it moved. I’m running out of bandages.', oona: 'My whole patch has moved two trees to the left! I like it better. There’s more beetles.', hob: 'I sat on a log to have my dinner. When I got up I was in Knotwick.' },
      cut: { burr: 'It doesn’t hurt. I keep going to have a look, in case it hurts.', tamsin: 'Nobody’s come in with wet feet for days. I’ve put all my jars in alphabetical order. I might do it again tomorrow.', oona: 'I went home with my eyes shut and it was just there, where it always is. It was so boring. I was in bed by seven.', hob: 'They’ve laid the old root for a path. It’s good wood. You can count the rings as you go along. There’s one missing. I counted three times.' },
    },
  },
};

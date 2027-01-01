# Voices

How people in the Ninefold talk. Read this before adding a line. Everything said across the table is in `src/data/talk.js`; what townsfolk say is in `src/data/folk.js` and `src/data/roads.js`; `src/game/say.js` decides which line is said when.

## Why this exists

The first version gave everybody the same voice. Nearly every line closed on a clever saying, so fifty people sounded like one person being wise at you, and what they said after a match had nothing to do with the match. The rules below are there to stop that coming back.

## Rules

1. **Say a thing somebody would say.** Read it out loud. If it belongs on a cushion, cut it.
2. **No closing sayings.** End on something ordinary, a question, or halfway through a thought.
3. **No "it isn't X, it's Y", no "everyone forgets", no neat lists of three.** One in the whole game is a line. Five is a habit.
4. **Contractions.** Only the Dealer does without them.
5. **Concrete things.** A boot, a hat, a camel called Precious. Not "the sea", "the dark", "the world".
6. **People want something.** It is nearly always small, and it is hardly ever the plot.
7. **It has to be true when it is said.** A line about a close match is only used after a close match. Do not write "you always" or "as I said yesterday" unless the code checks.
8. **`{c}` is a card's name, and players rename cards.** Never write "a {c}".
9. **Rules of the game go in plainly.** If a line teaches a rule, the rule is right and the sentence is short.
10. **Clues stay exact.** Lamp, bell, stone, lantern and wind orders, the numbers in the testimonies, Orange Row: puzzles depend on them.

## When each line is said

| Key | When |
|---|---|
| `intro` | the first time you meet |
| `again` | another visit (two, turn about), and straight after a match with them |
| `lose` | the first time you beat them |
| `beaten` | later wins: as usual, close (a card apart or level), a rout (they keep two or fewer), or one card of yours took three or more |
| `win` | they beat you: as usual, close, or a rout |
| `mem` | the card you keep bringing, who is ahead, a close last match. Once for each match played |
| `TURNED` | once, when their Hold has turned to you |
| `gossip` | when asked for news |

Nobody says the same thing twice running after a match. If there is nothing new to say, they say nothing. On a visit they bring up one thing at most.

## Hints

`src/data/hints.js` and the `hint`, `more` and `tell` of each sign. Pim is the one talking, so the words are short, and he says what he thinks.

- The first step is a nudge. It says what sort of thing this is, never what to do about it.
- The second narrows it down: who to ask, or where to look. No numbers.
- The third is the plain answer, with nothing clever in it. Somebody who has asked three times wants to get on.
- A hint is only ever about something the player has already come across. `src/game/hints.js` decides that from the save, and `tests/hints.test.js` checks it.

## Who they are

| Who | What they want | How they talk |
|---|---|---|
| Pim | to be let off work | rushes, interrupts himself, "look!" |
| Hesper | company, and not to be asked about the box | "dear"; kettle, chairs; looks things up |
| Corvane | the lamps lit on time | short, correct, paperwork |
| Wren | to beat you, later to find the street | rude when she likes someone; "fine"; never admits it |
| Magpie | to trust her memory | warm, brisk, notebook, knees |
| Ansel | to keep something | polite, apologises; less blank each time you meet |
| Dorrit | a sit-down | chatty, salt, miles |
| Ives | his beach | makes up laws; boots, crabs |
| Isolde | not to be found | low voice, business |
| Tamsin | you to drink some water | examines you |
| Burr | to hear the root | loses the thread; "hm?" |
| Gardener | what is left over | few words, unsettling, dirt |
| Oona | to be nine at you | shouts, boasts, beetles |
| Hob | quiet | "sorry"; says about five words |
| Thistle | visitors, quietly | whispers, delighted |
| Imre | someone to talk to | flustered, brushes, pencil |
| Nahla | the missing hour | exact times, ink |
| Dunya | to be rid of Precious | complains about camels |
| Petrus | the twelfth mark | tired, "eleven" |
| Bashir | you to drink first | kind, unhurried |
| Ossian | anybody at all | grand old lady, bone jokes |
| Bly | the next tune | sings, apologises for singing |
| Loris | to be asked why | calm, practical, wet |
| Cressida | the light while it lasts | no spare words |
| Tobin | to drift | slow, passengers' stories |
| Chorister | another voice | stage directions, songs |
| Sable | an audience | "darling" |
| Osric | the curtain shut | low, sorry, tired |
| Nyx | your watch | gives it back |
| Bertrand | you to have a coffee | customers, cups, "it wasn't me" |
| Tacet | to tell you something | mimes, in brackets, with a biscuit |
| Sorrel | to read you correctly | files, honest about it |
| Ilse | another stone on | four words |
| Pip | to talk | breathless, exclamation marks |
| Jonna | to hit something | cheerful, loud, pies |
| Adaeze | you to be stronger | blunt orders |
| Garnet | a rhyme | treats everything as material |
| Dov | something other than fire | reads out the log |
| The Night Foreman | a signature | rota, shifts |
| Rook | to be a bit late | friendly, flying |
| Isaura | the sound | counts, listens |
| Zephyrine | you to let go of the rail | dares |
| Ambrose | nothing to happen | forms, premiums |
| The Kite-Keeper | her to come down | the line, soup |
| The Dealer | the debt settled | CAPITALS, NO CONTRACTIONS, PLAIN WORDS |

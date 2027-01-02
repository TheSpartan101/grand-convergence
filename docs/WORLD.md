# The walkable world

One continuous map, three by three regions of 44 by 32 tiles, with no loading between them. The centre is blank until eight Holds have turned.

## What is in it

- 8 regions, each with a settlement, a village, a road between, and a cave or dungeon; plus the centre court.
- 56 card opponents (45 different people; three rivals and Hesper appear more than once) and 30 people who do not play.
- 8 champions. Each has a Crest of Mastery and a board that rewards something different. Adaeze and Isaura are fought in two stages.
- 8 order puzzles, whose answer is always told somewhere else in the region. Seven open a gate or stairway into the hidden part of a dungeon. The frozen stacks are also a sliding-ice puzzle.
- 10 errands, 8 trades, 32 chests, 8 wild creatures, and 4 mysteries that need pieces from several places. Three of those cross regions.
- 3 rivals with their own stories: Wren (racing you, then looking for her mother's city), Magpie Oduya (a former champion who fears she is losing her memory, and is not), Ansel Grey (of the Quiet Hand, who starts keeping his memories).

## Growing (cycle 1)

- **Renown**: ten levels, counted from firsts only (new people beaten, places, errands, secrets). It is worked out from the save each time, so repeating anything adds nothing.
- **Habits**: three paths of four, nine points to spend. None changes a card's numbers.
- **Standing**: each region counts what you have done there. Trusted (half) earns the region's keepsake from its champion; one of ours (85%) earns a card. All eight earn The Walker of Nine Roads.
- **Keepsakes**: eight, one per region. One rides with a hand and uses 1 or 2 of its 11 weight. Ten opponents carry one. They are not used in the Halls.
- **Binding**: a bench in each settlement knows two recipes. Motes come from 40 blooms and from first wins; there are enough for every binding without repeating a match.

## Breeding (cycle 2)

Rules are at the top of `src/engine/breed.js`; eggs are in `src/game/nest.js`; pictures in `src/ui/chimera.js`. A child is worked out entirely from its id (`x1.crab.heron`), so a save or a match code holds only the id, and a made-up one is refused. `tools/cutouts.mjs` must be run again whenever a plate changes.

A grandchild can only show four creatures if its parents were joined the other way from itself. `keeps` in `src/ui/chimera.js` says who would be lost; `scrap` finds anyone who is left with less than 30% of their half; both are set in the mend as cameos, two at most.

A child shows a face if either parent has one. `src/ui/facing.js` says which way each of the hundred looks. When an even break would leave nobody's face, one parent of a side-by-side child turns round, and in a child made one above the other whoever has the face is kept whole and wears, or stands on, the other.

## Lessons (cycle 3)

`src/data/lessons.js` has every lesson. One played at the table is a list of positions: who is already down, what is in hand, and a test of what the placement did. `tests/lessons.test.js` finds an answer to each and makes sure at least half the placements are wrong. `node tools/e2e.mjs lessons` takes them all in a browser, wrongly first. A new law or kind of ground needs a lesson, or the tests fail.

## Homecoming (cycle 3)

`src/game/home.js` holds the rules, `src/data/hearths.js` the words, `src/ui/world/hearth.js` the pages. `homes` in the save lists who lives where. `things(S, region)` in `src/world/index.js` adds them to what is on the map; always ask it, not `area(region).objs`, when the question is what the player can see or touch. They stand only on open ground that has nothing within a step of it (`bedsOf`), so they can never close a path, and `tests/home.test.js` walks every region to prove it. Time is counted in matches played, never in hours.

## Progress gates

| Gate | Opens when |
|---|---|
| A region | A region beside it has turned. After the first, there is always more than one way to go |
| A champion | You have beaten three other players in that region |
| The Book of Kin | Your fifth crest. The second part of each chapter opens with the sixth, the third with the eighth |
| The centre court | Eight crests |
| The nest, and most of the Halls | Crest by crest, from the first to the fourth. `src/data/steps.js` lists what opens when; `src/game/steps.js` has the rules. Once open it stays open, and saves from before part 53 have all of it |
| The door | You win the three finals. The dial wants the number no Keeper gave you |

Losing never costs a card or a crest. After two losses to a champion the result screen says what their board rewards. Losing the second stage of a champion's match lets you retry that stage.

## How hard is everyone?

`node tools/road-check.mjs`, 24 matches each against the real match set-up. The player is the game's own AI at a middling level with a general-purpose hand, so read these as relative difficulty (measured before keepsakes; see `BALANCE.md` for the ten who changed), not as what a person will score.

```
cairn        ansel3               level 4  won 88%
cairn        ilse                 level 4  won 50%
cairn        pip                  level 3  won 96%
cairn        sorrel               level 4  won 50%
cairn        tacet                level 3  won 79%
cindermarch  adaeze stage 1       level 4  won 42%
cindermarch  adaeze stage 2       level 4  won 38%
cindermarch  dov                  level 4  won 92%
cindermarch  foreman              level 5  won 21%
cindermarch  garnet               level 4  won 33%
cindermarch  jonna                level 4  won 29%
cindermarch  magpie3              level 4  won 63%
cindermarch  wren3                level 4  won 33%
gloamgate    ansel2               level 3  won 54%
gloamgate    bertrand             level 3  won 88%
gloamgate    nyx                  level 3  won 92%
gloamgate    osric                level 4  won 67%
gloamgate    sable                level 4  won 29%
hollowmere   bly                  level 3  won 58%
hollowmere   chorister            level 4  won 17%
hollowmere   cressida             level 3  won 63%
hollowmere   loris                level 3  won 63%
hollowmere   magpie2              level 3  won 46%
hollowmere   tobin                level 3  won 50%
hollowmere   wren2                level 3  won 75%
lanternquay  corvane              level 2  won 50%
lanternquay  dorrit               level 1  won 83%
lanternquay  hesper               level 2  won 58%
lanternquay  magpie1              level 2  won 58%
lanternquay  pim                  level 1  won 92%
lanternquay  salt                 level 2  won 58%
lanternquay  smuggler             level 3  won 29%
lanternquay  wren1                level 2  won 92%
ossuary      bashir               level 2  won 88%
ossuary      dunya                level 2  won 75%
ossuary      imre                 level 3  won 50%
ossuary      nahla                level 3  won 58%
ossuary      ossian               level 3  won 58%
ossuary      petrus               level 3  won 50%
rootholm     ansel1               level 2  won 58%
rootholm     burr                 level 3  won 33%
rootholm     gardener             level 4  won 29%
rootholm     hob                  level 2  won 83%
rootholm     oona                 level 2  won 71%
rootholm     tamsin               level 2  won 88%
rootholm     thistle              level 3  won 25%
skarnspire   ambrose              level 4  won 25%
skarnspire   isaura stage 1       level 5  won 13%
skarnspire   isaura stage 2       level 5  won 8%
skarnspire   quill                level 4  won 13%
skarnspire   rook                 level 4  won 21%
skarnspire   wren4                level 5  won 17%
skarnspire   zephyrine            level 4  won 8%
unwritten    ansel4               level 5  won 63%
unwritten    magpie4              level 5  won 25%
unwritten    redactor             level 5  won 8%
unwritten    wren5                level 5  won 21%
```

Skarnspire is meant to look like that. A mixed hand struggles because the region rewards five cards of one faction. With a Storm hand (Thunder Roc, Voltsteed, Kite Fox, Cliff Swift, Tempest Drummer), over 24 matches each: Isaura stage one 58%, stage two 88%; Rook 63%; Zephyrine 58%; Ambrose 54%; Wren 38%.

## The world in words (cycle 3)

`src/world/look.js` lists what is near, which way and how many steps, with no drawing in it; `src/ui/world/around.js` shows it. Any new kind of object needs a line in `nameOf`, and a test fails if one is missing.

## The map and the chronicle (cycle 3)

`src/ui/world/chart.js` draws the map from `WD.area` tiles, at whatever size the screen needs, and keeps the last one until something is found or won. A new kind of house or landmark needs a drawing in `house` or `MARK` there.

A Hold that has turned is shown as a painting, `assets/table/atlas-<region>.webp`, made by `tools/atelier/atlas.js` over the same tiles. If you move anything in a region, `tests/atlas.test.js` fails and says how to paint it again. Creatures on the map are placed by hand, in tiles, in `LOOK`.

`src/game/chronicle.js` is told nothing. Each time the game is saved, `witness` compares what is true with what is already written in `s.log` and adds the difference. To record a new kind of thing, add it to `facts` and to `tell`. The log stops at 220 entries; the small ones go first.

Each Hold's table is a tapestry of that Hold across all nine squares (`tools/atelier/looms.js`), drawn only in the cloth's own colours and woven over, so a card, a number or a mark is always the clearest thing in a square.

An unknown square carries hearsay (`src/data/hearsay.js`): a line the mapmaker was told and a drawing of it (`tools/atelier/rumours.js`). Each is a little wrong and a little right, and none of them names the place. Lanternquay has none because every game begins there. The Unwritten has none because nobody has heard anything about it, and that is the point of it.

## Decisions (cycle 3)

One so far, in Rootholm. `src/data/choices.js` holds the scene, the two ways and what each changes; `src/game/choices.js` makes it, once, and stores it as `chose: { rootholm: 'grow' | 'cut' }`. Anything in the world can depend on it: conditions take `chose: [region, way]` and `unless: [region, way]`, and an object's `says` list gives it other words. `tableFor` swaps the brambles on ordinary tables. The pictures are in `src/ui/world/roots.js`.

Things added to a region after it was first released go in its `spec.later`, with trees removed by `spec.clear` and new water added by `spec.flood`. All are applied after the wood is grown, so nothing that was already there moves.

## Guardians (cycle 3)

Four so far: the Grove That Walks in Rootholm, the Light That Turns off Lanternquay, the Slow Hand in the bay at Hollowmere, and the Hungry Forge in Cindermarch. `src/data/trials.js` holds who it is, its hand, rules and words; `src/game/trials.js` says what mood it is in (`asleep`, `up`, `rests`) and deals the match; `src/engine/laws.js` holds the law itself, which is ordinary deterministic engine code, so previews, replays, match codes and opponents all follow it without special cases. Each stands in its region as an object of kind `hill`, drawn by `colossus` in `src/ui/world/view3d.js`; `src/ui/world/giants.js` shuts its eyes or puts out its lamp while it sleeps, and says how deep it lies in the water. `goal` and `awe` in the same view move the camera back as you come near. `tests/guardian.test.js` checks the law and the trial; the browser suites `guardian`, `lighthouse`, `slowHand` and `furnace` wake each one and play it to a win.

What a placement would do under a law is worked out in `src/game/foretell.js`, from the engine's own account of the turn and from how the turn ends. The board's highlights and the line under it both come from there.

To add another: an entry in `TRIALS`, a law in `LAWS` with `setup`, `next` and `after`, a keepsake with `trial: true` and its painting, and an object of kind `hill` in the region's `spec.later`.

## The hours

`src/world/hours.js` keeps the time in `world.min`, in minutes since the journey began; `pass` moves it on and `until` rests. `KEPT` lists the regions that keep an hour of their own. `light` says how much dawn, day, dusk and night there is, and `atHour` in `src/ui/world/view3d.js` lays that over the region's own mood. Nothing in the rules, the people or the shops may depend on the hour. The browser suite is `hours`.

## The weather

`src/world/weather.js` works the weather out from `world.min` and the region, so nothing is saved. `SKY` says what falls in each region, how often, and how wet the ground always is there. A day has four parts of six hours, and each has one `spell` or none. `weather(s, region)` gives `{ kind, fall, more, wet }`, each number from 0 to 1, and `sky` puts it into words.

`under` in `src/ui/world/rain.js` lays a spell over the light of the place, and `umbrella` decides who remembered one. In `gl.js`, `pool` decides which pixels of ground hold water. The same function cuts holes in the upside-down land, which is how a puddle can show what stands beside it. Paved ground has alpha 248 in a ground square, and ice 244. Nothing in the rules, the people or the shops may depend on the weather. The browser suite is `weather`.

## The edge of the world

Past the last tile of the Ninefold, `beyond` in `src/ui/world/tiles.js` paints the chart's border, its torn margin and the table. Nothing stands there and nobody can walk there.

## Signs (cycle 3)

`src/data/signs.js` holds the sixteen signs: where, what it looks like, the words, three steps of hint (`hint`, `more`, `tell`) and one condition. `src/game/signs.js` reads them: `shows(S, card)` is the only test of whether a creature is out. `withSigns` in `src/world/index.js` places each pair when a region is built, on open ground that can be walked to and seen from the camera, three to eight steps apart. The marks are drawn in `src/ui/world/traces.js`. To add one, add an entry, a drawing and, if the condition is a new kind, one line in `TEST`; `tests/signs.test.js` then covers it.

## The story and its plates

`SCENES` in `src/data/world.js` holds every scene as lines of `[speaker or null, words, plate]`. A line with a plate shows that painting over the words, and it stays until a line names another. `TALES` names the scenes for the journal's "The story so far", and `tales(save)` in `src/game/chronicle.js` decides which have been told. The plates are drawn in `tools/atelier/story.js` and `tools/atelier/endings.js`; paint one with `node tools/atelier/make.mjs plate-kettle`. A test fails if a scene has no plate, a plate has no picture, or a scene has no place in the story so far.

## The Book of Kin (part 54)

Breeding makes 791,980,300 different cards: 100 printed, 19,800 children, and 791,960,400 children of whom at least one parent was bred. Even at an egg a match nobody could ever hatch them all, so the Book collects them by the part, not by the card.

| Part of a chapter | Who is in it | How many | Who can write it |
|---|---|---|---|
| First | The printed card's children with the other 99 | 198 | The printed card |
| Second | The printed card with anybody's child | 39,600 | One of its children |
| Third | One of its children with anyone at all | 7,880,004 | A child of one of its children |

A card belongs to the chapter of its first printed ancestor: follow the left or upper parent down until there is no parent left. Every possible card is in exactly one part of one chapter (`tests/kin.test.js` adds them up).

The save keeps one small number for each chapter, from nothing to three, and the number of seals. Cards bred by hand are counted singly until the part they belong to is written. Nothing is ever listed: to look somebody up, `src/game/kin.js` thinks of cards that would be in the Book and keeps those that fit.

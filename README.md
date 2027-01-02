# The Grand Convergence

A strategic collectible card adventure you walk around in. Eight regions, 100 cards, one blank square in the middle of the map.

**Play it:** [grand-convergence.grandconvergence.workers.dev](https://grand-convergence.grandconvergence.workers.dev/)

It has no accounts, no purchases, no adverts and no tracking. Progress is kept in the browser. The game asks nothing of any server while you play; at the address above there is also a board of the day's scores, which hears from you only if you press the button that says so.

## Run it

```
npm install            # only esbuild, for bundling
npm run build          # writes dist/; open dist/index.html in a browser
npm test               # rules, AI, story, map and save tests
npm run e2e            # browser tests, all suites, desktop and phone (needs Playwright and Chromium)
npm run e2e -- firstRegion,cairn     # just some suites
```

Controls: arrows or WASD to walk, E or Space to use what is in front of you, L to hear what is around you, J for the journal, M for the map, N for the sound. Or tap where you want to go, and tap people and things to use them.

## How it fits together

| Folder | What it holds | Rule |
|---|---|---|
| `src/engine` | Rules, AI, seeded random numbers | Knows nothing about the page or the story. `rules.js` is the only place a match is decided |
| `src/data` | Cards, people, Holds, dialogue, errands, puzzles | Data only. `roads.js` holds everyone added with the walkable world |
| `src/world` | One file per region, plus `build.js` (description to tiles) and `index.js` (questions about the map) | No drawing |
| `src/sound` | The score and the instruments. All of it is worked out at run time | No page access. `npm test` plays every bar; `node tools/listen.mjs` records any place to a file and measures it |
| `src/game` | Saves, rewards, story progress, the journal | No page access |
| `src/ui` | Screens, the match table, audio; `ui/world` draws and walks the map | The only code that touches the page |
| `board` | The world's board of scores: the service, its front door and its privacy page. Open since 1 January 2027, at the address above only. Every push to `main` puts a new version up there. Plan in `docs/WORLDWIDE.md` | Runs on a host, not in the page. Keeps as little as it can about anybody: read `docs/BOARD-IMPACT.md` before changing what it stores |
| `tools` | Build, browser tests, balance simulations, art | Never shipped |

## Common changes

- **A new card:** add it to `src/data/cards.js`, its name in two halves to `src/data/names.js`, and a painter to its region's file in `tools/atelier`. Then `npm run art -- <id>` makes the picture and the cut-out that bred cards use. Tests check that it is legal and can be obtained.
- **A new player on the road:** add them to `ROAD_PLAYERS` and `ROAD_LOOKS` in `src/data/roads.js`, place `{ k: 'npc', id, x, y }` in a region, describe their face in `tools/atelier/faces.js` and run `npm run art -- who-<id>`.
- **Boards and squares:** `tools/atelier/table.js`, then `npm run art -- board-<region>` or `tile-<element>`.
- **The painting of a region:** `tools/atelier/lands.js`, then `npm run art -- wide-<region>`. It stands behind the pages, the table and the banners. `node tools/scenes.mjs <region>` photographs the walkable one, to compare.
- **A new place:** edit the region's `ops` and `objs`. `tests/map.test.js` walks the whole map and names anything that cannot be reached.
- **A keepsake, habit, binding or regional gift:** `src/data/keepsakes.js` and `src/data/growth.js`. A keepsake also needs its effect in `rules.js`; `tests/growth.test.js` checks each one and that motes, standing and levels can still all be reached.
- **A hint:** the words are in `src/data/hints.js`, three steps each; `src/game/hints.js` decides from the save which ones apply. `tests/hints.test.js` checks that the last step is true and the first two do not give it away.
- **A lesson:** `src/data/lessons.js`. **What opens when:** `src/data/steps.js`.
- **The room behind a page:** `tools/atelier/parlours.js`, then `npm run art -- wide-in-<page>`. Its windows are in `panes.js`.
- **Balance:** `node tools/breed-check.mjs` measures bred cards against printed ones.  `node tools/keep-check.mjs` measures what each keepsake is worth.  `node tools/road-check.mjs` plays every opponent with a sensible hand. `ONLY=isaura HAND=roc,voltsteed,kitefox,swift,drummer` tries another.

## More

`docs/WORLD.md` the walkable world. `docs/AI.md` how opponents think. `docs/BALANCE.md` and `docs/MECHANICS.md` what was measured, and what was thrown away. `docs/AUDIT.md` faults found. `docs/ROADMAP.md` what is next. `CHANGELOG.md` what changed. `KNOWN_ISSUES.md` what is wrong today.

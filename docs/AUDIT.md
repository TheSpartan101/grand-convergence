# Forensic audit (Part 2)

Everything here was measured on this code by running it. No person has playtested the game; the "persona" notes are reasoning, not observation.
Rerun with `node tools/audit.mjs`, `node tools/simulate.mjs 1200 4`, `node tools/tune.mjs seats 280`.

## Confirmed defects, all fixed

| # | Severity | Finding | Evidence | Fix |
|---|---|---|---|---|
| 1 | Critical | Most matches were decided by the tie-break, not by the score | 60% of 300 level-4 matches finished 5-5 | The Vow (see MECHANICS.md). Now 29% |
| 2 | Critical | Two AI levels were far weaker when they opened | Level 1 and 3 openers won 27% and 29% | Exact search began at an even number of cells, which is always the second player's turn. All levels now start at an odd number. Now about 46-50% |
| 3 | High | Bulwark was a dominant ability | 58% win rate; three of its cards were in the top four. Cutting their numbers did nothing (57.5%) | The Law of Ten now goes through shields. Now 50.4% |
| 4 | High | The Ossuary board favoured the opener | 69% opener wins: "the last three cards" gives the opener two of them | Long Dusk covers four cards, two each. Now about 54% |
| 5 | High | Hollowmere's board favoured the opener | 73% at 80 games | Elements moved from corners to edges, Vow added. Now about 53% |
| 6 | High | The Cup crashed for new players | Found by the browser test: too few opponents of the right level to fill eight places | The field is always filled from the weakest upward |
| 7 | High | A still mouse could steal the preview after a tap | Reproduced on a touch profile: preview jumped to another cell | Only real mouse movement previews |
| 8 | Medium | Late opponents were a wall for a mid-strength player | A level-3 player with a fair hand beat Isaura 3-10% of the time | A difficulty setting that changes only how well opponents play |
| 9 | Medium | Leaving before the first card lost the match | Code reading | It is now kept |
| 10 | Medium | Cards on wide screens were clipped to ovals, phone menu overlapped | Screenshots | Fixed |

## Still true

* **The opening is close to solved.** Strong play opens in a corner almost every time (97-100%). No mechanic tested changed that. It does not decide matches (opener wins 50.1%), but it does make first moves look alike.
* Opponents cannot foresee a player's undiscovered Concord. This is deliberate: it would be hidden information.
* Single cards carry a margin of error of about 4 points, so rankings in the middle of the table mean nothing.

## Subjective concerns (judgement, not defects)

* Ten rules are too many at once. The world introduces them a region at a time and the rules sheet lists only those in force.
* Hidden numbers behind Concords may feel arbitrary to an expert. They can be switched off at your own table.

## Five imagined players

| Player | Likely friction | What was done |
|---|---|---|
| New to card games | Does not see why a capture happened | Every capture shows its sum or comparison; placements preview |
| Collector | Wants to know where things are | The inspector says where each missing card is found |
| Competitive | Dislikes luck and paid power | No random draws, no packs, no purchases; same weight limit for everyone |
| Story first | Gets stuck on a hard Keeper | Gentle setting; losing costs nothing |
| Ten minutes at a time | Loses progress | Saves after every card and resumes mid-match |

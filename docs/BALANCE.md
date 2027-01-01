# Balance

Latest full run: 4,800 level-4 AI matches, random legal hands of weight 10-11, all advanced rules. Raw data: `balance.json`.

* Opener wins **50.1%**. Draws 0. Level scores settled by the heart: 29.4%.
* Every one of 75 cards wins between **45.7% and 56.1%** (about 640 appearances each, margin about 4 points).
* Abilities: all within 45-52%.

## Framework

1. Rarity buys *shape*, not strength. A hand weighs at most 11, so a legendary is paid for with commons. Win rate by rarity stays within 49-51%.
2. A card outside 45-56% over 4,800 matches is changed. If its numbers do not move it, the ability is the problem.
3. A board outside 45-58% for the opener over 240 matches is changed.
4. Every ability needs an answer another player can see coming. Bulwark had none until the Law of Ten went through it.

## Why the heart breaks ties

Without a tie-break half of all matches drew. Alternatives measured: last capture (opener 62-71%), first capture (31-45%), lighter hand (64-67% to the lighter hand). The centre cell was the only fair one, and the Vow has since halved how often it is needed.

## Cycle 1: 25 cards, two abilities, eight keepsakes

3,600 matches at level 4 with random fair hands (`node tools/simulate.mjs 900 4`), before a final +1 to the two weakest new cards: opener wins 51.0%, level finishes 28.9%, every card between 43% and 57%. Reach cards win 48.5%, Tithe cards 47.3%.

What a keepsake is worth to someone who gives up its weight in cards (`node tools/keep-check.mjs`, 240 to 480 matches each, margin 4.5 to 6.3 points). 50% means it is worth exactly what it costs.

| Keepsake | Weight | Anywhere | In its own region |
|---|---|---|---|
| Trimmed Wick | 1 | 55% | 52% |
| Thorn Buckle | 2 | 53% | 56% |
| Dusk Candle | 2 | 54% | 59% |
| Tide Glass | 1 | 46% | 60% |
| Smoked Lens | 2 | 47% | 60% |
| Hobnails | 1 | 43% | 65% |
| Kiln Glove | 1 | 53% | 49% |
| Weathervane | 1 | 48% | 50% |

Three were changed after measuring: Buckle and Candle went from weight 1 to 2, and Lens from any card at weight 1 (67%) to commons only at weight 2.

Opponents who now carry one, against the same middling player with **no** keepsake (`road-check`, 20 to 60 matches each): Burr 28%, Osric 28%, Sorrel 34%, Adaeze 50% then 30%. Three more were given one and had it taken away again because it made them too hard: Petrus, Sable, and Isaura, whose Weathervane removed the one weakness of her own board (her second stage fell from 88% to 30% against a Storm hand, and the browser test, a strong player, lost to her 14 times running).

## Cycle 2: bred cards

One card in a fair hand is swapped for a child of the same weight (`node tools/breed-check.mjs 480`, 480 matches each, margin 4.5 points). 50% means exactly as good as a printed card.

| Weight | Any child | Best-shaped of 25 |
|---|---|---|
| Common | 51.5% | 51.5% |
| Uncommon | 45.8% | 51.3% |
| Rare | 44.4% | 49.2% |
| Legendary | 46.3% | 48.8% |
| With a woken ability | 46.7% | 50.6% |

So a careless pairing is slightly worse than a printed card and a careful one is level. Breeding buys shape, not power. Grandchildren follow the same strength limits but were not measured separately.

## Cycle 3: the first Guardian

`node tools/trial-check.mjs 300`, 300 matches a row, with the Guardian thinking at level 4. "Sensible hands" are six hands a player could own by then; "any full hand" is a random one of full weight.

| Player | Hand | Wins |
|---|---|---|
| Beginner | sensible | 3.7% (margin 2.1) |
| Middling | sensible | 40.7% (margin 5.6) |
| Middling | any full hand | 52.3% (margin 5.7) |
| Strong | sensible | 91% (margin 3.2) |

The aim was 25 to 50% for a middling player with a sensible hand. The Grove walks 3 to 5 times a match, takes about half a card by itself, and is rarely taken from its side.

The Guardian always places first. When it walked every other card and the opener alternated, going first won about 3% of matches, so both were changed.

The **Grove Seed** was measured six ways (`keep-check`, 800 matches each after the first, margin 3.5 points, against 51.5% with no keepsake). Growing by 1 for two turns at weight 2: 42%. The same at weight 1: 47%. Growing for three turns: 47%. Walking one cell at weight 1: 45%. Walking one cell and arriving with +1, at weight 1: 45%. The same at weight 0: **51% anywhere, 54% in Rootholm**. The last is the one in the game.

## Cycle 3: the second Guardian

`node tools/trial-check.mjs 300 lanternquay`, 300 matches a row, with the Guardian thinking at level 5.

| Player | Hand | Wins |
|---|---|---|
| Beginner | sensible | 6.7% (margin 2.8) |
| Middling | sensible | 47.3% (margin 5.6) |
| Middling | any full hand | 31.3% (margin 5.2) |
| Strong | sensible | 100% of 300 |

The Light lights a card for its own side about 5 times a match, which takes about one card by itself, and it changes hands about twice.

The first version lit one cell a turn and added nothing. It took only 0.5 cards a match, and a middling player won 82%. Adding 1, 2 or 3 to the lit card hardly changed that, because the stronger player simply took the Light. Lighting two opposite cells doubled how often it mattered, and a better hand for the Guardian did the rest. Letting the player open was tried and dropped: a middling player then won 1%, since whoever plays last has the last word on who holds the middle.

The **Pilot Flame** (`keep-check`, 800 matches, margin 3.5 points, against 51.5% with no keepsake): **50.6% anywhere, 52.1% in Lanternquay**, at weight 1.

## Cycle 3: the third Guardian

`node tools/trial-check.mjs 300 hollowmere`, 300 matches a row, with the Guardian thinking at level 4.

| Player | Hand | Wins |
|---|---|---|
| Beginner | sensible | 6% (margin 2.7) |
| Middling | sensible | 48.3% (margin 5.7) |
| Middling | any full hand | 47% (margin 5.6) |
| Strong | sensible | 78.7% (margin 4.6) |

The Hand takes about 4 cards a match for whoever holds it, and changes sides about 1.7 times. Whoever holds it at the end nearly always wins, so the match is a fight for the middle in which nothing beside it stays put.

At level 5 a middling player won 15% and a strong one 32%. What the Guardian held mattered much less than how far ahead it thought: five other versions at level 5, with weaker hands or fewer rules, gave a middling player between 0% and 31%. Going down one level was enough by itself, so its hand and rules are the first ones written.

The **Eighth Ring** (`keep-check`, 800 matches, margin 3.5 points, against 51.5% with no keepsake): **55.4% anywhere, 52% in Hollowmere**, at weight 0. At weight 1 it was 46.2% and 47%.


## Cycle 3: the fourth Guardian

`node tools/trial-check.mjs 160 cindermarch`, 175 matches a row, with the Guardian thinking at level 5.

| Player | Hand | Wins |
|---|---|---|
| Beginner | sensible | 8% (margin 4) |
| Middling | sensible | 42.9% (margin 7.3) |
| Middling | any full hand | 56% (margin 7.4) |
| Strong | sensible | 93.7% (margin 3.6) |

The Forge makes about three joins a match, and about one in four of them is between rivals. At level 4 a middling player won 77%.

The **Hot Rivet** (`keep-check`, 800 matches, margin 3.5 points, against 51.5% with no keepsake): **58% anywhere, 53.8% in Cindermarch**, at weight 1 and giving 2 to both cards. The first version gave 1 and weighed nothing. A first look at it, 400 matches with different hands for each line, suggested 57% in general and 44% in Cindermarch; the same hands played with and without it (1,146 matches a line) showed it was worth 0 to 2 points everywhere, which is not much of a reward.

## Cycle 3: ranks

Both sides played at level 2 with random full hands, 1,164 matches a row, margin about 2.9 points. Choices were made the way a strong player might: points moved from the lowest edge to the highest.

| Your hand | Rival's level | Wins |
|---|---|---|
| All at rank 3 | 1 | 53.1% |
| All at rank 3 | 5 | 49.6% |
| All at rank 5 | 1 | 61.6% |
| All at rank 5 | 3 | 59.6% |
| All at rank 5 | 5 | 57.2% |
| Nobody has grown | | 49.9% |

## Cycle 3: the decision in Rootholm

It changes the brambles on ordinary tables there. 400 matches a row between random fair hands (margin 4.9 points):

| Table | Opener wins | Ends level | Level 4 beats level 2 |
|---|---|---|---|
| As it was, two brambles | 56.3% | 27.5% | 89.8% |
| Grown, four | 54% | 29% | 92% |
| Cut, none | 55.5% | 32.8% | 90% |

No difference is larger than the margin, so neither way is the better one to play on. The two creatures are the same rarity but were not measured against each other.

## Survival's trades (part 26)

Computer against computer, the climber playing at level 4, always taking the trade that adds the most to its numbers.

| Hand | Trades | Climbs | Average landings | Best |
|---|---|---|---|---|
| The starting five | no | 332 | 3.91 | 11 |
| The starting five | yes | 275 | 4.42 | 12 |
| Five strong cards | no | 271 | 4.64 | 10 |
| Five strong cards | yes | 284 | 4.48 | 10 |

Trading helps a thin collection a little. For a good one these runs show no clear difference, because the weight limit still holds.

## Breeding on the first evening (part 53)

`node tools/early-check.mjs` breeds from the seven starting cards and nothing else, takes the best hand it can find, and plays it against the eight people of Lanternquay (120 matches each, a middling player, margin about 9 points for one person and 3 for all eight).

| Hand | Weight | Wins against the eight |
|---|---|---|
| As dealt | 5 | 87% |
| With children | 11 | 82% |
| With children of children | 11 | 97% |

First children are no stronger than the cards a beginner has. Children of children are: with a few shards and a few matches, nobody in the first region could stop them. So a line of two generations waits for the third crest, and rare and legendary children for the second and fourth (`src/data/steps.js`).

## How long the Book of Kin takes (part 54)

`node tools/book-check.mjs [players] [level]` plays evenings with the Book until nothing is left to write. Eight players at each level, every printed card already met and every part open:

| Player | Matches won | A million cards | A hundred million | All 791,980,300 |
|---|---|---|---|---|
| Novice | 7% | 27 to 33 matches | 43 to 50 | 89 to 94 matches |
| Sharp | 40% | 22 to 25 | 31 to 35 | 62 to 67 |
| Master | 66% | 20 to 22 | 27 to 31 | 56 to 60 |

Winning helps, since more of the ten are yours at the end, but losing every time still fills it. There are 300 parts to write and five or six are written in a match. Ordinary matches write in it too, so somebody who has played to the eighth crest starts part of the way through. The seals pay 1,350 shards in all, more than half of what is earned on the way.

The player in these simulations is the game's own. Nobody has yet filled the Book by hand.

## Isaura, over many hands

The last match of each late Keeper, played by a middling player with 271 random hands of weight 9 or 10 and no legendaries (margin 4.5 to 6 points): Osric 41%, Sorrel 38%, Adaeze 51% then 42%, Isaura 33% then **17%**. At level 4 her second stage is **33%**, which is what she now plays. Testing her with a few chosen hands had been misleading: the same change looked better or worse by 40 points depending on the five cards.

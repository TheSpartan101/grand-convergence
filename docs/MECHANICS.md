# Mechanics tested

One change at a time against the same baseline, level 4 AI, 240-300 matches per figure, margin about 6 points. `skill` is how often level 4 beats level 2, `level` is how often the score finished equal, `comeback` is how often the player behind after six cards won. Rerun: `node tools/lab/run.mjs 240`.

| Mechanic | Opener | Level | Comeback | Skill | Verdict |
|---|---|---|---|---|---|
| Baseline | 50 | 60 | 33 | 88 | |
| A. Vantage: edge cells give +1 | 46 | 57 | 35 | 92 | Rejected. Meant to break up corner openings; it did not (98% still open there) |
| B. Neighbours (Kinship, Dread, Rally, Concords) | | | | | Already in the game |
| C. Drifting ground: elements move round the edge | 47 | 61 | 31 | 89 | **Kept** for one Keeper. Neutral in balance, readable, makes one region its own |
| D. Offering: bury your own card | 28 | 13 | 22 | 88 | Rejected. The opener runs out of cards |
| E. Rift: seal a cell once | 23 | 51 | 20 | 86 | Rejected. Changing who moves last decides the match |
| F. Truce: block captures for one turn | 28 | 40 | 44 | 80 | Rejected. Lowers skill |
| G. Siege: two hits to capture | 57 | 61 | 13 | 88 | Rejected. Comebacks vanish |
| H. Hidden hands | | | | | Already in the game (Veiled) |
| I. Settling: cards grow in place | 54 | 56 | 31 | 89 | Rejected. No effect worth a rule; Ripen covers it |
| J. Quarter turn: rotate one card | 38 | 49 | 34 | 94 | Rejected with regret. Best for skill, but unfair in all three timings tried (38, 34, 64) |

## The unexpected discovery: five original ideas

Scored 1-5 by judgement for originality, depth, accessibility, feasibility, replay value.

| Idea | O | D | A | F | R | Total |
|---|---|---|---|---|---|---|
| **The Vow.** Before the first card each player names a cell aloud; hold yours at the end for one more point | 4 | 4 | 5 | 5 | 5 | 23 |
| **Echo.** Each placement repeats the last capture's direction elsewhere on the board | 5 | 4 | 2 | 3 | 4 | 18 |
| **The Ledger.** Captures by ten create a debt the rival may call in once | 4 | 4 | 2 | 3 | 4 | 17 |
| **Twin Tables.** Two boards; a card's back plays on the other one | 5 | 5 | 1 | 2 | 4 | 17 |
| **The Tilt.** The board leans toward the leader and cards slide | 5 | 3 | 2 | 2 | 3 | 15 |

The Vow was built and measured: level finishes fell from 60% to 27%, the opener stayed at 52%, skill and comebacks were unchanged. The order matters: if the opener vows first they win 60%. **Integrated** into the engine. The other four are designs only.

## Guardian laws

A Guardian's law is something the board itself does at the end of every turn, the same for both sides, and always visible in advance.

* **The Grove walks.** It stands on the edge and moves one cell clockwise after every card, closing briars behind it and striking whatever it arrives beside. The question it asks is where not to stand.
* **The Light turns.** It stands in the middle and lights two opposite cells after every card, then turns. A lit card on the Light's side grows and strikes again. The question it asks is when to take the middle, since whoever holds it gets every lit turn until they lose it.
* **The Forge welds.** It stands in the middle and, after every card, joins that card to the next one clockwise round the edge, if neither is joined already. Both gain 1 and from then on they fall together; a mixed pair goes to whoever holds the Forge. The question it asks is who you are willing to be tied to.
* **The Hand gathers.** It lies in the middle and, after every card, draws the whole edge of the board one cell clockwise, cards and gaps alike. Then it strikes whatever has come to rest beside it, for whoever holds it. The question it asks is where a card will be a turn from now, because nothing stays where you put it.

The **Hot Rivet**, the Forge's keepsake, joins your third card to one of your own beside it, if there is one: both gain 2 and fall together from then on. It weighs 1.

The **Eighth Ring**, the Hand's keepsake, does the same thing once: as your second card goes down, the edge turns one cell. Nothing is struck by being moved.

## Principles taken from other games

* Triple Triad: guides agree its Random and Plus rules spread and become a nuisance. Here rules never spread; each table shows its own.
* Go: komi exists because moving first is worth points, and its value was corrected several times from results. Here the seat is measured, and the order of vows is the adjustment.
* Slay the Spire: its makers balanced from recorded matches rather than opinion. Same method here, with AI matches instead of people.
* Balatro: its maker leaves out a score preview because players would lean on it. We preview only the immediate captures, and it can be turned off.

Chess, Inscryption, Hearthstone and Magic informed the design from general knowledge only; nothing about them was looked up.

Sources: [Triple Triad guide](https://goombastomp.com/final-fantasy-viii-triple-triad-guide-mastering-the-card-game/), [Komi](https://en.wikipedia.org/wiki/Komi_(Go)), [Slay the Spire at GDC 2019](https://gdconf.com/news/learn-slay-spires-successful-metrics-driven-approach-game-balancing-gdc-2019), [Balatro's design problem](https://gmtk.substack.com/p/balatros-cursed-design-problem)

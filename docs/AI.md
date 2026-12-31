# Opponents

They search with the same `play()` the player uses and see only what `view()` allows. There is no other source of strength.

| Match-up (200-280 games) | Win rate |
|---|---|
| Level 2 v 1 | 72% |
| Level 3 v 2 | 81% |
| Level 4 v 3 | 70% |
| Level 5 v 4 | 74% |
| Level 4 v 1 | 96% |

**What changed in Part 2.** Threat reading now includes the attacker's ground and abilities, shields are discounted and exposure counts for more. Against the old version: 56.8% (800 games, margin 3.5). Six weightings around that point gave the same result, so this is a plateau for this kind of evaluation; more strength would need deeper search.

**Styles** (1,000 games each at level 4): planner 54, elemental 51, defensive 50, balanced 50, opportunist 48, aggressive 48. No temperament is a gimmick and none dominates.

**Limits.** Level 5 looks four cards ahead and solves the last seven exactly. It opens from a shallow look plus a measured preference for corners. Under veiled hands it imagines plausible hands; it never peeks (tested).

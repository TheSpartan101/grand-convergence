# Known issues

| # | Severity | What | Notes |
|---|---|---|---|
| 1 | High | Nobody has playtested the game | Every difficulty figure is AI against AI |
| 2 | Medium | The world in words has never been tried by someone who uses a screen reader | The Look button and the L key list what is near, which way and how far, and walk you there; what is in reach is announced. Checked only by automated tests |
| 3 | Medium | Strong play still prefers a corner opening | Less than before; see `docs/BALANCE.md` |
| 4 | Medium | Not tried on a real phone | Only on an emulated one, without a graphics chip. The 3D world's speed on real devices is unmeasured. It lowers its own quality when slow, and then falls back to the flat view |
| 10 | Low | Some chimeras are odder than others | Tall, thin or faceless subjects (bells, doors, towers) join less clearly than animals. Every parent and grandparent can now be found in the picture, and a child always shows a face if either parent has one. Which way each card looks was read off the paintings by eye (`src/ui/facing.js`), so a card repainted the other way round needs its line changed there. Among those who show in the body, the smallest share in 180 random bred cards was 18% of a child and 6% of a grandchild |
| 11 | Low | Rematches have not been measured for difficulty | The children people bring weigh the same as the cards they replace |
| 17 | Low | How quickly cards gain ranks is a guess | The advantage of a grown hand has been measured, but nobody has yet played long enough to say whether the ranks come too fast or too slowly |
| 21 | Medium | The board of scores cannot gather every player by itself | The page the game is on lets visitors save nothing that others can see, and blocks calls to other sites. Scores travel as codes that people send each other. A board of everyone is built and switched off; it waits for a second home for the game. See docs/WORLDWIDE.md |
| 22 | Low | A score proves the match, not that it was somebody's first go | Each code is played through before it goes up. Somebody could still practise in another browser first. A change to how the opponents think also makes codes from before it fail, so such a change should wait for a new day |
| 20 | Low | Looking somebody up in the Book of Kin is a search by chance | It thinks of 2,500 cards and shows the twelve strongest that fit. A rare kind may take a few tries, and it does not promise the strongest there is |
| 19 | Medium | No beginner has tried the lessons | Each was checked by the engine and taken in a browser. Whether the words are clear to somebody who has never played is not known |
| 18 | Medium | No one has listened to the music and said whether it is any good | It was written and checked by measurement: every note is in its scale, in tune and free of long clashes with its chord, and every piece is about as loud as its neighbours. That goes for the quiet, lively and music-box versions too. Whether it is pleasant is for ears. Not tried through a real phone's speaker |
| 5 | Medium | No online play | One device, or match codes |
| 6 | Low | Opponents do not weigh Reach threats when judging a position | They see them once they search far enough ahead |
| 12 | Low | Fused pairs favour whoever makes one | In simulation, the only side to fuse wins about 60% of matches, and 26 to 47% of pairs are taken whole |
| 13 | Low | Histories rebuilt from older saves can be incomplete | Only the last 40 matches were kept, so earlier deeds are missing and no match numbers are shown |
| 7 | Low | The game is about 25 MB to download | Nearly all of it is pictures. Play begins after about 6 MB; the rest comes while you play. Until a picture arrives, a small lit grid stands in for it. If a part cannot be fetched you are told once, and the game keeps asking for it |
| 8 | Low | Take back lets you see an opponent's reply before choosing again | Deliberate, once a match, on the road only |
| 9 | Low | A buckled first card has no mark on it | The keepsake is named at the table and in Rules |
| 15 | Low | A turn under a Guardian's law takes 1.3 to 1.9 times as long to work out | The target was under 1.1. There is a second battle every turn, for the Grove (about 1.35), for the Light (about 1.35), for the Hand (about 1.85) and for the Forge (about 1.75). On a desktop the slowest answer measured was 0.13 seconds |
| 16 | Low | The collection page uses a lot of memory once you scroll through it | Opening it takes about 40 MB more than the first page. Scrolling past all 100 paintings adds about 225 MB, which the browser keeps as a cache it may take back when it needs to. Pictures are now fetched only as they come near the screen, which roughly halved the pause on opening but did not lower that peak. Measured in a desktop browser set to a phone's size; never on a real phone |

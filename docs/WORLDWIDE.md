# The worldwide board: a plan

Status: open. All four stages were done on 1 January 2027, and the board is live at [grand-convergence.grandconvergence.workers.dev](https://grand-convergence.grandconvergence.workers.dev/). To shut it, delete the setting OPEN on the host: the game carries on without it.

Two conditions: it costs nothing, and it keeps within data protection law. This was written with care from the sources below, by somebody who is not a lawyer.

## In short

- The game gets a second home that is allowed to go online. The page on Claude stays as it is.
- After the Day's Table, a player may press **Put this on the world's board**. Nothing is sent unless they press it.
- The board shows today's best scores, and the best score of each of the last 30 days.
- No accounts, no email addresses, no typed names, no adverts, no tracking.

## Where it lives

One free Cloudflare account holds both the game's files and the board. One place means one thing to look after.

| Need | What the free plan gives | Enough? |
| --- | --- | --- |
| Sending out the game (about 27 MB, none of its files over 4 MB) | Files are free and unlimited, up to 25 MiB each | Yes |
| Calls to the board | 100,000 a day | About 20,000 players a day at five calls each (an estimate) |
| Proving a score | 30 seconds of computing for each request in a Durable Object | Measured here: 24 ms is usual, 80 ms the worst of 18 |
| Keeping scores | 5 GB, 100,000 rows written a day | Yes, many times over |
| Publishing a new version | 3,000 build minutes a month, straight from GitHub | Yes |

Past a free limit, calls fail until midnight UTC. There is no bill. The game must carry on without the board when that happens.

**To prove first:** an ordinary free request gets only 10 ms of computing, which is too little to prove a score. Cloudflare's advice is to move such work into a Durable Object, whose own page says 30 seconds and lists no smaller figure for free accounts. That has to be tried on the real account before anything depends on it. If it fails, the score can be checked one reply at a time over several calls.

**Looked at and not chosen:** Supabase gives enough computing, but pauses a free project after a week with little use, and somebody must wake it by hand.

## What is kept

For each of a day's best hundred scores: the day, a ready-made name, the points, and a scrambled copy of a removal key. Any other score is only added to a count. The moves are checked and forgotten. All of it is deleted after 30 days. [The impact assessment](BOARD-IMPACT.md) goes through it line by line.

| Not kept | How |
| --- | --- |
| Typed names | The world's board uses names made of the game's own words, such as "Patient Crab of Lanternquay". Nobody can put their real name, or something cruel, where strangers will read it. Typed nicknames stay on the friends' board and are never sent here |
| Anything that follows a person | Every score has its own new key. Nothing joins Monday's score to Tuesday's, so there are no worldwide weekly totals at first |
| Internet addresses | The host's computers see them, as with any website. The board uses them for a minute at most, in memory, to stop floods, and never writes them down. Cloudflare's own logging for the board is switched off, because it can record them |

Scores are stored in the European Union (a setting of the store). The call itself is answered by whichever Cloudflare centre is nearest the player.

**Taking a score down:** the removal key stays in the player's own browser, and a button uses it. Anybody who has lost theirs can write to the contact address, or wait out the 30 days.

## What the law asks, and how this answers

| Rule (UK) | Answer |
| --- | --- |
| Collect as little as possible | The list above is everything |
| Tell people, in plain words, before they send | One short page, linked beside the button: what, why, how long, who, and how to complain to the ICO |
| Say who runs it and how to reach them | Agreed on 1 January 2027: the notice names the owner and gives an address made only for the game, so a private one stays private. Both go in when the board opens, not before. The notice must also say which company carries that post. Letters asking for something to be removed are answered within a month |
| Children are likely to play | The Children's code covers games likely to be used by children. Whether it reaches a hobby with no money in it was not settled by what could be read, so the board follows it anyway: off until pressed, no nudging, no free text, no location, and a short impact assessment kept in this folder |
| Keeping a key on the player's device | Only once they have asked for their score to go up, and only to let them take it down |
| The yearly data protection fee | Hobbies with no link to business can be exempt. **Needs the owner:** the ICO's free self-assessment settles it. If a fee is due it is £52, or £47 by direct debit. Adverts or sales would make a fee more likely |

Other countries have their own rules, and only the UK's were looked at. Collecting almost nothing is the best protection everywhere.

## Fair play

- Every score is played through before it goes up. Made-up ones are turned away.
- Nobody's moves are ever shown or kept, so they cannot be copied.
- It cannot tell a first go from a tenth, and it cannot tell whether a computer chose the moves. The page will say so.
- No prizes. A board worth cheating needs accounts, and accounts need personal data.

## In what order

1. **Build it, switched off.** Done. `board/` is the service and its privacy page, `src/ui/far.js` the player's side, `src/game/names.js` the names, `wrangler.jsonc` the settings. Tested with Node's own SQLite, in two browsers at once, and on Cloudflare's own runtime on one computer, where sending and proving a score took 30 to 63 ms from end to end.
2. **The owner's part.** ~~A new email address for the game; a free Cloudflare account, without a payment card; connecting the GitHub repository to it; reading what the board keeps, and agreeing to it~~ (all done, 1 January 2027); the ICO's self-assessment (done the same day).
3. **A quiet trial** at the new address, with `node tools/board-check.mjs <address>`, which plays the day's table, sends four honest scores and a false one, and takes them all down. Prove the computing limit, flood it on purpose, switch the board off and see that the game carries on. Done on 1 January 2027, but for two things: Sunday's table, which has every rule, and a flood from one address. The results are in the changelog, under part 59.
4. **Open it,** and link to it from the page on Claude. Done. The link is on the title, the Day's Table and Settings. Progress is kept separately at each address: the save code in Settings carries it across, today's score and all.

The board is shut unless three settings are made on the host: `OPEN` is `yes`, and `OWNER` and `CONTACT` say who looks after it. Clearing `OPEN` shuts it again, and the game plays on.

## Sources

Read in full, from Cloudflare's documentation on GitHub: [Workers limits](https://developers.cloudflare.com/workers/platform/limits/), [static assets](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/), [Durable Objects limits](https://developers.cloudflare.com/durable-objects/platform/limits/), [pricing](https://developers.cloudflare.com/durable-objects/platform/pricing/) and [data location](https://developers.cloudflare.com/durable-objects/reference/data-location/), [Workers Logs](https://developers.cloudflare.com/workers/observability/logs/workers-logs/), [Builds](https://developers.cloudflare.com/workers/ci-cd/builds/limits-and-pricing/).

Read only as search summaries, so worth opening before launch: the ICO on [the Children's code](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/introduction-to-the-childrens-code/), [privacy notices](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/individual-rights/the-right-to-be-informed/what-privacy-information-should-we-provide/), [the fee](https://ico.org.uk/for-organisations/data-protection-fee/data-protection-fee/), and [keeping things on a device](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guidance-on-the-use-of-storage-and-access-technologies/what-are-the-exceptions/); [Supabase on pausing](https://supabase.com/docs/guides/platform/free-project-pausing.md).

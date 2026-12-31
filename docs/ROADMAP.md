# Roadmap

Faults and limits are in `KNOWN_ISSUES.md`. This is work not yet started.

What is not done, in the order it would matter most.

1. **Playtests with people.** None have happened. Every balance figure comes from the game's AI playing itself. Watch five new players reach the first crest before changing anything else.
2. **Online play.** Not built. Two people can play on one device, or by exchanging match codes. The match format (`cfg` plus a list of moves, replayed by the rules engine) is what a server would need: it can validate every move by replaying it. Accounts, matchmaking and a server are all still to do.
3. **Screen readers in the world.** Menus, matches, the journal and the map page have labels and keyboard control. The walking view is a canvas: it announces the place you are in and offers a labelled action button, but does not describe what is around you.
4. **Opening variety.** Strong play still favours corners for the first card. The Vow and Reach reduced this; they did not remove it. See `BALANCE.md`.
5. **Hollowmere's and Cairn's champions as staged matches.** The system supports any number of stages; only Adaeze and Isaura use it.
6. **More to do after the ending.** The Ninth Hold appears with people in it. It has no shop, players or champion.
7. **Hand-drawn or generated art.** All art is drawn in code. An image service was connected but had no project or credits.
8. **Performance on old phones.** Checked at a steady 60 frames a second on desktop Chromium only. No real phone has been tried.

# Notes from playing the beta

The owner's notes, word for word, the newest first. What came of each is under it.

## 29 December 2026, the first evening it was online

> few bugs. I think this happened after we gave the hammer to someone. also all the text for the items and things like that face the wrong way. also we couldn't use the coin before we got treasures. save these notes

With a picture of the page "Lost in the mist", and this line on it: `can't access property "label", F[e.stacks.status] is undefined`

> honey buddy bear didn't seam to hurt? using an old version? save note

> the camp site and similar things should be in the middle of the map

> have the other chat finish my changes to garou then import those changes yourself as well

> fyi I wanted the tent and similar things in the center of the 3x3 enemy grid. leave honey as is

> akiza facing the wrong way. similar units like supports should be facing the allies

**What came of them**
- **The crash: fixed.** It was not the hammer. Pointing at a Mire Man to read his card broke the page, and that is easily done while choosing who gets the hammer. He is in a quarter of the teams. Fights themselves were not wrong. `src/Redux/tools/draws.mjs` now draws every card, bar, log and effect of many fights, so such a thing shows before it is online.
- **The text the wrong way round: fixed.** A style of the Swamp that turns pictures of heroes round also turned the treasure cards. It would have turned a whole fight round on an upright phone as well.
- **The coin: fixed.** The page with the cards lay over it, so it could not be pressed. Now it can, and there is a button "Use the Lucky Coin" under the cards, until the first card is turned over (the guide: "usable when selecting a treasure card").
- **Honey: not an old version, and nothing changed yet.** Its stats, moves and passives are the same as on the newest branch of the Squad Battler. But it does the least damage of all eleven farm pets here, measured in 5,700 fights of the beta that played themselves:
  about 114 a fight, next to 119 for Peanut, 354 for Syrup and 505 for Fluffy, and it heals about 111. Its special does no damage itself. Only the bees do, about 23 in all, and in 3 of 10 specials none come, because they need a Sweet Tooth and it has not had a snack yet.
  **Decided by the owner: Honey stays as it is.**
- **The camp in the middle: done, in the centre of the enemy's 3x3 grid** (the owner said so after it had stood between the two grids for a while). So are the treasure chest, the merchant, the fishing hole, the question mark, the sentinel, the healthy herb, the campfire of R and R and a buddy who would like to come along. Plants that attack stay on the enemy side, and whoever supports you still comes from there. What is said lies under it on a wide screen, and the merchant looks at you.
- **Garou's new Gale: in the beta, and online since the same evening.** The chat that makes the Little Guys built it on branch `proto/little-guys-units`, and it is the same here. Every basic attack sends the enemy to a square next to it, by chance. If another enemy stands there, nobody moves: both take a third of the usual damage and gain 1 Stun Counter.
  It took the place of the 25% chance of double damage. Not confirmed, says that chat: which square it is, how much a bump hurts, that only basic attacks do it, and slightly lower stats for Garou to stay as strong (`LITTLE-GUYS.md` on that branch).
  In 2,000 fights of the beta that played themselves he wins 47% (49% before), blows an enemy away 4.6 times a fight and into another one 1.6 times. Shiva wins 58%, as before.
- **Everybody faces your army: done.** Akiza, Belle, Lady Castalan, Phaethon and Cherry are turned round, and so is the merchant. The others looked that way already, or straight ahead (Jinny Fey). A new picture that looks to the right needs `looks: 'right'` in `src/Redux/data/things.js`.
- **New tornadoes and a stronger Shiva: in the beta** (the owner asked the other chat for them, and then to put them online). A sweep has power 12 instead of 7, Garou's Tornado 48 instead of 32, and both have new animations. Shiva has 10% more of every stat.
  In fights of the beta that played themselves Shiva wins 65% (58% before) and Garou 49% (47% before).

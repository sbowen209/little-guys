# Balance: what the numbers say, as advice

**After the friend's notes of 29 December 2026 (`NOTES-2.md`).** Measured again with `climbs.mjs`, 1,500 climbs each, difficulty 0, never turning back:

| Hero | Reaches level 3 | Level 5 | The temple | Knocked out | EXP a climb | Climbs for a level |
|---|---|---|---|---|---|---|
| Marinska | 72% | 25% | 9% | 90% | 6.1 | 8 |
| Gil | 79% | 28% | 12% | 87% | 7.9 | 6 |
| Tornado Werewolf | 84% | 38% | 16% | 83% | 9.9 | 5 |
| Crocagator | 85% | 38% | 15% | 83% | 8.8 | 6 |
| Shiva, level 5 | 72% | 17% | 4% | 80% | 8.1 | 6 |

So **point 3 below is solved**: a level takes 5 to 8 climbs instead of 10 to 40. Marinska's drinking past her full number makes her a little stronger: 25% see level 5, where it was 21%. The other three points are as they were.

**What follows is from before those notes.**

Measured on 29 December 2026. **Nothing was changed because of it.** White Lightning came later that day, and Tornado Werewolf was measured again: `ODDS.md` is up to date for everybody. All of it is the friend's to decide, and some of it may be just how it should be.
Each fight by itself: `ODDS.md`. Whole climbs: `node src/Adventure/tools/climbs.mjs`, about 20 seconds. It climbs as fast as it may, takes no risk that is a choice, has no ally and no special badge.

## How far a climb goes

At difficulty 0, never turning back:

| Hero | Reaches level 3 | Level 5 | The temple | Knocked out | EXP a climb |
|---|---|---|---|---|---|
| Marinska | 69% | 21% | 8% | 91% | 2.2 |
| Gil | 77% | 29% | 12% | 86% | 3.4 |
| Tornado Werewolf, with White Lightning | 79% | 36% | 17% | 81% | 4.3 |
| Crocagator | 83% | 38% | 17% | 81% | 4.5 |
| Shiva | 71% | 17% | 3% | 80% | 1.0 |

At difficulty 2, where the friend's table seems to be, the temple is about half as likely: 3 to 11%.

## Four things that stand out

1. **Shiva wins almost every fight, and still gets to the temple least.** She may only go up after winning a fight on that level, and often there is none: about 16 climbs in 100 end at home for that reason. Her second life also takes two stacks of what she has found.
   *If that is not meant:* let her go up as well when all three zones of a level are clear.

2. **Two fights on level 5 can hardly be won.** The Chaos Entropy Elemental: 2 to 5%, Shiva 40%. The Veggiesaur: 6 to 11%, Shiva 50%. That is not because of how the game reads their abilities. If Chaos could take only one Heart a round, Gil would win 6% instead of 5%. It is their 8 and 7 Hearts against five of yours.
   There is one reading that changes everything: "he has a 1/8 chance for each Player Heart to destroy it". If "it" is a Heart of *his*, Gil wins 46%. Worth asking.
   *If they should be bosses,* they are fine, but nobody can choose to avoid them: one Fight in three in those zones is one of them. A way to back out, or a warning, would help.

3. **Levels come very slowly.** Since 29 December a level costs 10, 15, 20 and so on up to 50. A climb brings home 1 to 4 EXP on average. So Marinska needs about 10 climbs for her next level, Gil about 17, and Shiva more than 40. Before that, with 10 EXP for every level, a hero needed two to ten climbs for one, and gets about 5 Power for it. The enemies get 20 stronger with every level of the Swamp.
   *If that feels slow at your table:* let EXP stay when somebody is knocked out. That is where most of it goes now.

4. **It ends on level 3 or 4.** Four climbs in five end with being knocked out, and what hurts is less one great enemy than one fight after another without getting Hearts back. There are few ways to heal: 1 in 4 in the Woods, and a handful of finds.
   *If more climbs should see level 5:* one Heart back for a full clear would do more than weaker enemies, and gives a reason to stay in a zone.

## What the allies change

Three are worth much more than the others, going by what they save: Angela (the haul, and the next cycle), the Explorer (one bad zone avoided) and Jinney's Protection. Averna and Castalan only add to the haul. That is by feel and by the rules, not measured.

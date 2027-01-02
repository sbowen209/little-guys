# The five heroes as units

They are called the Dark Stalkers since 31 December 2026 (the owner), and not the Little Guys.

Marinska, Garou, Renekton, Shiva and Remielle, all in the beta since 30 December 2026. Cards: `src/SquadBattler/data/heroes.js`, stats in `stats.js` next to it, passives in `passives.js`. How Shiva and Garou came about is in `LITTLE-GUYS.md` on branch `proto/little-guys-units`.

**"Mine" is Claude's reading or number, and not confirmed.** Everything else is from the owner.

## Renekton
Tank, melee. Attacks as Water, defends as Shadow. 1200 Health, 65 Attack, 100 / 82 defence, 25 Special charge.
- **Minefield** (legendary): the fight starts with two sea mines in open enemy squares, or as many as there is room for. One goes off for massive damage (power 84, mine; it was 100 for a few hours) when somebody hits it, and everyone in a square next to that takes 50% of it (the owner).
- **Thick Hide**: immune to debuffs, and 1 Block at the start of a round, **only if he has none left** (the owner, later on 30 December). It was one every round, and they piled up.
- **Shove Off**: basic attacks knock the enemy in a vector away from him.
- **Special, Tidal Wave** (power 40, mine): a wave in one of four directions. It damages every enemy, takes every mine along until it hits an enemy or the edge, and then lays new ones **until there are two again** (the owner: "at most up to 2 mines on the field"; before, it always laid two more). **It picks the smartest direction** (the owner): the one that sets off the most mines, with everyone they splash counted as half. It is chosen after the wave has done its damage, so whoever that knocked out no longer counts. A tie is drawn.
- Mine: the names. A mine also goes off when an enemy is moved into it by anything at all. The knock is one square, straight back or at an angle, and slides along where it is blocked. A mine stops behind another one.

## Marinska
Affinity Attacker, ranged, Shadow. 560 Health (440 until the owner said "up her health"), 140 Attack ("increase marinskas atk", the owner, 31 December 2026; it was 100, and the number is mine), 68 / 90 defence, 30 Special charge.
- **Pool of Blood** (legendary): only as the fight starts, and before anything else. She is not on the field yet. A pool under all enemies does heavy damage to them, once (power 28, mine; it was 60 for a day, and "marins start of fight ability does too much dmg"), and all of that heals her. Red energy goes from each of them to over her square, and she comes down out of it: in the backline she ends up hovering over her square, anywhere else on her feet.
- **Blood Drinker**: basic attacks give her some health back (35% of the damage, mine).
- **Airborne**: in the backline she dodges 5 in 6 basic melee attacks, and 1 in 6 from afar or on an area. **Of melee specials only 1 in 6 as well** (the owner). Nothing on the ground gets to her there ("certain things like the puddles"): puddles, and sea mines, which is mine. They stay where they are. A Mire Man can still drag her under. It has to be easy to see (the owner): she is well off the ground there, with a red glow. The small red whirlwind under her is gone again ("doesn't need the tornado swirl under her").
- **Special, Blood Rain** ("it's like the elephants but cooler. figure it out"), so all of this is mine: it pours down on every enemy at once (22), and the next three rounds start with rain on all of them (10) and a lance of blood on one at random (42). Half of all that damage heals her, and half of what she has no need for goes to her most hurt ally (the friend, 31 December 2026; it was all of it). Used again while it rains, it lasts as long again and a lance strikes everyone. **Afterwards she returns to the back row** if she is not in it and has a free square there (the owner): the one in her own row, or else the nearest (mine).
- Mine: a melee attack on an area counts as an area. The energy comes out of enemies only, because only they are hurt. What the pool heals above full health is lost. Before a fight she cannot be put over a puddle, like anybody else.

## Remielle
Affinity Tank ("Tank or Aff Tank. decide whats better"), melee. Attacks as Earth, defends as Shadow. **600 Health, 160 Attack, 190 / 205 defence**, 12 Special charge ("lower her special gain substantially", from 30). By far the best defences of the five. The owner, 31 December 2026: "health like a normal unit with low health but very high def and aff def. Im thinking like 600 hp but ridic high defenses". 190 / 205 are mine: with them she wins about as often as Shiva, and those two the most of the five, as the owner wanted it on 30 December. Before, she had 300 Health and 134 / 146. **160 Attack since 2 January 2027** ("increase her dmg slightly to make up for it", the owner, about the weaker Head Maid; the number is mine, and it was 140, and 130 until 1 January).
- **Ram Force** (a normal passive since 31 December 2026): she rises as the fight starts. Her attack takes her to the open enemy square where she hits the most, she hits everyone next to it and knocks them away, and then she is back on her own side, in the square that "gives her the highest overall aggro". Below 100 health she is back to her normal picture, and that is over until the next fight, if she starts that one with 100 or more.
- **Collisions** (the owner): whoever she rams is knocked straight back. If that is over the edge, or into another enemy, that one takes damage once more, and so does whoever is in the way. **Damage only, no stun** (the owner asked). Mine: power 12, that it goes for the rams of Rampage too, and that of squares where she hits as many she takes the one with the most collisions. Before, that was the one with the most room to knock them away.
- **Sorrow** (legendary, since 31 December 2026): as the fight starts, **Sorrow's Children** come to her side, the ghosts **Cass** (the girl) and **Nero** (the boy), in free squares next to her, as many as there is room for. They are gone when the fight is over. The old Sorrow, an arm that made the first two attacks of the enemies do nothing and carried enemies off, is gone.
  - **Their card is the friend's** (`NOTES.md`), and the numbers are mine but for their Health: **90 since 1 January 2027** ("cut the health of sorrow's children in half", the owner; it was 180, and 300 before that), 66 Attack, 56 / 100 defence, 22 Special charge, at her level. They are minions: a team with nobody else left has lost, and what they do counts for her.
  - **Spectral Barrier**: half of all basic attacks go right through them, with everything that comes along. Specials never do.
  - **Spectral Link**: **half** the damage of their basic attacks is a shield for her, **100 of it at most, and it is gone when the fight is over** (the owner, 1 January 2027; it was all of the damage, up to 60% of her health, and it stayed). Mine: 100 is 100 at every level, this shield is used up before any other she has, and another one, such as Iron Bark, does not count towards the 100 and still goes along to the next fight.
  - **Wrap** (power 22, mine): pulls an enemy over to her, beside her in her own column if there is room, or else in front of her, or else behind her (that last one is mine). Until the end of the next round it does nothing, and takes every blow that is meant for her, from its own friends. The other child loses all its charge.
- **Head Maid**: once a turn she takes **one debuff with all its stacks** off a pet next to her **or** off herself, not both, and **a pet goes before her** (the owner, 1 January 2027; it was every debuff at once, and she came first when it was as many). Mine: which debuff is drawn, of several pets it is the one with the most debuffs, another hero next to her counts as a pet, and her ghosts only get their turn when neither she nor a pet has anything.
- **Special, Rampage** (picked by the owner out of five ideas): three rams in a row, each into the biggest group left. **It stuns nobody any more** (the owner). Mine: 19 power each, everyone she hits is knocked away every time, and she only goes home after the third. **Not below 100 health** (the owner): then she only attacks, and if she drops below it between two rams the rest does not come. As with Ram Force that is until the next fight, also when she is healed (mine).
- **Where she lands**: for every free square the game works out how likely each enemy is to pick her with its basic attack, with who can reach whom and what a Tank takes over from the allies next to it, and adds that up. The highest wins. Mine: she never lands in a puddle or on a mine, and between equal squares she takes the one in front of the ally with the least health.
- **She bounces around** (the owner): of several squares where she hits as many, she never takes the one she came down in last, neither within a Rampage nor from one turn to the next.
- The large ghostly horns are only there when she attacks, and not when she rises (the owner).
- Mine: Affinity Tank, because most of the swamp does affinity damage and Renekton is the Tank for the other kind. 100 health is 100 at every level. She does not clean off a stun.
- **Good to know**: leave two squares next to her free, or one of the ghosts has nowhere to stand.

## Shiva
Attacker, melee. Attacks as Earth, defends as Shadow. 660 Health, 140 Attack, 95 / 81 defence. **No special charge** (the owner, 30 December): every turn she makes a basic attack, and then uses one of three specials.
- **Not Done Yet** (legendary): gets up at half health, and the second time transformed in full health. Both times all debuffs are gone, **and all buffs that can be taken off her** (the owner). Mine: what raised her stats for good stays.
- **No Holds Barred**: the three specials, and that all of them are stronger once she is transformed (the owner).
  - **Feral Fangs**, power 24, in the place of Cleave ("something inspired by cerberus/hellberus, no fire"). Like their Twin Fang: two bites into everyone in the target's column, 60% on the others, and 1 Strength for every enemy it knocks out. Transformed: full damage on all of them. It is Earth. Mine: the name, all numbers and the upgrade. The power is such that she is as strong as with Cleave.
  - **Big Punch**, power 43, "like Squash has": sends the target flying, and whoever it hits takes 22. **It stuns nobody before she is transformed** (the owner). Transformed: everyone next to the target takes half too, and whoever it hits takes 44 instead of 22 and is stunned.
  - **Pounce**, power 58: she jumps over the weakest enemy, wherever it stands, and hits it from behind. "Smart": she leaves decoys, minions, Brambles and anything with 1 health alone while there is anybody else. Transformed: she pounces again whenever that knocks somebody out.
- **Looking for Trouble**: if she comes to the third zone of three without having fought in the other two, a fight waits there. It is medium or hard and **never easy** (the owner): medium two times in three, as those two are to each other everywhere (mine). **Events and supports go first** ("the event logic could supersede her passive"): Skip Ahead from the second zone takes her past it, and Cherry or Phaethon still decide about zone 6. Skipping to the third zone, or getting lost and coming back to it, does not get her out of it. A fight in an event counts as a fight, the plants do not. The way at the top shows it in red once it is certain.
- Each of them has the banner and the wind-up of any other special ("a little bit more fanfare"), in a colour of its own and a little quicker.
- **Never the same special twice in a row** (the owner): it is drawn from the two she did not use last. Mine: a transformed Pounce that goes on to the next enemy is still one, and every fight begins with all three.
- Mine: the special is picked at random, the powers, all three upgrades, and the names No Holds Barred and Big Punch. A Taunt costs her the special of that turn, and so does a Shunt. "She can do a basic attack in one of 3 specials every turn" was read as a basic attack **and** a special.
- Gone: Climber, and what Looking for Trouble did before (going for the most Attack, and no disadvantage against Tanks). Both were Claude's.

## Garou
Buffed on 30 December ("u can buff him a bit then"): 1000 Health, 115 Attack, 112 / 98 defence. It was 750, 103 and 101 / 87.
**92 / 78 defence since 2 January 2027** ("drop both of garous defenses by 20", the owner). He wins about 8 fights in 100 fewer for it. The numbers are in `NOTES.md`, and the tables below are from before that.
**His tornadoes and whoever dies in them** ("it does some weird stuff when things die or spawn in it like the corpse flower"): what a knockout in the special sets off, such as Corpse Plant, now waits until everyone is down again. It used to come first, so they were all back in their squares for a moment, and then in the air again. Nobody comes down where somebody has just fallen, so a Corpse Flower still finds that square free. Whoever the wind knocks out is carried off by it.
Later that day "a really quick upgrade to garous tornado's and special damage": a sweep of Master of the Winds has power 16 (12 before), and his special Tornado 64 (48 before). The numbers are mine.
**One Stun Counter a round from his tornadoes** (the friend, 31 December 2026), also when both hit somebody. Nobody has measured him since.

## How strong they are
**Measured in the night of 31 December 2026**, with the random turn order: each at level 5 with two random pets, 300 fights for every number, so give or take 5%.

| | Hard, level 2 | Hard, level 3 | Medium, level 4 | Hard, level 4 |
|---|---|---|---|---|
| Remielle | 86% | 56% | 72% | 33% |
| Shiva | 88% | 54% | 72% | 31% |
| Garou | 73% | 46% | 59% | 21% |
| Renekton | 65% | 30% | 52% | 9% |
| Marinska | 74% | 47% | 58% | 23% |

**Remielle since 2 January 2027**, with one debuff a turn and 160 Attack. The same 1,200 fights for every number, each at level 5 with the two pets she was dealt:

| | Hard, level 2 | Hard, level 3 | Medium, level 4 | Hard, level 4 | All |
|---|---|---|---|---|---|
| Every debuff at once, 140 Attack (before) | 83% | 46% | 65% | 24% | 55% |
| One debuff, 140 Attack | 71% | 37% | 55% | 19% | 46% |
| One debuff, 150 Attack | 76% | 40% | 58% | 22% | 49% |
| **One debuff, 160 Attack (now)** | **78%** | **42%** | **62%** | **24%** | **51%** |
| One debuff, 180 Attack | 80% | 47% | 65% | 27% | 55% |
| Shiva, next to her | 90% | 53% | 78% | 32% | 63% |

So 160 makes up for about two thirds of what she lost, and 175 to 180 would for all of it.

**Remielle on 1 January 2027**, with half the shield and 140 Attack: 87, 55, 71 and 31%, where the version before won 86, 57, 74 and 32% of the very same fights (700 for each number). So she is about as strong as she was. The Remielle before the ghosts won 44, 24, 50 and 13% of the same kind of fights, by the rules of then. **Marinska** is measured as she is since 31 December 2026, at level 5 and with 140 Attack; at level 4 and with 100 she won 35, 11, 23 and 3%. The rest of this part is from before.

The owner, 30 December 2026: Remielle and Shiva win the most fights, all five fairly close together, and Shiva may finish far fewer runs, because Looking for Trouble makes her fight more. No pet was touched.

**Measured last after the changes to Remielle's cleanse, special and Health**, with 140 Attack for Shiva and mines of 100 power. Each at their own level with two random pets, 1,300 to 2,000 fights and 700 to 1,000 runs for every number. In brackets: right after the balance pass, before those changes.

| | Medium fight, level 2 | Hard fight, level 2 | The same three levels higher | Finishes the beta |
|---|---|---|---|---|
| Shiva | 97% | 92% (86%) | 48% (36%) | 48% (38%) |
| Renekton | 96% | 88% (79%) | 24% (18%) | 63% (60%) |
| Marinska | 95% | 77% (78%) | 25% (26%) | 65% (66%) |
| Remielle | 98% | 78% (83%) | 39% (52%) | 78% (83%) |
| Garou | 94% | 65% (65%) | 26% (26%) | 63% (66%) |

- **Since then**: no stun on Shiva's Big Punch before she is transformed, mines back at 84, and a Block for Renekton only when he has none. Not measured.
- **Remielle after her changes at the end of 30 December**: about 86% of the hard fights on level 2 and 50% three levels higher, where the version before won 78% and 41% in the same fights. Most of that is the collisions. **Shiva with Feral Fangs**: 92% and 43%, the same as with Cleave.
- **With the new armies** (an Ace each, all pets shared out; 350 fights and about 140 runs for each, so give or take 4%): hard fights on level 2, and finishing the beta. Shiva 95% and 56%, Renekton 92% and 67%, Remielle 90% and 83%, Marinska 70% and 70%, Garou 69% and 66%. The table is from before that, with two ordinary pets. **Remielle has changed twice since then.** With the new Sorrow, 400 Health and her higher defences she won 94% of the hard fights on level 2 and 62% three levels higher, where the version before won 82% and 45%. The owner had that lowered: with 340 Health and 134 / 146 defence it was 86% and 43%, and with 300 Health and 130 / 141 it was 75% and 30%. She has 300 and 134 / 146 now, which was not measured and should be just above that.
- **Remielle** lost a lot with less Health, no stun and one cleanse instead of two: 67%, 34% and 74%. The owner had her strengthened again before it went live, from 100 Attack and 118 / 128 defence. Shiva and Renekton still win more of the hard fights.
- With five heroes an army is a hero and two pets, and one of them has three. With only Shiva and Garou it was a hero and four.
- **All five begin at level 5** since 31 December 2026 (the owner). Marinska was 4 before, as in the Swamp.

## Where it is
- Rules in `src/SquadBattler/rules/simulate.js`: `mines`, `runTide`, `awayFrom`, `comeHome`, `aggroFrom`, `bleedOn`, `entering`, `floats`, `driftOf`, `wisestFlow`, `rampage`, `followUp`, `throwAside`, `scatter`. Looking for Trouble is `isTrouble` in `src/Redux/rules/run.js`. Fights without these three go exactly as before: 700 fights were compared, beat by beat.
- Pictures: `Sea.jsx`, `Blood.jsx`, `Sorrow.jsx` and `guys.css` in `src/SquadBattler/ui`. The mines, the pool, the wave, the rain and the mist are drawn in code. The heroes and the two ghosts are the friend's own pictures.
- Tests: `src/SquadBattler/tests/heroes.test.mjs`.

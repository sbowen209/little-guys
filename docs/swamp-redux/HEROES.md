# The five heroes as units

Marinska, Garou, Renekton, Shiva and Remielle, all in the beta since 30 December 2026. Cards: `src/SquadBattler/data/heroes.js`, stats in `stats.js` next to it, passives in `passives.js`. How Shiva and Garou came about is in `LITTLE-GUYS.md` on branch `proto/little-guys-units`.

**"Mine" is Claude's reading or number, and not confirmed.** Everything else is from the owner.

## Renekton
Tank, melee. Attacks as Water, defends as Shadow. 1200 Health, 70 Attack, 124 / 102 defence, 25 Special charge.
- **Minefield** (legendary): the fight starts with two sea mines in open enemy squares, or as many as there is room for. One goes off for massive damage (power 130, mine) when somebody hits it, and everyone in a square next to that takes 50% of it (the owner).
- **Thick Hide**: immune to debuffs, and 1 Block every round.
- **Shove Off**: basic attacks knock the enemy in a vector away from him.
- **Special, Tidal Wave** (power 48, mine): a wave in one of four directions. It damages every enemy, takes every mine along until it hits an enemy or the edge, and leaves two more mines if there is room. **It picks the smartest direction** (the owner): the one that sets off the most mines, with everyone they splash counted as half. It is chosen after the wave has done its damage, so whoever that knocked out no longer counts. A tie is drawn.
- Mine: the names. A mine also goes off when an enemy is moved into it by anything at all. The knock is one square, straight back or at an angle, and slides along where it is blocked. A mine stops behind another one.

## Marinska
Affinity Attacker, ranged, Shadow. 600 Health (440 until the owner said "up her health"), 102 Attack, 68 / 90 defence, 30 Special charge.
- **Pool of Blood** (legendary): only as the fight starts, and before anything else. She is not on the field yet. A pool under all enemies does heavy damage to them, once (power 60, mine; it was 8 every round), and all of that heals her. Red energy goes from each of them to over her square, and she comes down out of it: in the backline she ends up hovering over her square, anywhere else on her feet.
- **Blood Drinker**: basic attacks give her some health back (35% of the damage, mine).
- **Airborne**: in the backline she dodges 5 in 6 melee attacks, and 1 in 6 from afar or on an area. Nothing on the ground gets to her there ("certain things like the puddles"): puddles, and sea mines, which is mine. They stay where they are. A Mire Man can still drag her under.
- **Special, Blood Rain** ("it's like the elephants but cooler. figure it out"), so all of this is mine: it pours down on every enemy at once (22), and the next three rounds start with rain on all of them (10) and a lance of blood on one at random (42). Half of all that damage heals her, and what she has no need for goes to her most hurt ally. Used again while it rains, it lasts as long again and a lance strikes everyone.
- Mine: a melee attack on an area counts as an area. The energy comes out of enemies only, because only they are hurt. What the pool heals above full health is lost. Before a fight she cannot be put over a puddle, like anybody else.

## Remielle
Affinity Tank ("Tank or Aff Tank. decide whats better"), melee. Attacks as Earth, defends as Shadow. 400 Health (the owner; 500 at first), 120 Attack, 130 / 142 defence. The best defences of the five.
- **Ram Force** (legendary): she rises as the fight starts. Her attack takes her to the open enemy square where she hits the most, she hits everyone next to it and knocks them away, and then she is back on her own side, in the square that "gives her the highest overall aggro". Below 100 health she is back to her normal picture, and that is over until the next fight, if she starts that one with 100 or more.
- **Sorrow**: the first two attacks on her every turn do nothing. After those, a melee attacker does its damage and then has a 1 in 4 chance of being carried off. It is next to her, does nothing and cannot be targeted, until she falls below 100. Two at most. If those are the last ones left, the fight is won.
- **Head Maid**: once a turn she cleans herself and an ally next to her.
- **Special, Rampage** (picked by the owner out of five ideas): three rams in a row, each into the biggest group left, and the last one stuns. Mine: 24 power each, everyone she hits is knocked away every time, the last one stuns all it hits, and she only goes home after the third. **Not below 100 health** (the owner): then she only attacks, and if she drops below it between two rams the rest does not come. As with Ram Force that is until the next fight, also when she is healed (mine).
- **Where she lands**: for every free square the game works out how likely each enemy is to pick her with its basic attack, with who can reach whom and what a Tank takes over from the allies next to it, and adds that up. The highest wins. Mine: she never lands in a puddle or on a mine, and between equal squares she takes the one in front of the ally with the least health.
- The large ghostly horns are only there when she attacks, and not when she rises (the owner).
- Mine: Affinity Tank, because most of the swamp does affinity damage and Renekton is the Tank for the other kind. 100 health is 100 at every level. Of several squares where she hits as many, she takes the one with the most room to knock them away. Ignoring attacks stops below 100 too. "Turn" is a round. She does not clean off a stun. A special that strikes more than once counts as one attack. Damage over time and what passives do are no attacks, so Sorrow does not stop them. The ones she carries do not lose health to poison either.
- **Good to know**: against one or two enemies who each attack once a round, nothing they attack with ever hurts her.

## Shiva
Attacker, melee. Attacks as Earth, defends as Shadow. 660 Health, 143 Attack, 95 / 81 defence. **No special charge** (the owner, 30 December): every turn she makes a basic attack, and then uses one of three specials.
- **Not Done Yet** (legendary): gets up at half health, and the second time transformed in full health. As it was.
- **No Holds Barred**: the three specials, and that all of them are stronger once she is transformed (the owner).
  - **Cleave**, power 50: the target and whoever is behind it. Transformed: the whole row. It was 105 when it had to be charged.
  - **Big Punch**, power 60, "like Squash has": sends the target flying, and whoever it hits takes 30 and is stunned. Transformed: everyone next to the target takes half too, and 60 instead of 30.
  - **Pounce**, power 80: she jumps over the weakest enemy, wherever it stands, and hits it from behind. "Smart": she leaves decoys, minions, Brambles and anything with 1 health alone while there is anybody else. Transformed: she pounces again whenever that knocks somebody out.
- **Looking for Trouble**: if she comes to the third zone of three without having fought in the other two, a fight waits there. It is medium or hard and **never easy** (the owner): medium two times in three, as those two are to each other everywhere (mine). **Events and supports go first** ("the event logic could supersede her passive"): Skip Ahead from the second zone takes her past it, and Cherry or Phaethon still decide about zone 6. Skipping to the third zone, or getting lost and coming back to it, does not get her out of it. A fight in an event counts as a fight, the plants do not. The way at the top shows it in red once it is certain.
- Mine: the special is picked at random, the powers, all three upgrades, and the names No Holds Barred and Big Punch. A Taunt costs her the special of that turn, and so does a Shunt. "She can do a basic attack in one of 3 specials every turn" was read as a basic attack **and** a special.
- Gone: Climber, and what Looking for Trouble did before (going for the most Attack, and no disadvantage against Tanks). Both were Claude's.

## Garou
Buffed on 30 December ("u can buff him a bit then"): 1000 Health, 115 Attack, 112 / 98 defence. It was 750, 103 and 101 / 87.
Later that day "a really quick upgrade to garous tornado's and special damage": a sweep of Master of the Winds has power 16 (12 before), and his special Tornado 64 (48 before). The numbers are mine.

## How strong they are
A first guess: "I don't want to do a big balance test right now". They should all be about as strong, with Remielle and then Shiva on top. Fights and runs like those of `node src/Redux/tools/runs.mjs`, about 600 of each for every hero, at their own level with two random pets. The second number can be 4 off either way:

| | Hard fight on level 2, won | Reaches the end of the beta |
|---|---|---|
| Remielle | 95% | 90% |
| Marinska | 77% | 74% |
| Renekton | 90% | 62% |
| Shiva | 88% | 60% |
| Garou | 54% | 61% |

- **After this table Renekton, Remielle and Shiva changed**, and the owner wants no big balance test. A quick look: Remielle 97% and 90%, Renekton 99% and 79%, Shiva 97% and 64%.
- Marinska is as strong as she was with the pool all fight (79% and 74%). With 700 Health and a pool of 75 it would be 86% and 76%.
- Remielle lost 100 Health and lands where she draws the most attacks, and still does as well (98% and 89% before).
- **With five heroes the armies are smaller**: 11 pets over five is a hero and two pets each. With only Shiva and Garou it was a hero and four, and they reached the end 83% of the time.
- Remielle is level 5, which is mine: she is not in the Swamp. Marinska is level 4 there, and so here.

## Where it is
- Rules in `src/SquadBattler/rules/simulate.js`: `mines`, `runTide`, `awayFrom`, `comeHome`, `aggroFrom`, `snatch`, `letGo`, `bleedOn`, `entering`, `floats`, `driftOf`, `wisestFlow`, `rampage`, `followUp`. Looking for Trouble is `isTrouble` in `src/Redux/rules/run.js`. Fights without these three go exactly as before: 700 fights were compared, beat by beat.
- Pictures: `Sea.jsx`, `Blood.jsx`, `Sorrow.jsx` and `guys.css` in `src/SquadBattler/ui`. The mines, the pool, the wave, the rain and the arm are drawn in code. The heroes are the friend's own pictures.
- Tests: `src/SquadBattler/tests/heroes.test.mjs`.

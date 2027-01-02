# The balance pass of 31 December 2026

**Changed later that day** by the friend's notes (`NOTES.md`), and not measured again on purpose: where you meet them the Hydra does 2.66 times the damage of the pet (it was 1.33), the Vile Wurm 5.6 (3.5) and the Corpse Garden 2.85 (1.9), all three roll up to 25 for special charge, the Hydra bites a column and drinks puddles, and the Poacher has 494 health (520). The tables below are from before that.

**And on 2 January 2027** the Entropy Elemental got a second square, two beams that always find somebody, and more health, 730 and 1.4 times that where you meet it: `NOTES.md`.

The owner: "a big balance pass on the little guy's adventure on all of the units in the swamp. Base this very strongly on my friend's notes and guide", "in line with the pets from the squad battler, specifically the Konga pets", and "these pets will be able to play against each other pretty easily". No pet of Konga, no farm pet and no hero was changed: 2,100 of their fights are the same as before, beat by beat.

**The rules are the friend's, and every number here is ours.** What he spelled out (5% of full health, 1 Stun Counter, 5/6, 150%) is as he wrote it.

## How it was done
1. **His words now mean the same everywhere.** He describes the pets of Konga and those of the swamp with the same words, from "very low" to "very high". What a word is worth was read off the Konga pets (`src/SquadBattler/data/stats.js`), and the swamp got numbers of that size. The Mire Man, whose Attack he had raised to "High", had the lowest of all with 74. It is 136 now.
2. **Whoever has the higher word has the higher number**, in all five stats. A test keeps it so (`balance.test.mjs`).
3. **What was too much or too little for the tier went on what the moves do**, as in the Squad Battler's own balance.
4. **Levels are worth about the same as to a pet of Konga** (`growth`): about 1.2 points of the scale below. They are between 0.9 and 1.5 now, and were between 0.5 (Scourge Strain) and 1.8 (Poacher). Only the Mimic gains twice as much, because of the friend's "200 per level".

## How strong everybody is
A pet with four random pets against five others, everyone at level 1. An average pet is at 5.2, and a point is 4% more fights won. A is 7.9 on this scale, B 5.8, C 4.5, D 3, and S begins at 9. "Now" is from 4,500 fights each, good to about 0.2. "Before" is from 1,000, good to 0.4.

| | Tier | Before | Now | Health | Attack | Physical defence | Affinity defence | Special charge | Growth |
|---|---|---|---|---|---|---|---|---|---|
| Bog Bug | D+ | 5.4 | **3.5** | 490 → 447 | 170 → 114 | 71 → 73 | 80 → 79 | 25 → 23 | 0.9 |
| Corpse Flower | C- | 4.9 | **4.0** | 545 → 512 | 131 → 112 | 92 → 86 | 116 → 104 | 30 | 0.8 |
| Bramble Elemental | C- | 4.6 | **4.3** | 538 → 511 | 149 → 130 | 82 → 80 | 90 → 84 | 25 → 26 | 0.8 |
| Bog Bat | C- | 6.4 | **4.1** | 446 → 450 | 84 → 98 | 89 → 90 | 81 → 82 | 36 | 0.82 |
| Poacher | C- | 4.5 | **4.4** | 622 → 520 | 186 → 150 | 74 → 72 | 70 → 69 | 24 → 23 | 0.72 |
| Beast Tamer | C- | 5.0 | **4.2** | 532 → 502 | 116 → 107 | 89 → 85 | 79 → 78 | 30 | 1.6 |
| Rogue Sharpshooter | C- | 3.4 | **4.3** | 520 → 478 | 180 → 133 | 84 → 80 | 96 → 84 | 32 | 0.75 |
| Mire Man | C | 4.2 | **4.5** | 505 → 525 | 74 → 136 | 82 → 87 | 86 → 85 | 15 | 1.1 |
| Viralmander | C | 4.5 | **4.3** | 590 → 548 | 74 → 96 | 88 | 114 → 107 | 24 | 1.13 |
| Swamp Dragon | B- | 5.1 | **5.3** | 510 → 508 | 153 → 134 | 95 | 90 → 91 | 24 → 26 | 1.06 |
| Bog Bully | B- | 5.6 | **5.4** | 610 → 580 | 94 → 118 | 91 → 99 | 93 → 96 | 15 → 19 | 0.82 |
| Mire Mantis | B- | 6.2 | **5.3** | 520 → 474 | 236 → 196 | 88 → 84 | 82 → 78 | 26 | 0.78 |
| Willow Wasp | B- | 6.1 | **5.2** | 465 → 462 | 161 | 85 → 83 | 83 → 82 | 30 | 0.8 |
| Toxic Snapdragon | B | 6.0 | **5.9** | 470 → 482 | 112 → 140 | 86 → 90 | 100 | 34 → 35 | 1 |
| Paralisk | A | 8.2 | **7.6** | 522 → 515 | 130 → 152 | 90 → 91 | 84 → 82 | 28 → 29 | 1 |
| Blightmaw | A | 9.2 | **7.7** | 605 → 564 | 99 → 117 | 157 → 132 | 99 → 98 | 30 → 28 | 1.04 |
| Germ Strain | D- | -0.4 | **2.5** | 215 → 300 | 104 → 94 | 50 → 57 | 76 → 80 | 35 → 31 | 1.3 |
| Scourge Strain | D- | 0.0 | **2.3** | 215 → 300 | 104 → 94 | 50 → 57 | 76 → 80 | 35 → 31 | 1.3 |
| Pandemic Strain | D- | 0.0 | **2.9** | 215 → 300 | 104 → 94 | 50 → 57 | 76 → 80 | 35 → 31 | 1.3 |
| Apocalypse Strain | D- | 3.5 | **2.1** | 215 → 190 | 104 → 94 | 50 → 57 | 76 → 80 | 35 → 31 | 1.3 |
| Contagion Strain | C- | -2.1 | **2.0** | 330 → 444 | 86 → 94 | 66 → 80 | 122 → 124 | 32 → 30 | 1.25 |
| Lesser Entropy Elemental | D- | -3.7 | **-1.6** | 270 → 402 | 66 → 90 | 64 → 74 | 74 → 80 | 26 → 23 | 1.2 |

- **The Contagion Strain and the Lesser Entropy Elemental** are low here because nobody is there whom they are for. The Contagion Strain does about as well as a healer of tier C- once two of its team have a Viralphage in them (42.6% of fights won, and 43.6%). The Lesser one, next to its large one, comes to about 3 on this scale, a D.
- **Both sets of rules**: by those of the Squad Battler, where Poison is no share of full health, they come out nearly the same, only the Bog Bug a point lower. Those marks are on the tab "Tiers and units".

## The five large ones
They won 83 to 100% of such fights, so none of them could ever have been a pet. Now there are two sizes of each:
- **As a pet** (on your team, or once it is tame) it is as strong as its tier.
- **Where you meet it** it has more health and hits harder (`GIANTS` in `src/Redux/data/teams.js`), so that those fights are about as hard as they were. In a free battle that goes by the side it is on.

| | Tier | Before | Now | Health | Attack | Physical defence | Affinity defence | Special charge | Growth |
|---|---|---|---|---|---|---|---|---|---|
| Mimic | A+ | 17.6 | **8.6** | 1050 → 600 | 310 → 151 | 128 → 91 | 130 → 95 | 46 → 34 | 1 |
| Entropy Elemental | S | 17.3 | **9.4** | 930 → 645 | 360 → 139 | 103 → 73 | 119 → 84 | 32 → 31 | 0.97 |
| Corpse Garden | S+ | 14.9 | **10.1** | 630 → 594 | 84 → 112 | 82 → 75 | 96 → 97 | 26 → 23 | 1.14 |
| Hemotoxic Hydra | S+ | 13.4 | **10.5** | 790 → 690 | 114 → 141 | 100 → 90 | 110 → 99 | 17 | 0.88 |
| Vile Wurm | S+ | 17.2 | **10.8** | 1240 → 735 | 73 → 70 | 94 → 76 | 110 → 100 | 17 → 15 | 1.08 |

| Where you meet it | Health | Damage |
|---|---|---|
| Mimic | 2.2 times | 2.6 times |
| Entropy Elemental | 1.25 | 2.6 |
| Hydra | 1.25 | 1.33 |
| Vile Wurm | 1.65 | 3.5 |
| Corpse Garden | the same | 1.9 |

- **The Entropy Elemental still hits as hard as the owner wanted it** ("double the basic attack dmg"): 139 times 2.6 is 361, and it was 360.
- **Red Death, End Times and Decay** have the friend's 30% and 15% on top of that.
- **His numbers for health hold where you meet them**: the Corpse Garden has about 930 at level 5 ("about 900ish"), the Wurm 50% more than the Entropy Elemental, and the Mimic about 220 more a level ("roughly 200").

How often an army wins, before and now, with a small army (three in it) and a large one (four or five):

| | Small | Large |
|---|---|---|
| Hydra | 40 → 34% | 74 → 75% |
| Entropy Elemental | 46 → 38% | 73 → 70% |
| Corpse Garden | 39 → 36% | 87 → 87% |
| Vile Wurm | 21 → 35% | 66 → 74% |
| Red Death | 6 → 5% | 33 → 34% |
| End Times | 8 → 20% | 57 → 65% |
| Decay | 36 → 41% | 64 → 68% |
| Mimic on level 4 | 47 → 51% | 85 → 85% |

Medium and hard fights are as hard as before on every level, within 5 in 100, but for a hard one on level 4 with a small army (44 → 53%). Fights against poachers alone were much harder than their tier, and are easier now: a hard one on level 3 is won 54% of the time, and it was 38%.

## What moves do now
| | Before | Now |
|---|---|---|
| Corpse Flower, Spore Spray | 20 power | 32 |
| Bog Bug, Toxic Snot Spout | 46 | 89 |
| Bramble Elemental, Thorn Bush | 62 | 90 |
| Bog Bat, Snot Rocket, and each puddle | 26 and 10 | 8 and 5 |
| Bog Bat, heals | 46 | 26 |
| Poacher, Whirlwind | 50 | 98 |
| Sharpshooter, Multi-shot | 36 an arrow | 84 |
| Mire Man, Dragged to the Swamp | 105, 2 to 4 Poison, heals 14 for each | 40, 1 to 3, heals 5 |
| Mire Man, Poison Stench | 1 to 3 Poison | 1 or 2, half the time. Always the Stun Counter |
| Viralmander, Toxic Boils and Deluge | 14 damage, heals 9 for each Toxic | 8, heals 6 |
| Swamp Dragon, Veno-Shock and Paralyzed Prey | 62 and 14 for each Toxic, 20 | 80 and 16, 24 |
| Bog Bully, heals | 40 | 20 |
| A Toxic Cluster that bursts | 22 damage | 13 |
| Mire Mantis, Ambush | 36 | 84 |
| Willow Wasp, Infestation | 58 | 54 |
| Snapdragon, Acid Rain | 26 | 10 |
| Paralisk, Nerve Venom | 128 | 82 |
| Blightmaw, Wrap | 28 | 22 |
| Viralphages outside of a host | 16 | 23 to 24, and the Apocalypse 13 |
| Contagion Strain, heals | 44 | 96 |
| Lesser Entropy Elemental, beams and heals | 44, 62 | 66, 66 |
| Hydra | the whole row for full damage, breath 12 | half for everybody but the target, breath 5 |
| Wurm | lance 38, special 14 | 10, 5 |
| Grubs | 1 to 3 a round alike, 46 health, 18 Attack | mostly 1, 40 health, 8 Attack |
| Corpse Sprouts | 44 Attack | 9 |

## Not confirmed
- **Two sizes for the large ones**, and all numbers for where you meet them.
- **"Make a basic attack"** in Ambush and Multi-shot is a stronger one than usual, or the Mantis and the Sharpshooter would need more Attack than their word says.
- **The Hydra does half damage to the rest of the row.** The friend only says that it hits all of them.
- **A round brings 1 Grub five times in seven.** Every Grub takes a blow meant for somebody else, and all of them together were worth seven points of power.
- **His words fit the large ones only next to each other.** With "very high" everything as on a pet they would win every fight.

## Found on the way
**The game stopped with an error** when plants shot at a Clay Pigeon who had come out of a poachers' cage. That is fixed with half a line in its passive (`clapback` in `src/SquadBattler/data/passives.js`), which changes nothing about how it fights. The version that is online still has it.

## To measure again
- `node src/Redux/tools/power.mjs`: everybody next to their tier, about a minute. `--pets` for the rules of the Squad Battler, `--level 3` for what a level is worth.
- `node src/Redux/tools/runs.mjs`: how hard the fights are. `node src/Redux/tools/tiers.mjs --save`: the marks of the home screen.

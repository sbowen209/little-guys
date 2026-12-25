# Next: passives, balance and levels

Asked for by the owner on 2026-12-25. Nothing here has been started. Read `DECISIONS.md` first.
"Default" marks a gap filled in for the owner: use it unless something clearly plays better, and report what you chose.

## 1. Two passives each, three for legendaries
Every pet has exactly 2 passives. The four legendaries have exactly 3, one of them marked `legendary: true`:
Fruit Punch, Sprinkles, Syrup and Hellberus. No other pet is legendary. Add a test for this.

Sprinkles and Syrup already have 3. These are short. The passive to adapt is each pet's other one from the original
Pet Battler (`src/Pets/data/passives.js`); keep its name and idea and fit it to the 3x3 fight:

| Pet | Has | Add | In the original |
|---|---|---|---|
| Peanut | First Impression | Overcharge | gains 3 Energized when it stuns someone |
| Scruffy | Thick Fur | Scruffy (`scruffy_resolve`) | defends better at low health |
| Mosstiff | Photosynthesis | Last Bloom | when knocked out, heals the next ally, even above full |
| Bone Boar | Ossuary Guard | Bone Harvest | gains a Bone Shield when it deals damage |
| Dragon Turtle | Impenetrable | Wear Down | leaves attackers Damp |
| Quillbacabra | Bristleback | Parting Quills | when knocked out, hurts whoever did it, more with Zaptap |
| Famine Wolf | Famine Feast | Crunch | 25% chance of extra damage |
| Bellybummer | Stage Fright | Spooked | gives the enemy it meets Disadvantage |
| Punchadillo | Concussive Blast | Rolling Guard | gains 2 Fade when it stuns someone |
| Milk Truck | Second Stomach | Milk Shake | gains Energized when hit |
| Balto | First Light | Fresh Legs | starts with Powerful |
| Hellberus | Soul Toll, Twin Bite | Pack Leader | from Cerberus, see part 2 |
| Fruit Punch | Punch Drunk, Spiked | a new one | none exists: design one that suits a tank who thrives on chaos |

## 2. Hellberus
Everything Cerberus has (Pack Leader, Twin Bite, and a special at least as good as Twin Fangs), plus the legendary
passive Soul Toll, plus slightly better stats than Cerberus in Health, Attack and both defences. Power stays about 9.0.
If that comes out too strong, weaken Soul Toll, not the stats.

## 3. Fruit Punch's special
It deals no damage. It picks one random standing pet from the whole arena. An ally gets several random buffs; an enemy
gets several random debuffs. Reuse `RANDOM_BUFFS` and `RANDOM_DEBUFFS` in `data/statuses.js`.
Default: Fruit Punch can pick itself, which counts as an ally. Its basic attack still deals damage, since Spiked feeds it.
"Ground Pound" no longer fits, so give it a new name. The unit guide, squad board preview and fight screen must explain it.

## 4. Surprise! (Sprinkles)
At the start, every pet on both sides moves to a random cell anywhere in its own 3x3 grid, not only the cells its squad
already held. Two pets never share a cell. Update the engine, the test that checks for the old rule, the passive's text,
`placements.js`, and the squad board hint that says the cells stay the same.

## 5. Every level worth about the same, and worth more
Today a level adds 5% Health and 10% Attack (`LEVEL_HEALTH`, `LEVEL_ATTACK`). Heals, shields, burns, poison and
damage thrown back do not grow, so tanks and supports gain little. Points of power one level is worth now, from 240 fights
for each pet at levels 1 to 4 among level 1 pets, so rough:

    balto 1.6, wild_cat 1.5, watthog 1.3, cerberus 1.3, hellberus 1.3, fuzzy 1.3, thunder_lion 1.3, necrodoodle 1.2,
    famine_wolf 1.2, syrup 1.0, emboar 1.0, peanut 1.0, hellhound_affinity 1.0, fish_sticks 0.9, celery 0.9,
    punchadillo 0.9, hellhound_physical 0.8, mega_chicken 0.8, fluffy 0.8, fruit_punch 0.8, bone_boar 0.7,
    gnollbacabra 0.7, dovey 0.7, birthday_phoenix 0.7, terror_terrier 0.7, bellybummer 0.7, mosstiff 0.6,
    dragon_turtle 0.6, scruffy 0.5, felightning 0.5, milk_truck 0.5, quillbacabra 0.4, lovey 0.3.   Average 0.9

What is wanted:
- **Level 1 is the reference.** The tier list targets in `data/stats.js` stay as they are, and every pet measures within about 0.3 of its target after the changes above.
- **Every pet gains about the same from a level.** Default: within about 20% of the average. Sprinkles and Fruit Punch should gain slightly more than the rest, about 15 to 25% above average. They are the only two exceptions.
- **A level matters more.** Teams made of weak pets should be close to Virgil's team at an average level of about 3. The lord's share of fights won against five random pets of Virgil's, with the lord's whole team at one level (first two teams, 1200 fights each):

| Lord | L1 | L2 | L3 | L4 | L5 | L6 |
|---|---|---|---|---|---|---|
| Crumb | 3% | 7% | 15% | 27% | 42% | 55% |
| Applewhite | 3% | 9% | 16% | 30% | 43% | 61% |
| Trotter | 8% | 16% | 34% | 51% | 64% | 80% |
| Bristle | 18% | 31% | 46% | 66% | 76% | 87% |

  Default: at level 3 these four should average 45 to 50%. That probably makes a level worth about 2 points instead of 0.9.

How: let the flat amounts grow with level too, and give each pet its own growth in `data/stats.js` where that is not
enough. Growth must change nothing at level 1. Write `tests/levels.mjs` to measure both tables above (one pet raised among
level 1 pets, same seeds at each level), and tune against it.

## 6. Lords and single fight teams
Stronger levels make every lord harder, so set their levels again (`level` and `raised` in `data/lords.js`, `level` in `TEAMS`).
- The bottom four lords have teams that average about level 3 and are close matches. Default: a random player wins 50 to 60% and a careful one 65 to 75% in `lords.mjs`, easiest first. This replaces the older, easier setting for Crumb and Applewhite.
- From there it climbs steadily, with a careful player winning about 5% against Graves. Careful results now, bottom to top: 93, 81, 71, 68, 71, 50, 47, 23, 12, 2%.
- Keep the lords' pets, formations, names and records. Virgil's own levels stay as they are.
- The five single fight teams keep the difficulty they have now. Run `balance.mjs` before changing anything, to have numbers to compare with.

## 7. Show a team's average level
Wherever a team's or lord's level is shown, show the average of its pets' levels, one decimal, without ".0". The lord card
says "2 to 6" today (`levelsOf` in `ui/LeagueScreen.jsx`). Default: also show it beside both squad names on the squad board
(`ui/SquadBoard.jsx`), Virgil's side included, and for the single fight teams.

## Done when
- The rules tests, lint and build pass, with new tests for parts 1 to 5 and 7.
- `power.mjs`, `levels.mjs`, `lords.mjs`, `roles.mjs` and `balance.mjs` meet the targets, or the report says plainly which do not and why.
- `measured.js`, `placements.js`, the `about` lines and passive texts match what the pets do now.
- You have played a league match and a single fight in the browser, at desktop and phone size, and seen Fruit Punch's special, Surprise! and the average levels.
- `DECISIONS.md` has the new decisions, with your own choices marked as not confirmed.

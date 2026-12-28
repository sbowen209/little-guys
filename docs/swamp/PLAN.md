# The new Swamp: plan

Written 28 December 2026. **Steps 1 to 3 are built, on branch `feat/swamp`: the Swamp can be played from the clearing to the temple, with its full fight screen.** Nothing marked "my guess" is confirmed.

The owner's brief: scrap the current Adventure draft and redo it. Follow the mechanics of Little Guys 4.0. Stay close to what
the owner's friend built on Roll20, keep its feel, and improve on it a lot.

- Every enemy, Explore result, Treasure and hero number: `RULES.md`, made straight from the sheet.
- The art, the rebuilt zone maps and the mock-ups: `roll20-art.local/`, on the owner's computer only.

## What it is

One hero climbs the Swamp: 5 levels with 3 zones each (Swamp, Woods, Poison), from the clearing at the bottom to the temple at the top.

1. **Enter a zone** on the next level. Which of the three is random, unless something lets you choose.
2. **Roll 1d3**: Fight, Explore or Treasure. An even chance for each, as in the Roll20 table.
3. **It happens.** 1d3 for which enemy, 1d6 for which Explore result, 1d6 for which Treasure. Exploring also sets off the zone's passive.
   Then its token moves to the right side of the zone, as on Roll20.
4. **Roll again.** Something new happens until you roll one you already had. Then the zone is **Clear**. All three done is a **Full Clear**.
5. **Move on**: another zone on this level, the next level, or go home with everything you found.
6. **The temple** gives the Final Treasure. **Losing your last Heart** ends the run and costs the haul.

**A fight**: both sides roll from 1 to their Power. The higher roll takes a Heart. Every enemy bends that in its own way.

**A cycle**: all five heroes get one run each. A hero who was knocked out sits out the next cycle.

## How it looks

**Decided (the owner, 2026-12-29):** it must look like the friend's Roll20 maps, not like the battlers. How that was done is ours, and not confirmed piece by piece.
Three words to test every screen against: **dark, rich, carved**.

- **You are on his map.** All 17 zones are drawn live from the separate pieces of his pages (`tools/world_art.py` makes them and `data/maps.js`), on one board with
  forest in between, and one camera moves over it. Water slides under the holes in the grass, plants bend in the wind, smoke curls. It gets darker, colder and mistier up to level 5.
  Unseen zones lie in mist, which tears open when you arrive. Whoever you beat lies there with a red X, and CLEAR lands in the corner, as he does it.
- **The graphics card draws it** (`ui/stage/`, WebGL2). React only lays the bar, the words and the rolls over it. Without WebGL the flat maps show.
  `stage.js` is the show on the map, `cave.js` the fight, `layout.js` where everything is (no pictures, so it is tested), `throw.js` and `poses.js` how things move.
- **The kit is made from his own badges** (`tools/kit_art.py`): emptied medallions, his rim rolled out as a frame, his gems, his leather. Letters are carved by `ui/kit/carve.js`.
- **Fight, Explore or Treasure** is one thick coin that gathers from the three badges, tumbles, slows down and slams into the grass. The rules have decided before it is thrown, and a test
  holds the coin against them. Which zone, enemy or find is a light that jumps and stays. A tap finishes a moment.
- **A choice and what you see of it**: `ui/moments.js` cuts it into moments with their times. A refresh still cannot undo a bad roll.

### The fight
- **In his painted cave**, with depth, water, beams, lamps and mist, and its own light for every kind of zone and level. The two are large and lit by the crystal. An enemy comes out of the dark.
- **It plays by itself**, with pause, 1x, 2x, 4x and skip. Paused, you start each round with Attack. The choice is kept on the device (`adventure_pace_v1`).
- **The rolls are two war medallions.** The ring is the measure: a full circle of light is all the Power of that side. Red on the ring is where a Mantis crushes, violet where thorns reach
  you. Yours lands first, then theirs, then they ram each other, and the blow of whoever won lands in the same instant. Rolls within 5 grind first.
- **A round is cut into scenes** (`ui/scenes.js`, with all times), about 2 seconds at 1x. Dice are real dice of bone, and a one is a hit.
- **Every ability has a name, a sign and an effect of its own** (`ui/looks.js`, `ui/stage/effects.js`), made of his sludge, brambles, smoke and plants. The names are ours: the sheet has none.
- **Nothing covers a face**, except for the instant of a blow.

## Building it, in steps

Each step ends with something the owner can open and try. The next one waits for a yes.

1. **Done: the rules, without a screen.** All 45 fights with their abilities, the dice, zones, clearing, moving on. Tests play thousands of runs and check them
   against `RULES.md`. Result: a short table of how often each hero wins each fight, to compare with how it feels at your table.
2. **Done: the board and the climb.** The 17 maps, the badges, the dice, moving through the levels, going home, the temple. Fight, Explore and Treasure
   work in their plainest form. *First version you can play.*
3. **Done: the fight.** The full fight screen, all 20 enemies, every ability shown and explained.
4. **Explore and Treasure.** All 90 results of each kind, the zone passives, poison and toxic, traders, taming, seeds, the Final Treasure.
5. **The five heroes and cycles.** Their 4.0 passives, levels and Power, who is knocked out, and the haul of a whole cycle.
6. **The special badges**, once we know what they do (question 1).
7. **Allies and fishing.** One ally per run, and the fishing hole on level 3 with its eight fish.
8. **Difficulty, the record book and going live.** The new Swamp takes over the Adventure card in the menu. Only then is the old draft removed.

**Later, not in this plan**: Plains and Coast (same engine, new tables and maps), the farm, sigils, upgrades, the stock game. Loot for those is
collected and kept from the start.

## Where it lives

- **A folder of its own, `src/Adventure`**, with its own link `#adventure`, built like Mount Racing: `data`, `rules`, `ui`, `save`, `tests`.
  The rules know nothing about the screen, so they can be tested, and Plains and Coast can use them.
- **A branch of its own, `feat/swamp`**, started from `proto/squad-battler`, because that has the newest menu and shared save.
- **Pets, Squad Battler and racing are not touched**: no edits in `src/Pets`, `src/SquadBattler` or `src/Racing`, and none to their pictures. Their
  tests run before every commit. Tamed pets and mounts are only counted here for now, not sent to those games.
- **The old draft** is 30 files, about 3,300 lines. Only `src/App.jsx` uses any of them, so they can go in one commit.
  The flower pictures in `public/images/resources` stay, because Gil's sheet uses them. Runs saved in the old draft are not carried over.
- **Art** goes in as small copies in `public/images/adventure/`. Enemy names follow the sheet (Kalvadi Raider, not Brute).
- **Live** in a folder of its own next to the Squad Battler's, and only when the owner says so.

## What step 2 has, and what it does not

Run `npm run dev` and open http://localhost:5173/little-guys/#adventure. It is only at that link for now: the menu still opens the old draft.

- **Works**: choosing a hero, the board, rolling, all 45 fights, every zone's own danger, 85 of the 90 Treasures, going on, across or home, the temple with its chest.
- **Says what it is and does nothing yet**: 74 of the 90 Explore results and 5 Treasures. They need choices or things that come in step 4, and are marked `later` in `src/Adventure/data/finds.js`.
- **Heroes** have the level and Power of the sheet, and no passives until step 5.
- **A run is kept on the device** (`adventure_run_v1`), and stored the moment you roll, so a refresh does not undo a bad roll.
- **Chosen, not confirmed**: which picture stands for which loot (bone, shell and skull for small, medium and large Monster Parts, the black chest for Delc, the
  rune stone for Sigil Dust); EXP is part of the haul and lost with it; "Rest and Relaxation" for the sheet's "R and R".
- **Pictures** are made by the four scripts in `src/Adventure/tools` (`small_art`, `world_art`, `kit_art`, `cave_art`) from the full-size art on the owner's computer. `sharp`, which racing uses, is blocked by Windows there.

## How step 1 reads the sheet

The sheet leaves some things open. This is what the game does now, and each is quick to change. **None of it is confirmed.** The first four matter most.

- **Chaos Entropy Elemental** (5B): after every round, each of your Hearts is lost 1 time in 8. Read like that, heroes win 1 to 3% of the time.
- **Entropy Elemental** (4B, 5B): it gets up only the first time it falls.
- **Scourge Strand**: "for each Heart lost" means its own Hearts, so hitting it costs you Power. **Sars Strand** the same: it answers when it is hit.
- **Bramble Terrorhound**: 1d4 brambles, and you roll against each one, a Heart for each you lose.
- **Mire Man** never gets more Hearts than it began with.
- **Corpsepile Flower**: the Power it takes comes back after the fight. **Corpse Flower**: it does not, as the sheet says "for the remainder of the Cycle".
- **Toxic** lasts for one fight, and into the one a Plaguespreader brings. It can bite in the round you get it.
- **Plaguespreader** on level 5 can bring another Plaguespreader, because that is a Viralphage of level 4 too.
- **A tie** is rolled again. **If both fall at once**, you are knocked out.
- **You can go home** only when the zone is clear, and not from the clearing at the start.
- Where Roll20 and the sheet differ on Hearts, the sheet counts.

How often each hero wins each fight: `ODDS.md`. That is without their passives, which come in step 5.

**Working on it**: rules in `src/Adventure/rules`, numbers in `src/Adventure/data`.
`node --test src/Adventure/tests/*.test.mjs` runs the tests, a second in all. Every fight is checked against `RULES.md`, wording included, so a change there shows up as a failed test.
`node src/Adventure/tools/odds.mjs --save` measures the odds again.

## Questions for the owner and their friend

The step in brackets is when the answer is needed.

1. **What do the 27 special badges do?** (6) They are on Roll20 but not in the sheet. One sits on each level of the board, so I think they are its
   "Affixes": 9 red, 9 blue and 9 green. My guesses are in the table below.
2. **Do heroes start fresh or where they are now?** (5) The sheet has Gil at level 9 with 244 Power, Shiva at 7, Crocagator and Tornado Werewolf at 5, Marinska at 4.
   My guess: where they are now.
3. **How does a hero level up?** (5) The sheet gives EXP and shows Power going up by 1 to 10 a level, but not the cost of a level. Roll20 shows bars such as 9/25.
4. **One save for both of you, or one each?** (5) My guess: one shared save, as in the Squad Battler.
5. **Fight 6d80 Bramble Bushes**: do six bushes roll 1d80 each against you, one after another, a Heart for each you lose? (4) My guess: yes.
6. **White Lightning in the Swamp**: what does Tornado Werewolf's enemy have to take? (5) The sheet explains it only for the Plains.
7. **Catastrophe - End Run** on level 5: do you keep the haul? (4) My guess: yes, you are sent home with it.
8. **Hearts that differ**: Scourge Strand on level 5 has 4 in the sheet and 3 on Roll20. (1) My guess: the sheet is right.
9. **Is your friend happy for the art to be in a public project?** (2) Some of it also looks like official art from other games, such as Venusaur as the Veggiesaur.

### The special badges, my guesses

| Fight | My guess | Explore | My guess | Treasure | My guess |
|---|---|---|---|---|---|
| Full Zone Combat | All three rolls are Fights | Full Zone Explore | All three rolls are Explores | Full Zone Treasure | All three rolls are Treasures |
| +1 Difficulty | Enemies from one level up | +30 Power | For the rest of the run | 1 Sigil | Find one |
| -1 Difficulty | Enemies from one level down | -30 Power | For the rest of the run | x2 Treasure | Treasure here counts double |
| +30 Enemy Power | In this zone | +2 Hearts | Gain 2 | Treasure Trove | Several Treasure rolls |
| +50 Player Power | In this zone | -2 Hearts | Lose 2 | Pick Treasure | Choose instead of rolling |
| +1 Enemy Heart | In this zone | +1 Luck | One reroll | Random Zone | Treasure from any zone |
| Pick Opponent | Choose which enemy | Fishing | Fish here | Lose Random | Lose one stack |
| 50/50 Combat | A coin decides the fight | Previous Level | Go down a level | Lose Every | Lose the whole haul |
| Auto Victory | Win without a roll | Sphinx's Riddle | ? | Mimic | The chest fights back |

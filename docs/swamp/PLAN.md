# The new Swamp: plan

Written 28 December 2026, brought up to date on 29 December. **All eight steps are built, on branch `feat/swamp`, and it is live.** So is the redesign after the friend's list: `REDESIGN.md`. Nothing marked "my guess" is confirmed.

The owner's brief: scrap the current Adventure draft and redo it. Follow the mechanics of Little Guys 4.0. Stay close to what
the owner's friend built on Roll20, keep its feel, and improve on it a lot.

- Every enemy, Explore result, Treasure, ally, fish and hero number: `RULES.md`, made straight from the sheet. What of it is in the game, and what is not: `SHEET-CHECK.md`.
- The art, the rebuilt zone maps and the mock-ups: `roll20-art.local/`, on the owner's computer only.

## What it is

One hero climbs the Swamp: 5 levels with 3 zones each (Poison Swamp, Deep Woods, Toxic Bog, and the Fishing Hole in the middle of level 3), from the clearing at the bottom to the temple at the top.

1. **Chance decides who supports you** from the home base. Nobody does it twice in one cycle. The whole map lies open, with every affix.
2. **Embark**, to a zone on the next level. Which of the three is random, unless something lets you choose. There a light goes round **three tokens**: Fight, Explore or Treasure, an even chance for each, as in the Roll20 table.
3. **It happens.** 1d3 for which enemy, 1d6 for which Explore result, 1d6 for which Treasure. Exploring also sets off the zone's passive.
   Then its token is grey, and says Clear.
4. **Again.** Something new happens until you roll one you already had. Then the zone is **Clear**. All three done is a **Full Clear**.
5. **Move on**: another zone on this level, the next level, or go home with everything you found.
6. **The temple** gives the Final Treasure. **Losing your last Heart** ends the run and costs the haul.

**A fight**: both sides roll from 1 to their Power. The higher roll takes a Heart. Every enemy bends that in its own way.

**A cycle**: all five heroes get one run each. A hero who was knocked out sits out the next cycle.

## How it looks

**Since the redesign of 29 December 2026.** The friend's list decides, screen by screen: `REDESIGN.md`, part 2 and 3. What is ours in it: part 8.
Two sentences to test every screen against: **can the player see what is happening, and why?** And: **does anything move that tells the player nothing?** It still has to look like his Roll20 maps: dark, rich, carved.

- **Chance is shown in one way everywhere**: tokens in a row, and a light that goes along them, slower and slower, until it stays on one. Never a die, never a coin. `ui/roulette.js` has the sums, `ui/wheels.js` what lies on the tokens and what is said about them,
  and `ui/Roulette.jsx` draws them. The rules have decided before the light starts, and tests hold the two against each other.
- **The whole map** (`ui/Board.jsx`) is in view before you go and whenever a zone is clear: every affix, the three enemies of every zone, your hero, and what became of each zone. Press a zone to read all it can have in store (`ui/ZoneSheet.jsx`).
- **In a zone** the three tokens lie in the middle, giant, and everything that happens shows itself there, one thing at a time (`ui/Show.jsx`): large words, the bush, the treasure map, the chest, Hearts that break.
- **What was found waits for a button.** A question is asked on the same treasure map.
- **You** are in the upper left on every page: name, Hearts, Power, where you are. **What you have** is in the lower left (`ui/Side.jsx`, `ui/belongings.js`): support, what can be used, signs, loot.
- **A choice and what you see of it**: `ui/moments.js` cuts it into moments with their times. A moment that `waits` stays until its button is pressed. A refresh still cannot undo a bad roll. `ui/words.js` has the words.
- **The graphics card draws only where you are** (`ui/stage/`, WebGL2): his 17 maps, live from their separate pieces, on one board with forest in between, one camera, the place of a fight, and the pond. Everything else lies over it as a page. Without WebGL `Flat.jsx` shows his flat maps, and all the rest is the same.
- **The kit is made from his own badges** (`tools/kit_art.py`): emptied medallions, his rim rolled out as a frame, his gems, his leather. Letters are carved by `ui/kit/carve.js`.
- **The pictures of the show** are made by `tools/show_art.py`, from his pieces wherever he has one: his bush, his chest in two halves, his bones, his fire, and a map on his sand. The skull and the tent are drawn.

### The fight
- **In front of his own pictures**, one for each kind of zone (`NOTES-2.md`). The two are large, and stand still. Whoever is hurt flashes red, and one of their Hearts breaks. Whoever falls fades.
- **A button starts it.** Then it goes on by itself, with pause, 1x, 2x, 4x and skip, small in the lower right. The choice is kept on the device (`adventure_pace_v1`).
- **The rolls are two medallions.** A light goes round each ring at one speed, and no number is there until it stops. Then the ring is the measure: a full circle of light is all the Power of that side. Red on the ring is where a Mantis crushes, violet where thorns reach you. Yours stops first, but when it is about your last Heart, theirs does.
- **Longer when it matters**: `DRAMA` in `ui/scenes.js`, where all times of a fight are.
- **What the enemy can do** stands in the middle, a little in front of the two, and lights up when it happens. Each ability has a name and a sign (`ui/looks.js`). The names are ours: the sheet has none.

### Sound and motion
- **Sound** is off until somebody turns it on. `ui/sound.js` makes all of it with Web Audio, and says for every moment what is heard when.
- **With reduced motion** each moment is one still picture, for a little shorter. The light is there already.

## Building it, in steps

Each step ended with something the owner can open and try.

1. **Done: the rules, without a screen.** All 45 fights with their abilities, the dice, zones, clearing, moving on. Tests play thousands of runs and check them
   against `RULES.md`. How often each hero wins each fight is in `ODDS.md`, to compare with how it feels at your table.
2. **Done: the board and the climb.** The 17 maps, the badges, the dice, moving through the levels, going home, the temple.
3. **Done: the fight.** The full fight screen, every enemy, every ability shown and explained.
4. **Done: Explore and Treasure.** All 90 results of each, the zone passives, poison and toxic, traders, taming, seeds, the Final Treasure. A real choice where the sheet has one.
5. **Done: the five heroes and cycles.** Their 4.0 passives, levels and Power, who is knocked out, and the haul of a whole cycle in rows. White Lightning works since the owner's answer to question 6.
6. **Done: the 27 special badges.** One lies on every level, all five are known from the start, and each takes the place of the roll of its colour, as the owner said on 29 December. What each does there is mostly a guess. The Sphinx came with them, and the Mimic, which is the sheet's.
7. **Done, after the sheet: allies and fishing.** One of his ten allies supports you, by chance. The fishing hole has his eight fish. The first version was a guess: his tabs Allies and Fishing had been missed.
8. **Done: difficulty, the record book, the menu.** You choose any difficulty that is open beside Climb, and reaching the temple at the highest one opens the next. The record book is on the front page.
   The Adventure card opens the new Swamp, and the old draft is gone. It is live, see below.

**Later, not in this plan**: Plains and Coast (same engine, new tables and maps), the farm, sigils, upgrades, the stock game. Loot for those is
collected and kept from the start.

## Where it lives

- **A folder of its own, `src/Adventure`**, with its own link `#adventure`, built like Mount Racing: `data`, `rules`, `ui`, `save`, `tests`.
  The rules know nothing about the screen, so they can be tested, and Plains and Coast can use them.
- **A branch of its own, `feat/swamp`**, started from `proto/squad-battler`, because that has the newest menu and shared save.
- **Pets, Squad Battler and racing are not touched**: no edits in `src/Pets`, `src/SquadBattler` or `src/Racing`, and none to their pictures. Their
  tests run at the end of each part. Tamed pets and mounts are only counted here for now, not sent to those games.
- **The old draft is gone**: 30 files, in one commit of its own ("the old Adventure draft goes"), so `git revert` brings it back. Nothing else used them. Its 15 pictures are still there
  (`public/images/enemies`, `public/images/maps`, and five in `public/images/characters`: Crocagator, Gil_Coast, Gil_Plains, Marinska, Tornadowerewolf). Nothing uses those now either. Runs saved in the old draft are not carried over.
- **Art** goes in as small copies in `public/images/adventure/`. Enemy names follow the sheet (Kalvadi Raider, not Brute).
- **Saves** are on the device, behind `save/device.js`: the run in progress in `adventure_run_v2`, everything that stays between runs in `adventure_book_v1`, how fast fights go in `adventure_pace_v1`, and whether there is sound in `adventure_sound_v1`.
  `save/mend.js` makes the best of what is old or damaged, and `ui/Net.jsx` catches what still breaks a page.
  A run is stored the moment you roll, so a refresh does not undo a bad roll.
- **Pictures** are made by the five scripts in `src/Adventure/tools` (`small_art`, `world_art`, `kit_art`, `fight_art`, `show_art`) from the full-size art on the owner's computer. `sharp`, which racing uses, is blocked by Windows there.

## Live since 29 December 2026

**https://sbowen209.github.io/little-guys/swamp/**, after the owner's yes. It is the `swamp/` folder of the `gh-pages` branch, and holds the Swamp alone: no menu, none of the other games, no database. So nothing on that page can reach the shared save of the Squad Battler.
Its page is `swamp.html` with `src/swamp.jsx`, built by `vite.swamp.config.js`. Everybody's save is on their own device.

**A new version** (only when the owner asks), in Git Bash, from a commit that is pushed:
1. `npx vite build --config vite.swamp.config.js` makes `dist/swamp`. Try it: the `swamp-built` server in `.claude/launch.json`. `ship.sh` empties `dist`, so build after it.
2. Check out `origin/gh-pages` in a separate worktree with `core.autocrlf=false`, replace only the folder `swamp`, and commit.
3. Check that no file outside `swamp/` changed, and push that commit to `gh-pages`, never with force. Then look at the live page.

Never `npm run deploy`: it replaces the whole site.

## What was chosen, not confirmed

- **Fish, traders, Sigils, EXP**: as the friend's notes have them. What is ours in it: `NOTES-2.md`, part 3.
- **Which picture stands for which loot**: bone, shell and skull for small, medium and large Monster Parts, the black chest for Delc, the rune stone for Sigil Dust.
- "Rest and Relaxation" stands for the sheet's "R and R".
- **Difficulty** 4 and 5 add nothing, as the sheet has nothing there. Going back to an easier step is ours.
- Everything else that is a guess is in `MORNING.md`, with the file it is in.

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
- Where Roll20 and the sheet differ on Hearts, the sheet counts for now. The owner says Roll20 is right, and asks the friend first: `ROLL20-DIFFERENCES.md`.

How often each hero wins each fight, with their own passives: `ODDS.md`. It was measured at difficulty 0 and without an ally.

**Working on it**: rules in `src/Adventure/rules`, numbers in `src/Adventure/data`.
`node --test src/Adventure/tests/*.test.mjs` runs the tests, a few seconds in all. Every fight is checked against `RULES.md`, wording included, so a change there shows up as a failed test.
`node src/Adventure/tools/odds.mjs --save` measures the odds of each fight again, and `climbs.mjs` beside it plays whole climbs. What they say: `BALANCE.md`.

## Questions for the owner and their friend

The step in brackets is where the answer belongs. **All but the second half of question 1 have been answered** (the owner, 29 December). What the answers changed is built, but for the Hearts of question 8: `REDESIGN.md`, part 5. The questions about single lines of the sheet, 14 more, are in `SHEET-CHECK.md`.

1. **What do the 27 special badges do?** (6) They are on Roll20 but not in the sheet. One sits on each level of the board, so I think they are its
   "Affixes": 9 red, 9 blue and 9 green. **When they count is answered** (the owner, 29 December): see "The special badges" below. What each of them does is still my guess.
2. **Do heroes start fresh or where they are now?** (5) The sheet has Gil at level 9 with 244 Power, Shiva at 7, Crocagator and Tornado Werewolf at 5, Marinska at 4.
   **Answered: where they are now.** That is what the game does.
3. **How does a hero level up?** (5) The sheet gives EXP and shows Power going up by 1 to 10 a level, but not the cost of a level. Roll20 shows bars such as 9/25.
   **Answered: each level costs more than the one before.** By 5, as Roll20 and the sheet show: `ROLL20-DIFFERENCES.md`, part 3. Built.
4. **One save for both of you, or one each?** (5) **Answered: one shared save, as in the Squad Battler, but not to be set up yet.** For now it is one on each device.
5. **Fight 6d80 Bramble Bushes**: do six bushes roll 1d80 each against you, one after another, a Heart for each you lose? (4) **Answered: yes.**
6. **White Lightning in the Swamp**: what does Tornado Werewolf's enemy have to take? (5) The sheet explains it only for the Plains.
   **Answered (the owner, 29 December):** 1d100 for every level, against the enemy's roll. Built.
7. **Catastrophe - End Run** on level 5: do you keep the haul? (4) **Answered: no.** Built.
8. **Hearts that differ**: Scourge Strand on level 5 has 4 in the sheet and 3 on Roll20. (1) **Answered: where they differ, assume Roll20 is right.** The owner asks the friend about each one first: `ROLL20-DIFFERENCES.md`. The game still has 4.
9. **Answered: the friend is fine with their art being public** (the owner, 29 December). (2) Still open: some of it looks like official art from other games, such as Venusaur as the Veggiesaur.

### The special badges

**Decided (the owner, 29 December 2026):** a badge takes the place of the Fight or the Explore of its zone. In their words: "if I roll explore with a blue affix, I roll whatever features that explore region has like toxic then instead of the usual explore roll i get +30 power".
So the colour says which roll: red is Fight, blue is Explore. When you come in, a badge does nothing by itself. An Explore still brings the danger of the zone first (twice from difficulty 2 on, on levels 4 and 5), Crocagator's Hearts at the lake, and a haul that is hidden there. Then comes the badge, and no 1d6.

**Decided (the friend, 29 December 2026):** all five are known from the start. Levels 1, 2 and 3 have one red, one blue and one green, in random order. Levels 4 and 5 have any.
On level 1 there is no Previous Level and no -1 Difficulty, and on level 5 no +1 Difficulty, because they would do nothing there: that is mine.

**Chosen by me, not confirmed:**
- **Green is the same for Treasure.** The owner did not mention green.
- **Red that only changes a number** (+30 Enemy Power, +50 Player Power, +1 Enemy Heart) counts for the Fight you roll, and for whoever comes straight after it, such as a second Poacher. It does not count for a fight that an Explore finds.
- **x2 Treasure** doubles the Treasure you roll, and no longer one that an Explore or Gil's flower finds in that zone.
- **Full Zone Combat, Explore and Treasure** cannot take the place of one roll, so they still make all three rolls the same, and those are usual rolls.
- **If the paths shifted** and a zone has two Explores, a blue badge counts for both. If it has none, the badge does nothing.
- **"Next Treasure is doubled" or "lost"** counts for the 1 Sigil badge, and for the first Treasure of a Trove. It waits if the badge takes something instead of giving it.
- **Allies**: Averna, Akiza, Castalan, the Cat Prince and the potion of Sensing have no say where a badge leaves nothing to roll. With x2 Treasure, Random Zone and Pick Treasure they do what they did.
- **Rerolls**: what a blue or green badge did can be rolled again, with luck you had before. A fight still never.

What each of them does in its place:

| Fight | My guess | Explore | My guess | Treasure | My guess |
|---|---|---|---|---|---|
| Full Zone Combat | All three rolls are Fights | Full Zone Explore | All three rolls are Explores | Full Zone Treasure | All three rolls are Treasures |
| +1 Difficulty | An enemy from one level up | +30 Power | For the rest of the run | 1 Sigil | Find one |
| -1 Difficulty | An enemy from one level down | -30 Power | For the rest of the run | x2 Treasure | The Treasure counts double |
| +30 Enemy Power | In that Fight | +2 Hearts | Gain 2 | Treasure Trove | Three Treasure rolls |
| +50 Player Power | In that Fight | -2 Hearts | Lose 2 | Pick Treasure | Choose instead of rolling |
| +1 Enemy Heart | In that Fight | +1 Luck | One reroll | Random Zone | Treasure from any zone |
| Pick Opponent | Choose which enemy | Fishing | Fish here | Lose Random | Lose one stack |
| 50/50 Combat | Half the time won, half the time 2 Hearts lost | Previous Level | Go down a level | Lose Every | Lose the whole haul |
| Auto Victory | Win without a roll | Sphinx's Riddle | Right: a Treasure and a reroll. Wrong: a Heart | Mimic | The chest fights back (the sheet has its numbers) |

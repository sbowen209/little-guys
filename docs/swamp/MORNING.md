# Good morning: the Swamp, what happened tonight

**Answered on 29 December 2026:** your friend is fine with their art on a public page. It went live the same day, after your yes: see "It is live" below.

**Still a question for you:** some of the pictures look like official art from other games (Venusaur as the Veggiesaur, Vileplume as the Corpse Flower). Those are not your friend's to give away. Should they stay?

Sixteen more came in on 29 December, from the Roll20 pages: nine of the ten allies, five potions, the milk, and another trader. Nine went out. The pictures that are only inside the spreadsheet were left there.

## Where I am now

Everything in the brief is built, and the bug hunt is done, and the friend's sheet is checked line by line. It is live too: see "It is live" below.

## The special badges, after what you said on 29 December

**Not online yet.** The page your friend has still plays the old way. It goes online when you say so.
- **A badge takes the place of the roll of its colour, and does nothing when you walk in.** Roll Explore where a blue one lies: first the danger of the zone, such as Toxic, and then +30 Power instead of a find.
- **You see it.** On arrival it says when it counts. When its roll comes up, it rises from its corner and slams down over the coin.
- **Three questions for you**: is green the same for Treasure? What should the three Full Zone badges do? Should a red badge also count for a fight that an Explore finds? What I chose meanwhile, and the smaller choices: `PLAN.md`, "The special badges".
- A climb that was stored before goes on as it was, and does not get the badge of its zone a second time.
- A small bug went with it: if a badge won the last of the three rolls for you, the page said you had rolled something twice, instead of "full clear".

## Built after your answers, 29 December

**Not online yet.** White Lightning, the new XP costs, Catastrophe takes the haul, and Shiva goes home with nothing if she won no fight on a level and has no zone left there. She is warned when she enters the last one.
And the easy ones from your notes: fights take more than twice as long and nobody sways, the coin is quicker and lower, only whoever is done is dark on the front page, every die outside a fight says what it is for and what it was, and supports stay at the home base, with a button that says what they do.

## Shiva turns red

**Not online yet either.** Once her second life is used, she is the red Shiva from your friend's Roll20 pages. She changes in the flash as she gets up, and stays red until that climb is over: in the fight, on the map, in later fights and at the end. The next climb begins with the golden one. No rule changed.

## Your notes for the big redesign

They are in `REDESIGN.md`, together with your friend's list, which goes screen by screen. What to go through with your friend, one by one: `ROLL20-DIFFERENCES.md`.

## The bug hunt and the sheet, 29 December

**The biggest find: three tabs of the friend's sheet had never been read.** The game had guesses where the sheet has answers. Now it is his:
- **Ten allies** with their own abilities, in place of eight animals with abilities I made up. One is called "The Explorer", because the sheet has no name for that one. To get the animals back: they are in git, before commit `321783d`.
- **Fishing** with his eight fish, their HP and dice, against the five dice of the rod. It is a small game of its own now.
- **The Mimic**: 500 Power, one Heart, three Treasures.

What matches, what differs, and **14 questions for your friend**: `SHEET-CHECK.md`. White Lightning still does nothing, and there is a proposal for it at the top of the list.

**Bugs that are fixed**, each with a test where a test can reach it:
- **A broken climb can no longer lock you out.** Any error now shows a page where you can try again, or let that climb go. Levels and everything brought home stay. A stored climb or book that is old or damaged is mended as far as it goes.
- **Free rerolls without end.** Whoever got the Sphinx's riddle right could roll for the Treasure again and again, because she pays with a reroll each time. A reroll now needs luck you had before, and is only offered where a die decided something.
- Fights that a badge decides could be rolled away. Forking Paths went past a shut temple and past Shiva's rule, and with both paths closed the button said "undefined".
- After resting you owe a fight. If a badge won that fight for you, you owed another one.
- After you were knocked out, Treasures went on being opened. Poison in a Mimic's Treasure took a Heart without a word, and neither doubled Motes nor the extra temple prize were mentioned.
- The picture stood still when an ally rolled a die with three sides, because there was no such die. If a phone took the picture away while the game was in the background, it stayed black. Now it comes back.
- On tablets, and now and then on a wide screen, the main button ran off the edge.
- Two tabs of the game are kept in step, so the older one cannot roll again what the other has rolled.

**How it was tested**: a small program played about 60 climbs through the real buttons, with more than 200 refreshes at random moments, at the three sizes, at 1x, 2x, 4x, pause and skip, and with reduced motion. Nothing was counted twice, lost, or rolled again. Hundreds of thousands of choices more went through the rules alone. 195 tests pass.

**Better now:**
- **Sound**, off until you press the loudspeaker on the front page or in a fight. Bronze, bone, water and low drums, all made in the browser. I cannot hear, I only measured it: please listen.
- **Every enemy arrives in its own way**: the Bog Bug comes down dripping, the Hydra rises out of the water, brambles burst open, and the Mimic is a chest until it is not.
- **Reduced motion** used to play everything faster, and some things flickered. Now it shows one still picture for each moment.
- **Without WebGL** you now see your hero, the enemy and the badges.
- **Going home asks once more**, because on a phone that button is right beside the others. A tap too many while you hurry no longer chooses anything.
- **Balance**, as advice only: `BALANCE.md`. The short version: Shiva wins nearly every fight and still reaches the temple least.

## What to look at first

`npm run dev`, then http://localhost:5173/little-guys/ and the Adventure card. Choose somebody, press Climb, and press Roll a few times. Then the map button. On the front page, the medallion beside Climb is the difficulty, and the book at the top right is the record book.

## What is done

- **Phase 1, the kit.** Every button, panel and medallion is made from your friend's own badges: their letters taken out, their rim rolled out so it can run round any shape, their gems and leather. Letters are carved in the browser in the same style. `tools/kit_art.py` makes it.
- **Phase 2, living zones.** All 17 maps are drawn live from the separate pieces: water moves under the holes in the grass, plants bend, smoke curls, the waterfall falls, the great fish glides.
- **Phase 3, one board and one camera.** The whole game is one map with forest between the zones. Moving on is a flight over it. The map button pulls out to the whole board. Unseen zones lie in mist. Whoever you beat lies on the map with a red X.
- **Phase 4, the throw.** The badges gather into one thick bronze coin that tumbles, slows, and slams into the grass. Which zone, which enemy and which find are chosen by a light that jumps and stays.

- **Phase 5, the cave.** Every fight is in the painted scene from the friend's Roll20 page. It has depth, moving water, beams from the crystal, breathing lamps and mist, and its own light per zone and level. The two who fight are large, lit by the crystal, and an enemy comes out of the dark.
- **Phase 6, the rolls.** Two war medallions. The ring fills with light (a full circle is all the Power), the number turns like wheels, then they ram each other and the lower one cracks. Dice for abilities are real 3D dice.
- **Phase 7, blows and abilities.** All 19 have their own effect, made of the friend's sludge, brambles, smoke and plants.
- **Phase 8, the other pages.** The five stand in the clearing and the one you choose comes forward. The black chest in the temple opens and throws out what it kept. Going home is a flight back to the clearing. Knocked out: a red X over the hero, and one after the other over the haul.
- **Phase 9.** Three rounds of looking at every screen at three sizes. What the third one changed:
  - Pick Opponent, Pick Treasure and the trader show pictures to choose from. On a phone you could not see who you were choosing before.
  - On a phone, questions and results no longer lie over your hero, what you found or the big badges. Lying down, an ending stands beside the hero instead of over them.
  - Dice have all their numbers now, and a coin shows what each side means. The poison is one wet splash that runs down, not rows of puddles. The mist has no straight edges any more.
  - The Previous Level badge comes down before it leads you back. Before, you were sent back without a word.
  - **One real bug: after going home, refreshing the page left it blank.** Fixed, with a test.
- **Step 4, Explore and Treasure.** All 90 results of each now do what the sheet says: traders, taming, forks, seeds, the deep swamps, hiding a haul, double or nothing. Where the sheet has a choice, you get one. Every rule has a test.
- **Step 5, heroes and cycles.** Everybody has their passives from the sheet, each with its own effect in a fight. Levels, EXP and Power stay. All five get one run in a cycle, then a page shows the haul in rows, with a red X over what was lost. Whoever was knocked out sits out the next cycle. The odds are measured again in `ODDS.md`.
- **Step 6, the special badges.** All 27. One lies on every level, and you see where when you get there. It comes down huge, and goes to its corner until its colour is rolled. The Mimic is an enemy, and the Sphinx asks riddles.
- **Step 7, allies and fishing.** Three allies wait in the clearing, and one goes with you, on the map and in the cave. The fishing hole has eight fish. Both were redone after the sheet, see above.
- **Step 8, difficulty and the record book.** Reaching the temple at the highest difficulty that is open opens the next one, up to 6, and you can always go back to an easier one. When the temple is shut, the game says why. The record book counts climbs, temples, fights, and every enemy, fish, flower and creature. What nobody has beaten or found yet is a dark shape.
- **The menu.** The Adventure card opens the new Swamp. The old draft is out, in one commit of its own, so it can be brought back.
- **The other games** were tested again: all 82 tests of racing pass. In the Squad Battler the same six fail as before this work began, and nothing new. I opened all of them once after the old draft went.

## It is live

**https://sbowen209.github.io/little-guys/swamp/**, since 29 December 2026, after your yes. Send that link to your friend.
- **It holds the Swamp alone.** The other four games are not in it, so it cannot touch the save you two share in the Squad Battler. That was my choice: all five would be one step more.
- **Everybody has their own save**, on their own phone or computer.
- The front page of the site and the Squad Battler are exactly as they were. Neither has a link to the Swamp.
- The pictures that look like official art are on it, see the top.

## Choices I made for you

- **The map is drawn by the graphics card (WebGL)**, not as separate web page elements. That is what makes the water, the light and the coin possible, and it stays smooth. If a phone cannot do it, the flat maps show instead. If a phone is slow, it draws fewer pixels.
- **The kit is made from the real badges**, instead of drawn after them. It looks more like his than anything drawn could.
- **Letters**: Modern Antiqua, narrowed, for titles and numbers. Alegreya Sans for longer text. Both are free to use, and their licences are in `public/fonts/adventure`.
- **A run now remembers who you beat in each zone** (`fallen` in `rules/run.js`), so they can lie there. No rule changed.
- **Questions the sheet leaves open** (each is one line to change, in `rules/events.js` or `data/finds.js`):
  - Six Bramble Bushes roll 1d80 each against your Power, one after another, a Heart for each you lose.
  - The Bandit Outpost and Mote City: the first look is safe, then 20%, 40%, 60% and so on that something comes.
  - A trader swaps whole stacks, one for one. You can go back to him as long as you are on his level.
  - "Next Treasure" counts for the next Treasure of a zone, not for one you buy.
  - A reroll takes back your last roll outside a fight and rolls it again. It never undoes a fight.
  - The spring in 2A also protects from the Bog Bug's poison.
  - Reaching into poison stops after 10 times, or somebody who cannot be hurt would never stop.
  - Points for taming, and a haul hidden at the lake, stay between runs, also when you are knocked out.
  - Which picture stands for which zone flower follows the plants your friend put beside each map.
  - Potions and milk can be used once, and you see them beside your name. A fish that got away is gone, but the Bramble Terror remembers what you took from it.
- **Heroes** (all in `data/heroes.js` or `rules/`):
  - They start at the level and Power of the sheet, not fresh.
  - **What a level costs was a guess**: 10 EXP up to level 7, then 20, then 25. You have answered it: 10, 15, 20 and so on (`ROLL20-DIFFERENCES.md`). A new level brings 1d10 Power, once the sheet has no number for it.
  - Gil's Cultivation Roll works 1 time in 4. The sheet does not say how likely it is.
  - Shiva's second life works once a run. She cannot go up without a fight won on that level, so sometimes she can only go home.
  - Marinska can pay a Heart to roll again, as often as she likes, but never her last one.
- **All guesses, nobody has confirmed any of these**, each in one place:
  - What each badge does when its colour is rolled, all but the Mimic: `data/badges.js`, after the table in `PLAN.md`. When they count is yours now. 50/50 Combat costs 2 Hearts if the coin falls against you, instead of ending the run.
  - The Sphinx: a right answer gives a Treasure and a reroll, a wrong one costs a Heart. The riddles are mine.
  - How a cast goes, step by step: `rules/fishing.js`. The numbers are the sheet's.
  - That three of the ten allies come to the clearing, and you take one: `data/allies.js`.
- **The old draft's 15 pictures are still there** (three swamp maps, its enemies, and five of its heroes, two of them Gil for the Coast and the Plains). Nothing uses them. I left them because you never mentioned them: say so if they can go.
- **Everything is kept on the device**, behind `save/device.js`. A shared save can take its place there.

## What did not work

- **White Lightning** (Tornado Werewolf) did nothing at first. Since your answer it works: 1d100 for every level.


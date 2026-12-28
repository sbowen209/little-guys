# Good morning: the Swamp, what happened tonight

**A question for you first:** the pictures your friend made or collected are in this public repo now. Are they fine with that? Some also look like official art from other games (Venusaur as the Veggiesaur, Vileplume). Nobody has answered this yet.

## Where I am now

Everything in the brief is built, except going live. That waits for you: see "Not live yet" below. After this comes a bug hunt in a chat of its own, from `HANDOVER.md`.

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
- **Step 6, the special badges.** All 27. One lies on every level, and you see where when you get there. It comes down huge, and goes to its corner. The Mimic is an enemy now, and the Sphinx asks riddles.
- **Step 7, allies and fishing.** Three of the friend's animals wait in the clearing, and one goes with you, on the map and in the cave. The fishing hole has the eight fish from his table, and the great one itself if there is wax on the line.
- **Step 8, difficulty and the record book.** Reaching the temple at the highest difficulty that is open opens the next one, up to 6, and you can always go back to an easier one. When the temple is shut, the game says why. The record book counts climbs, temples, fights, and every enemy, fish, flower and creature. What nobody has beaten or found yet is a dark shape.
- **The menu.** The Adventure card opens the new Swamp. The old draft is out, in one commit of its own, so it can be brought back.
- **The other games** were tested again: all 82 tests of racing pass. In the Squad Battler the same six fail as before this work began, and nothing new. I opened all of them once after the old draft went.

## Not live yet

The build for the live page is tested and works. I did not put it online, because these are yours to decide:
1. **Is your friend fine with their art on a public page?** The question at the top. This is the main one.
2. **What should the page have in it?** The build has all five games in it. A second Squad Battler online would write to the same shared save as the one you already have there. My advice: leave the others out, or link to the live one.
3. **Before or after the bug hunt?** My advice: after. The blank page above only came up today.

How to do it is in `PLAN.md`, "Going live".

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
- **Heroes** (all in `data/heroes.js` or `rules/`):
  - They start at the level and Power of the sheet, not fresh.
  - **What a level costs is a guess** from the bars on Roll20: 10 EXP up to level 8, then 20, then 25. A new level brings 1d10 Power, once the sheet has no number for it.
  - Gil's Cultivation Roll works 1 time in 4. The sheet does not say how likely it is.
  - Shiva's second life works once a run. She cannot go up without a fight won on that level, so sometimes she can only go home.
  - Marinska can pay a Heart to roll again, as often as she likes, but never her last one.
- **All guesses, nobody has confirmed any of these**, each in one place:
  - What the 27 badges do: `data/badges.js`, after the table in `PLAN.md`. 50/50 Combat costs 2 Hearts if the coin falls against you, instead of ending the run.
  - The Sphinx: a right answer gives a Treasure and a reroll, a wrong one costs a Heart. The riddles are mine.
  - The names of the fish and what it takes to catch them: `data/fish.js`. The lake monster too.
  - What the eight allies do: `data/allies.js`. Your friend may know better.
- **The old draft's 15 pictures are still there** (three swamp maps, its enemies, and five of its heroes, two of them Gil for the Coast and the Plains). Nothing uses them. I left them because you never mentioned them: say so if they can go.
- **Everything is kept on the device**, behind `save/device.js`. A shared save can take its place there.

## What did not work

- **White Lightning** (Tornado Werewolf) does nothing yet. The sheet explains it only for the Plains, so I did not guess.


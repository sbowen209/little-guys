# The Swamp: where it stands, for you

**Your friend's second list is built, all of it, and online since 29 December 2026, after your yes.** Same link as before, and a climb that was going on goes on. Everything he asked for, point by point, and what I decided on the way: `NOTES-2.md`.

**What to look at first:** a fight (the light on the ring, and his backdrops), a trader in 2A or 2C, the Fishing Hole, and "Cycles and loot" on the front page.

**Good to know:** three of his fish pictures look like official art from another game (Bramble Balloonfish, S. Bramble Balloonfish, Bramble Terror), like Venusaur and Vileplume. They are online with the rest. Say so if you want others in their place.

**What follows is from before that list.** Where it differs, the list goes first: EXP is never lost now, a level costs 50, and the Explorer is gone.

**The redesign is built, and it is online** since 29 December 2026, after your yes: https://sbowen209.github.io/little-guys/swamp/. Your friend's list, screen by screen, and your own notes. Your friend has the same link as before. A climb they had begun goes on where it was.

## What to look at first

Open the link above. Choose somebody and press Climb.
1. **The light.** Chance decides who supports you: a light goes along ten pictures and stays on one. Everything that happens by chance now looks like that.
2. **The whole map.** Every zone, every affix, and three small enemies in each. Press a zone to read what it can have in store. Is everything there that you need to decide?
3. **Embark.** The light goes along the zones, you walk there, and the camera goes in. Then the three giant tokens.
4. **A fight.** A button starts it. Is the wait between the blows right? Try to get down to one Heart.

## What is different

- **No dice and no coins, anywhere.** Tokens, and a light that stays on one. It says what is at stake, and then what came of it.
- **The map is zoomed out** before you go and whenever a zone is clear. No mist. You see where the affixes are, on all five levels, from the start.
- **Support comes by chance**, never the same one twice in a cycle, and sits in the lower left with one sentence.
- **The lower left** also has what you can use, signs for what is good or bad for you, and your loot, tiny. Press one to read it, and to use it.
- **Explore** unfolds a treasure map, and it says what you found and what that does. **Treasure** is a large chest that opens. **Fight** is a bush that shakes.
- **In a zone that is clear** you choose: Return home, Stay on this level, or Explore deeper. One that is not open says why.
- **Fights are calm.** Nobody sways, jumps or falls over. Whoever is hurt flashes red and a Heart breaks. The rolls take longer, and much longer when it is about the last Heart.
- **Defeated**: your hero in the middle, everything else black, and then what was lost.
- A good part of the old show is gone: the coin, the mist, the flying enemies, the sludge. Most of it moved without telling you anything.

## What I chose myself

The full list is in `REDESIGN.md`, part 8. The ones you may notice:
- The light on the three tokens starts by itself. Only if you could use something first, a button waits.
- After every find, Treasure and won fight you press "Go on". That is also when luck can be used.
- What a zone can have in store says what each thing does, in one line.
- Enemies and heroes stand still, and so do the trees. Only water and smoke move, slowly.

## Questions for you

1. Support: a new one for every climb, as now, or one for a whole cycle?
2. Do you want to choose the zone, or only the level, as now?
3. Does EXP stay when a hero is knocked out? Now it is lost with the rest, and levels come very slowly: `BALANCE.md`.
4. Shiva goes home while another zone on that level is still open: does she keep everything, as now?
5. Three about the affixes: is green the same for Treasure? What should the three Full Zone ones do? Does a red one count for a fight that an Explore finds? What it does meanwhile: `PLAN.md`, "The special badges".
6. Some pictures look like official art from other games (Venusaur as the Veggiesaur, Vileplume as the Corpse Flower). They are not your friend's to give away. Should they stay?

And with your friend: `ROLL20-DIFFERENCES.md`, and the questions in `SHEET-CHECK.md`.

## Built after your answers, before the redesign

Online as well. White Lightning, the new XP costs, Catastrophe takes the haul, and Shiva goes home with nothing if she won no fight on a level and has no zone left there. She is warned when she enters the last one.
An affix takes the place of the roll of its colour, and does nothing when you walk in. Shiva is red once her second life is used, until that climb is over.

## The bug hunt and the sheet, 29 December

**The biggest find: three tabs of the friend's sheet had never been read.** The game had guesses where the sheet has answers. Now it is his:
- **Ten allies** with their own abilities, in place of eight animals with abilities I made up. One is called "The Explorer", because the sheet has no name for that one. To get the animals back: they are in git, before commit `321783d`.
- **Fishing** with his eight fish, their HP and dice, against the five dice of the rod. It is a small game of its own now.
- **The Mimic**: 500 Power, one Heart, three Treasures.

What matches, what differs, and **14 questions for your friend**: `SHEET-CHECK.md`.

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

**Better since then:**
- **Sound**, off until you press the loudspeaker on the front page or in a fight. Bronze, bone, water and low drums, all made in the browser. I cannot hear, I only measured it: please listen.
- **Reduced motion** used to play everything faster, and some things flickered. Now it shows one still picture for each moment.
- **Without WebGL** you now see your hero, the enemy and the badges.
- **Going home asks once more**, because on a phone that button is right beside the others. A tap too many while you hurry no longer chooses anything.
- **Balance**, as advice only: `BALANCE.md`. The short version: Shiva wins nearly every fight and still reaches the temple least.

## It is live

**https://sbowen209.github.io/little-guys/swamp/**, since 29 December 2026, after your yes. Send that link to your friend.
- **It holds the Swamp alone.** The other four games are not in it, so it cannot touch the save you two share in the Squad Battler. That was my choice: all five would be one step more.
- **Everybody has their own save**, on their own phone or computer.
- The front page of the site and the Squad Battler are exactly as they were. Neither has a link to the Swamp.
- The pictures that look like official art are on it, see the top.

## Choices I made for you

- **The map is drawn by the graphics card (WebGL)**, not as separate web page elements. That is what makes the water and the light possible, and it stays smooth. If a phone cannot do it, the flat maps show instead. If a phone is slow, it draws fewer pixels.
- **The kit is made from the real badges**, instead of drawn after them. It looks more like his than anything drawn could.
- **Letters**: Modern Antiqua, narrowed, for titles and numbers. Alegreya Sans for longer text. Both are free to use, and their licences are in `public/fonts/adventure`.
- **A run now remembers who you beat in each zone** (`fallen` in `rules/run.js`), so they can lie there. No rule changed.
- **Questions the sheet leaves open** (each is one line to change, in `rules/events.js` or `data/finds.js`):
  - Six Bramble Bushes roll 1d80 each against your Power, one after another, a Heart for each you lose.
  - The Bandit Outpost and Mote City: the first look is safe, then 20%, 40%, 60% and so on that something comes.
  - The trader is your friend's own now: `NOTES-2.md`. You can go back to him as long as you are on his level.
  - "Next Treasure" counts for the next Treasure of a zone, not for one you buy.
  - A reroll takes back your last roll outside a fight and rolls it again. It never undoes a fight.
  - The spring in 2A also protects from the Bog Bug's poison.
  - Reaching into poison stops after 10 times, or somebody who cannot be hurt would never stop.
  - Points for taming, and a haul hidden at the lake, stay between runs, also when you are knocked out.
  - Which picture stands for which zone flower follows the plants your friend put beside each map.
  - Potions and milk can be used once, and you see them in the lower left. A fish that got away is gone, but the Bramble Terror remembers what you took from it.
- **Heroes** (all in `data/heroes.js` or `rules/`):
  - They start at the level and Power of the sheet, not fresh.
  - **What a level costs was a guess**: 10 EXP up to level 7, then 20, then 25. You have answered it: 10, 15, 20 and so on (`ROLL20-DIFFERENCES.md`). A new level brings 1d10 Power, once the sheet has no number for it.
  - Gil's Cultivation Roll works 1 time in 4. The sheet does not say how likely it is.
  - Shiva's second life works once a run. She cannot go up without a fight won on that level, so sometimes she can only go home.
  - Marinska can pay a Heart to roll again, as often as she likes, but never her last one.
- **All guesses, nobody has confirmed any of these**, each in one place:
  - What each badge does when its colour is rolled, all but the Mimic: `data/badges.js`, after the table in `PLAN.md`. When they count is yours now. 50/50 Combat costs 2 Hearts if it goes against you, instead of ending the run.
  - The Sphinx: a right answer gives a Treasure and a reroll, a wrong one costs a Heart. The riddles are mine.
  - How a cast goes, step by step: `rules/fishing.js`. The numbers are the sheet's.
- **The old draft's 15 pictures are still there** (three swamp maps, its enemies, and five of its heroes, two of them Gil for the Coast and the Plains). Nothing uses them. I left them because you never mentioned them: say so if they can go.
- **Everything is kept on the device**, behind `save/device.js`. A shared save can take its place there.

## Before the redesign

How the first version came about, step by step, is in `PLAN.md`, "Building it, in steps". What it looked like then (the coin, the mist, dice of bone, an arrival for every enemy) is in git, before commit `dfe28a6`.

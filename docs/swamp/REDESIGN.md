# The redesign of the Swamp

Written 29 December 2026. **It is built, on branch `feat/swamp`, and online since the same day.** The friend gave a list of how everything should go, screen by screen, and the owner asked for it to be built. Before that the owner had given notes of their own. Both are here, and part 8 says how each of them came out.
**There is a second list since: `NOTES-2.md`. Where the two differ, that one goes first.**
Where this differs from `PLAN.md`, `START-HERE.md` or `MORNING.md`, this goes first. The rules and numbers of the sheet stay as they are, unless it says so here.

1. The main point
2. The friend's list, word for word
3. The same, screen by screen, with what I make of it
4. The owner's notes that go with it
5. Rules the owner has answered
6. Later: do not set any of this up yet
7. Questions
8. How it came out, and what I chose

## 1. The main point

**The player has to see enough to understand what is happening, and to decide.** "As a player, I can't see enough of what's happening and have enough information to know." (the owner)
And what happens by chance is shown in **one way everywhere: tokens that light up one after the other until one stays lit.** No dice, no coins.

## 2. The friend's list, word for word

> When cycle starts, have a roulette that picks a single unpicked support this cycle at random
> They should then be made minitature and displayed in the bottom left, with a brief 1 sentence explanation of what they do
> Usable items should also be displayed down in the bottom left, and can be selected and used when appropriate
>
> At start map should be fully zoomed out, and the player can see every zone before hitting "embark"
> The affixes of the zones should be on display
> levels 1 2 and 3 should all have a different type of affix, namely combat/explore/treasure, chosen randomly
> levels 4 and 5 each have 1 affix, can be any time
> When zoomed out, the zones should each feature 3 tiny sprites illustrating the enemies in that zone, so the player can see in advance
>
> After embarking, while zoomed out, the player moves to that zone, then the camera zooms in
> For a brief pause it should say something in big text like "Level X - Poison Swamp". The levels are 1-5, and the zones are "Poison Swamp", "Toxic Bog", and "Deep Woods". Zone 3-2 should specifically be "Fishing Hole"
>
> Now that the banner fades and the camera is more zoomed in, it then displays the remaining 3 tokens (fight/explore/treasure) as big emblems in the middle of the screen. Some sort of glowing cycle animation that after a few seconds rests on one. This cycle animation should take a bit longer and 4 and even longer on level 5, to build suspense. Once the cycle animation selects the outcome, the following could happen
>
> Fight: The tokens fade and a giant bush comes in the center of the screen. The bush shakes a bit, before revealing the enemy behind. It transitions to the fight screen, more on that later
> Explore: The tokens fade and we have to roll for the zone specific pentalty. Display a large text banner that says either "Poison Swamp", "Toxic Bog", or "Rest and Relaxation".
> For the poison, display 4 circle tokens, 2 randomly with a poison skull crossbone and two that are safe, then glow cycle between them to choose. For toxic bog, it should be 4 circular tokens with one having a purple toxic skull crossbone, and it cycles. These cycle animations should all be consistent btw, similar to selecting the fight/explore/treasure when the zone was entered. For R+R, same thing, but one token should have a relaxing tent and campfire. These fade and we transition to the explore mechanic
> A large map (like pirate treasure map) should unfold across the screen, blank. After a short duration the map should fill in with the effect of the explore. It should say the effect, with a button at the bottom to move on. Items obtained should auto be added to the inventories or supplies, etc. For random occurences, try to use the same roulette animation and style as the other things
> Treasure: A large treasure chest should appear on the screen and after a short duration open, revealing a glow from inside that eventually fades into the item obtained. If the treasure is negative (like the poison), should then transition to the same roulette system to see what happens
>
> After the token is decided, it again should bring back the 3 tokens giant like before. any that have alrdy been selected should now say "Clear" and be gray. The roulette with the glow cycles between them and rinse/repeat. If the zone is cleared, the map zooms out again to reveal everything, and players are offered the choice to return home, to stay on same level, or to "explore deeper"
>
> As players accumulate loot, it should be displayed in the bottom left (tiny).Usable items and emblems for buffs/debuffs should be displayed tiny in the bottom left, above the image and sentence for the support
>
> When fights begin, they fade into the battle screen. The character is on the left, the creature on the right. the animation and size u had before is pretty good, but dont auto begin the fight. Have a button that says to begin. The passive of the creature should be displayed promimently in the middle, slightly before the fighters (like u had it). Do not have any swaying animations, nor move the creatures in odd ways when they attack or die. After you roll the power, simple have the one who took dmg flash red a bit and have their heart break. Then roll again. This process does not need to be fast. For tension, there should be a few seconds where the power rolls, and a few seconds between dmg and the next roll. Not too long, but not too short. This time, esp the roll, should be extended in "dramatic moments". when the player has 1 hp the combat rolls should "cycle" for awhile b4 settling, and if its 1 heart vs 1 heart really tease out the roll as long as possible. When i say roll i dont mean a literal dice. never animate an actual dice. Use the combat power display u were using before - it looked good. When the player dies, they should be moved to the middle of the screen as everything else around them fades away into a black background as it says "defeated". Then some ui about their loot lost.

## 3. Screen by screen, with what I make of it

What is marked **Mine** is my reading, not the friend's word.

**A. Support.** A roulette over the ten supports, without those who already supported somebody in this cycle. It lands on one. No choosing. This takes the place of choosing one of three.
**Mine:** "when cycle starts" is before every hero's climb, because "unpicked this cycle" only makes sense if there is more than one pick in a cycle. So the book has to remember who supported whom. Jinney's potion is a second, small roulette over the five.

**B. Bottom left**, from the bottom up, always in the same place: the support as a miniature with one sentence; above it the usable items (potion, milk, luck, and whatever else can be used now) and the signs for what is good or bad for you (Toxic, Vulnerable, Shell, "next Treasure doubled" and the like); and the loot, tiny. An item that can be used now is pressed there, and one that cannot is dim. Point at any of them to read what it does.
**Mine:** what a hero can do once (Gil's blade, Tornado Werewolf's whirlwind, Marinska's Heart for another roll) sits with the usable items.

**C. The map before you go.** All 15 zones and the temple in one view, no mist. In every zone its affix, if it has one, and three tiny enemies. One button: **Embark**. Press a zone to read its possible fights, rolls and rewards (part 4).

**D. Affixes.** One zone on each level has one, and all five are known from the start. Levels 1, 2 and 3 have one red, one blue and one green, in random order. Levels 4 and 5 have any.
**Mine:** "any time" means any type. Which zone of the level has it stays random. No "Previous Level" or "-1 Difficulty" on level 1, and no "+1 Difficulty" on level 5, because they do nothing there.

**E. Walking.** While zoomed out, the zones of the level light up one after the other, one stays lit, the hero walks there, and the camera goes in.
**Mine:** which zone it is stays random, as in the sheet. You choose the level, not the zone, except with what lets you choose.

**F. The banner.** "Level 2 - Poison Swamp", large, then it fades. Zones: Poison Swamp (left), Deep Woods (middle), Toxic Bog (right), and 3-2 is the **Fishing Hole**. These names take the place of "Swamp", "Woods" and "Poison" everywhere.

**G. The three tokens**, giant, in the middle. A light goes round, slows down, and stays on one. A little longer on level 4, and longest on level 5. This takes the place of the coin. One that was done is grey and says **Clear**, and the light can still land on it: then the zone is clear, as now.

**H. Fight.** The tokens fade. A giant bush, it shakes, and the enemy is behind it. Then the fight fades in.

**I. Explore.** Banner with the name of the danger: Poison Swamp, Toxic Bog, or Rest and Relaxation. Four round tokens, and the light goes round them.
Poison: two of four have a skull and crossbones. Toxic: one of four, in purple. Rest: one of four has a tent and a campfire. Those are the chances of the sheet. It comes twice from difficulty 2 on, on levels 4 and 5.
Then a blank treasure map unfolds over the screen, and fills in with what you found and what it does. One button at the bottom goes on. Questions (trader, forks, traps) are asked on that map. With a blue affix the map shows the affix instead of a find.

**J. Treasure.** A large chest, a short wait, it opens, light comes out and fades into what you got. If that is poison, the roulette follows, two of four.

**K. Again.** The three tokens come back, and so on.

**L. The zone is clear.** The camera goes out until everything is in view. Three choices: **Return home**, **Stay on this level**, **Explore deeper**. One that is not open says why.

**M. The fight.** Fades in. Hero left, enemy right, the size they have now. What the enemy can do stands in the middle, a little in front of them. A button starts it.
Then by itself: the two medallions roll for a few seconds and settle; whoever lost flashes red, and one of their Hearts breaks; a few seconds; the next roll. Nobody sways, nobody lunges, nobody is thrown back or falls over.
**Longer when it matters:** much longer if you have one Heart left, and as long as it can be borne if both have one.
Chances in a fight (poison of the Bog Bug, the Hydra's Toxic, and so on) are tokens as well, small and quick.
**Mine:** pause and faster stay, small, for who wants them. What can be used before a fight waits beside the button. White Lightning uses the medallions already.

**N. Defeated.** The hero goes to the middle, everything round them fades to black, and it says **Defeated**. Then what was lost.

**Never an actual die, anywhere.** An amount ("1d100 Motes") counts up to its number.

## 4. The owner's notes that go with it

- **Zoom out to choose**, and see the affixes there. "That's a key insight that the player needs to actually make their decisions."
- **Click a zone** to see its possible fights, its possible rolls and its possible rewards. **Only levels 1 to 5.** What is in the chest at the temple stays hidden.
- **Show each roll and what came of it**: whose it is, what was at stake, and whether you are affected.
- **Show the options** of a random pick, such as Jinney's five potions, and which one it was.
- **A hero's passive says clearly that it goes off, and what comes of it.** Gil in a new zone: 1 in 4 that a flower blooms. So: four tokens, one with a flower. The same for the others.
- **Supports do not go with you.** They support from the home base. Say "rolling for support", never "comes along".
- **What each support does is easy to look up**, whenever you like.
- "There's too much over-designed nonsense right now." Nothing moves that does not tell the player something.

## 5. Rules the owner has answered

Built, with tests:
- **An affix takes the place of the roll of its colour**: `PLAN.md`, "The special badges".
- **White Lightning is 1dX00, where X is the level** of the Swamp, against the roll of the enemy, before every fight. If it is higher, the enemy loses a Heart. That it is one Heart is from the sheet's line for the Plains.
- **Each level costs 5 EXP more than the one before**: 10, 15, 20 and so on. What is still open about it: `ROLL20-DIFFERENCES.md`, part 3.
- **A Catastrophe on level 5 costs you the haul.** You are not knocked out by it, so that hero climbs in the next cycle.
- **Shiva goes home with nothing** if she has won no fight on a level and there is no other zone left on it. She is told so when she enters the last one. If she goes home while a zone is still open, she keeps everything: that part is mine.
- **Shiva is red after her second life**, until that climb is over.
- Heroes go on from the levels they had on Roll20. Six Bramble Bushes with 1d80 each, one after another.

Not built, waiting for the friend: **where Roll20 and the sheet differ, Roll20 is right.** The owner goes through `ROLL20-DIFFERENCES.md` with them first.

## 6. Later: do not set any of this up yet

- **One shared save for the owner and the friend**, as in the Squad Battler. Now: one on each device.
- **The friend as GM**, who can ask Claude for changes and upload files. Four ways, from the least work to the most:
  1. **Their own Claude account**, connected to this repository. They type what they want, Claude makes a branch, the owner looks and says yes. Nothing to build.
  2. **A form on GitHub.** They fill in a request with pictures in a private repository, and that starts a Claude routine by itself, on their account or on one made for the game. A day's test shows whether it is enough.
  3. **A page in the game** with a box, an upload and a list of what was asked. It is stored in the database, and a small function starts the same routine. It says "waiting", "working" or "ready to look at".
  4. **A page for numbers only**: Power, Hearts and chances, changed without Claude. Useful beside any of the three, because balance is what the friend changes most.
  For all: a plan account, never the paid API. No key in the page, because the page is public. Whoever may use it is checked on the server. Claude works on a branch, and a person puts it live.

## 7. Questions

Nothing waited for these. The answer in brackets is what is built until there is another.
- Support: once for every climb, or once for a whole cycle? (every climb)
- Does the player choose the zone of a level, or only the level? (only the level)
- Can an affix lie on level 1 to 3 with "Full Zone ..."? (yes)
- Shiva: does she also lose everything if she goes home while another zone on that level is still open? (no)
- Does EXP stay when a hero is knocked out? With the new costs this matters a lot: see `BALANCE.md`, point 3. (it is lost with the haul)
- Should the light on the three tokens start by itself? (yes, unless there is something you could use first: then a button waits)
- After a find, a Treasure or a fight that was won: does a button go on, or should it go on by itself? (a button, so that nobody misses what it was, and because luck can be used there)

## 8. How it came out, and what I chose

Every point of parts 3 and 4 is built. What is **mine** and nobody has confirmed:

**The light**
- **One in two is two tokens of four, one in four is one of four**, as the friend has it for poison and toxic. The Swamp Seed has six tokens, with the seed on two. The Poacher and the Entropy Elemental have five, and one more is theirs each time you look again.
- Where the good and the bad ones lie changes every time.
- **A tap while the light goes round** puts it where it stays, for a moment. The next tap goes on.
- On levels 1 to 3 the three tokens take 3 seconds, on level 4 about 4, on level 5 between 5 and 6.
- The affix of a zone lies small on the token of its colour, so that you see what that token would bring.
- A find has no light of its own: the map simply fills in. The same for which enemy it is: the bush hides that.

**The map**
- It stands as on Roll20: the temple on top, level 1 at the bottom. All of it fits on a phone too. Lying down, a phone shows only the edge of the temple and of the clearing.
- The zones that chance can take you to have a thin golden edge.
- The three enemies are there until a zone is clear. After that lies there whoever you beat, with a red X.
- What a zone can have in store says what each find **does**, not only its name. The temple says nothing.
- "Look at the whole map" is still there while you are in a zone.
- On a phone held upright the map begins right below your name and Hearts, and the line with your level is not there while you see all of it: your hero stands on it.

**Finds**
- A Treasure from Gil's flower, a trader, a trove, a windfall or a Mimic comes out of the chest as well. Several Treasures at once lie in it together.
- An enemy that falls shows what it left, with a red X over it, and a button goes on.
- An affix that is red shows itself first, large, with what it does. Then comes the bush.
- For a Mimic the bush is a chest.
- The prize at the temple is a light over all six.

**The fight**
- A round takes about 6 seconds. With one Heart left the roll alone takes 6 to 7 seconds, and if both have one about 10, darker round the two medallions.
- The numbers that go by are any numbers: nothing can be read from them.
- What goes off without a roll (Last stand, Second life, Rage, Toxic and so on) shows its sign, its name and what comes of it, where the rolls are.
- Brambles, White Lightning and the Hearts of an Entropy Elemental are rolled on the same two medallions, quicker, with a line that says what it is.
- After another enemy comes, a button starts that fight as well. After a refresh in the middle of a fight a button goes on.
- Gone, because it moved without telling anything: the sway, the lunges, the blood and sludge effects, the names that crossed the screen, how each enemy arrived, the wind in the trees, the lights in the air, the slow camera. Water and smoke still move, slowly.

**The bottom left**
- One press shows what a thing does, and a second one uses it. With a mouse it is enough to point to read it.
- Under a support stands one short sentence. Press it for all of it, and for what is left of it.
- Toxic, Vulnerable and the shell are signs there, and no longer words beside the name.

**The rules**
- The book remembers who supported whom in this cycle, the moment it is decided. In the next cycle all ten can be picked again.
- Climbs that were stored before go on: whoever was being asked for an ally gets support by chance, and the levels that had no affix yet get one, by the same rule.

**Not built**
- Nothing of part 6.
- `ROLL20-DIFFERENCES.md` waits for the owner.

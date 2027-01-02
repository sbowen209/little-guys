# Notes from playing the beta

The owner's notes, word for word, the newest first. What came of each is under it.

## 2 January 2027, later: the Entropy Elemental and Garou

> we want to buff the entropy elemental. we want to make it a 2x1 unit passive the hydra has. also when it uses its beams attack special the first and last beans are guaranteed to target occupied squares.

> also drop both of garous defenses by 20.

**The Entropy Elemental**
- "The 2x1 passive the Hydra has" was read as what the guide calls its Core, "large 2x1": two squares, one above the other. An attack on an area hits it once, one on random squares can find it in either, and nobody can swap it or blow it about. It had the 6 Stun Counters already. It did not get the Hydra's bite, breath or thirst.
- Decay has the same kit, so it has both changes too.
- Mine: a Bramble stood where its other half is now, and stands in the middle of the bottom row instead. A fight that was saved before this moves only whoever is in the way.
- An occupied square is one with anybody in it, a Red Herring too.

**What the two squares and the beams did by themselves**, 2,000 fights each, a hero with two pets against it, before and after:

| | Won before | Won now | Pets lost | Rounds |
|---|---|---|---|---|
| With two small ones, level 3 | 60.0% | 62.5% | 1.84, now 1.93 | 9.4, now 8.7 |
| At the end of the path | 63.0% | 64.6% | 1.94, now 2.00 | 9.6, now 8.8 |
| Decay, at the end of the path | 58.3% | 52.7% | 2.16, now 2.30 | 10.6, now 9.7 |

Give or take 2%. So Decay is harder, and the Elemental itself is not: its beams do more, and being twice as easy to find costs it about as much.

**As one of five pets it is weaker now**, by the quick look of `tiers.mjs`: 7.3, where it was 10.0 (give or take 0.4). It wins 58% of those fights and not 69%, and falls after 6 rounds and not 7.7. That is an A and no longer an S. The tier list still shows the old mark of 9.6, as nothing was saved. So the owner was asked whether it should get more health.

> Yes, more Health

It has 730 as a pet and not 645, and 1.4 times that where you meet it and not 1.25. The numbers are mine. 2,000 of the same fights for each, with Garou as he is now:

| An army wins | As it was this morning | Now |
|---|---|---|
| With two small ones, level 3 | 58.8% | 49.1% |
| At the end of the path | 60.5% | 52.9% |
| Decay, at the end of the path | 56.5% | 35.3% |

- **Decay is far harder**, as the friend's 30% and 15% come on top of all of it, and the two sure beams curse as well.
- **As a pet it is still below what it was**: 8.2, where it was 9.8, in 2,500 of the same fights (give or take 0.3). It cannot be tamed, so that is only for a free battle on your own side, and for the tier list. To get there with health alone it would need more than 900, and the friend wants the Wurm to have the most (735, `balance.test.mjs`).

**Garou**: 112 / 98 defence is 92 / 78, 20 points off each. At level 5 with the two pets he was dealt, 1,200 of the very same fights for each number:

| | Hard, level 2 | Hard, level 3 | Medium, level 4 | Hard, level 4 |
|---|---|---|---|---|
| Before | 75% | 43% | 57% | 23% |
| **Now** | **67%** | **34%** | **49%** | **17%** |

## 2 January 2027: the friend's list of events, and the Emblem of the Void

The friend (`Events_updates.txt`):

> Events updates
>
> Poison Bog - Have a poison plant in a random square on the enemy side for each level of the zone. Once the player is in position, it does moderate dmg in the row it is in, and inflicts 1-4 poison stacks to each target hit. For the purposes of this effect, and effects like it via explore, "start of combat" effects from units never activate. The dmg from this plant should scale higher the higher the level it was encountered
>
> Next Treasure lost - Event - The player gets a curse (it will appear with the items in the bottom left). The next time they encounter a treasure chest, the zone instead contains x2 poison plants or x2 toxic plants that attack per their described logic
>
> Toxic Swamp - Have a toxic plant waiting in a random square on enemy side for each level of the zone. Once player in position, it selects 3 random squares on player side and shoots a purple toxic sludgeball. Everyone hit takes moderate dmg and gains 1-2 stacks of "toxic" (poison but more dmg). The dmg from this plant should scale higher the higher the level it was encountered
>
> ********
> R and R - replace this with pack supplied - have 2-4 recolroations of the med kit sitting randomly in the enemy zone. Each gives a usable item that be used tor estore 20% max hp during setup to a non-hero unit
>
> Brambles - The enemy team has a random amount of brambles (X-6), where X = the level this event was encountered on. Once the player is set up, the brambles all take a turn, attacking a random player unit. This is not considered a battle for start of battle effects, if any. After they all attack, the event is done. The dmg from this plant should scale higher the higher the level it was encountered
>
> Lost - Event - The player goes back a level instead of advancing. This cannot be rolled on zone 1. If they pass by the rest station again, it is no longer there, as rest stations are used up when they have been used once
>
> Pricklethorn - A prickletorn awaits. It shoots a thorn at a random allies unit. The thorn imposes a 25% all stat reduction debuff. This debuff cannot be clear in ANY WAY by ANY MEANS. That includes campfire, cleanse effects, or even things like Shiva's death resets
>
> Detour - Event - The player "advances" to a map that has either a poison shooting plant in a random row, a toxic spewing plant, or 1-6 random brambles. After that, they have a 20% chance to advance on per normal and a 80% to "advance" again to another zone of this type. The probability then goes to 40/60, then 20/80, the finally they escape
>
> Poison Berries - Have a bush waiting - The entire player team gets a debuff that lowers all stats by 10%. These debuffs cannot be clear in ANY WAY by ANY MEANS. That includes campfire, cleanse effects, or even things like Shiva's death resets
>
> Lost in the woods - Event - a random pet (not the hero) fades away, having got lost in the swamp. Don't have this event be available if the hero is the only unit that remains
>
> Poison Windfall - Have a poison plant in the middle of the enemy combat zone. It fires green poison at each ally, giving them 4-8 poison stacks each (roll diff for each unit)
>
> Merchant 2 - The merchant again is waiting. He randomly rolls to determine two stacks. He offers a trade - the entirety of the first random stack to double the second random stack. Determine 3 trades using this logic, and at once offer them to the player and they can choose up to 1 of the three offers
>
> *for the sphinx, the "body" event should be faster. The will update should count down from 10, not 30, and require being within 0.25 seconds. Make sure when the player clicks to show the timer. If the timer hits 0, have it start counting into the negatives. If they are within 0.25 seconds above or below they win
>
> Next Treasure doubled - Event - The player gets a emblem. The next time they encounter a treasure space the emblem is destroyed and they get a second chest, complete with more red and blue orbs
>
> Poachers - Have a fight of poachers waiting in the enemy grid. The player can decide to fight them, or keep moving on. If they fight them, their level is based on the level this is encountered. If defeated, have a cage appear and a random tamable animal comes out. The player then gets 1d10 points towards taming that animal, and it joins their part for the rest of the run (at the level of this encounter + 1). Display the tameable pet on the enemy zone when the player is deciding
>
> Goon Squad - The player encounters 3-5 Goose Goons of the level of this zone. They are all aligned in the middle row. They join the players squad in random unoccupied squares. They cannot be moved during the set up of a battle

The owner, while it was being built:

> Also, the increased stats for the void level enemies should be tied to an emblem. So there should be a void emblem for the swamp now that it's been cleared, and it should show that it's level 1. So we want that clearly prominent, or not prominent, but we want that in the emblem slot in the back for the enemies. On fights now.

> I think the void emblem needs a little bit of polish. It looks a little silly right now.

**What came of it.** All of it is built, with a test for every event in `events.test.mjs`.
- **Poison Bog and Toxic Swamp** have one plant for each level, each with a turn of its own. **Brambles** are from as many as the level up to six.
- **The curse** puts two poison plants or two toxic ones where the next treasure would be.
- **R and R is called Supply Packs now**: 2 to 4 of his medic bags lie about, in green, blue, violet and gold. Each is a Med Kit, which gives one pet 20% of its full health while you set up.
- **Pricklethorn and Poison Berries** stay for the rest of the run. No Rest, spring, Vex, potion, cleanse or Head Maid takes them off, and they are still there on Shiva after both comebacks, on Sprinkles out of her egg, and on whoever the banner picks up.
- **The Detour** is over after 20, 40 and 80% of the places.
- **Poison Windfall** is 4 to 8 Poison.
- **The gambling merchant** has three trades at once, and you take one or none.
- **The Sphinx**: the arrow of Body is one and a half times as fast. Will counts from 10, and has to be pressed within 0.25 seconds. When you press, it shows what it stood at, and below nothing when that was too late.
- **A good omen** is an emblem. It breaks at the next treasure, and there is one more chest, with its own orbs.
- **Poachers**: who is in their cage can be seen behind its bars while you decide, and that is who you get.
- **Goon Squad**: three to five.
- **Already so, and only tested once more**: Lost goes back one zone, never comes in zone 1, and a Rest that has been used is gone. Nobody gets lost in the woods when only the hero is left. Plants set off nothing that starts a fight.
- **The Emblem of the Void** stands behind the enemies in every fight: a glowing orb on dark violet cloth, like a hole in it, with the level in the dark of the orb. At first it was a flat ring with a number under it. It is what raises them: the fight takes the levels from the emblem (`voids`), and of 1,300 fights, two thirds of them with a Void Level, every one is the same as before.

**Read one way, and could be another. For the friend to say:**
- **The Detour**: he wrote "20% chance to advance", "then goes to 40/60, then 20/80". The last one was read as 80% to get out. The other way round it would get harder again the third time.
- **Poison Berries** do no damage any more. His guide had "a minor amount of dmg", and the new text has not.
- **Renekton** is immune to debuffs, so no thorn sticks to him. The berries do, because "the entire player team" gets those. Both were like that before.

**Mine, and not confirmed**
- **The names** Supply Packs, Med Kit, Emblem of Plenty and Emblem of the Void. "Pack supplied" was read as what the event is called now.
- **All stats** are Attack, both defences and special charge, as before. Health stays.
- **Getting the same one twice** does not make it worse: 25% and 10% at most.
- **One more chest** comes on top of what was rolled, so it can be three or more on higher levels. With two of these emblems one breaks at each treasure. A curse goes first, and the emblem waits for a real treasure.
- **The three trades** are never twice the same. With only two stacks there are two.
- **No more goons than there are free squares**, and no event with fewer than three.
- **The large ones who can be tamed** only give their points, because they have no place in an army yet.
- **How fast the arrow is**: 0.55 seconds from one end to the other.
- **The hourglass still ends by itself after a minute**, as the owner wanted it.

**Tried**: every new event on a wide screen, and those with a page of their own on a phone, upright and sideways. One run played by pressing what is on the page, from zone 1 to the Temple, with a hero far above any normal level. No errors. Not tried on a real phone.

**Repaired on the way**: `draws.mjs`, which draws every card and page before anything goes online, had stopped working when the tier list moved to `src/Units`. It draws the new tier list and unit guide now.

**How hard the plants are now** (1,500 tries each, four in an army). What everybody loses of their health on average, and how often anybody falls:

| Level | Poison Bog before | Poison Bog now | Toxic Swamp before | Toxic Swamp now | Brambles before | Brambles now |
|---|---|---|---|---|---|---|
| 1 | 3% | 3% | 3% | 3% | 4% | 4% |
| 2 | 4% | 7% | 4% | 7% | 5% | 6% |
| 3 | 4% | 13% | 4% | 13% | 6% | 8% |
| 4 | 5% | 21% | 5% | 21% | 7% | 10% |

Somebody falls in about 1 of 100 Toxic Swamps on level 4, and hardly ever otherwise. That is for an army at full health.

## 1 January 2027, later that evening: what Remielle washes off

> No, Remiel's passive should remove one stack of a debuff. So if she has like 4 toxic, it removes all the toxic on her, but it doesn't remove a different debuff as well. She can only remove one type of debuff at a time. Also, if she's next to a pet with a debuff, she prioritizes the pet over herself. Also, check what Syrup's core passive is. They're only immune to poison, not toxic as well. Make those changes. Put it to the live site.

**What came of it**
- **Head Maid** takes one debuff off with all its stacks, and leaves the others. A pet next to her goes first, even if she has more on her.
- **Syrup** was right already: Poison never sticks, and Toxic does, from everybody in the swamp who hands it out. Nothing was changed.

**Mine, and not confirmed**
- **Which debuff goes is drawn**, as everywhere else where one debuff is cleared.
- Of several pets next to her it is the one with the most debuffs, as before. Another hero next to her counts as a pet.
- **Cass and Nero are no pets**: they are cleaned only when neither she nor a pet next to her has anything.
- A stun she still cannot clear.

**What it does to her**: with Fuzzy or another farm pet and Syrup, against Shiva, a Swamp Dragon and a Bog Bug, her side won 38 of 100 fights, and 52 before. Against Garou in the place of Shiva 18, and 34 before. 200 fights for each number.

> increase her dmg slightly to make up for it

- **She has 160 Attack now**, and had 140. The number is mine. It makes up for about two thirds of what she lost, over 1,200 fights. For all of it she would need 175 to 180, which is more than slightly: `HEROES.md` has the table.

## 1 January 2027, in the evening: the Void Level

> some changes:
> Resting remove all honey stacks
> Sphynx still says 5% on the mind and we want it to say 10%
> Corpse flowers can only have max 5 ingrain stacks
> Scale the hieght of the entropy elemental heigher
> Cut the health of sorrow's children in half
> When the entropy elemental rolls to summon lesser elementals, he then makes a basic attack
>
> We want to increase the difficulty for the zone for each time it's clear. for each clear on the zone, we increase the Void Level by 1.
>
> For each void level on the zone cast a buff on a random enemy at the start of the fight, upping it's level by 1. give this a cool glowing effect at the start so we know who is buffed. for X>1 a unit can be selected more than once if that's the way the random chance goes
>
> For each Void Level lower the percentage of easy fights very slightly
>
> There should also be bench marks like on Void Level 1 = If there was no fights on zones 1-5 zone 6 is guaranteed to roll fight (unless over events superseed)
> void level 2 = give a +5% buff to all stats of the boss enemy
> Void Level 3 = increase the number of enemies for each difficulty level of a fight by 1
> void level 4 = increase buff to boss by another 5%
> void level 5 = after every fight your buffs do not carry over

**Asked before it was built, and answered by the owner**
- "The zone" is the whole Swamp, and a clear is a run that reaches the Temple. **Clears from before count.**
- **The boss fight does not get one more enemy** at Void Level 3.
- At Void Level 5 buffs, honey and shields are gone after every fight, "but also at all campfires, honey resets as well".

**What came of it**
- **The Void Level** stands where you choose who sets out, on the picture of the Swamp, and in the corner of a run. Press it to read what it does.
- **Honey** is gone at every Rest and at the campfire of "R and R", and every text that said "for the rest of this run" says "until the next campfire".
- **The Sphinx** offers 10% for her Mind. She gave 10% already, only her own page still said 5%.
- **A Corpse Flower** has 5 Ingrain after every move, where they used to add up.
- **The Entropy Elemental** is 1.3 times as tall (the number is ours), and attacks in the same turn in which it calls up two.
- **Cass and Nero** have 90 Health.

**Mine, and not confirmed**
- **A run keeps the Void Level it set out at.** A clear counts from the next hero on, in the same cycle too.
- **The level can be changed by hand** where you choose who sets out, like what is at home and EXP.
- **Who can be picked**: everybody but Brambles, a cage, and a Viralphage that lives in somebody. In every fight of a run, also against poachers, somebody wild, the Mimic and the boss.
- **Very slightly** is 2 fights in 100 for each level: 50 in 100 are easy at first, 48 at Void Level 1, 40 at 5.
- **The fight in zone 6** can be easy, medium or hard like any other.
- **The fifth enemy** is as strong as the weakest place of that fight.
- **At Void Level 5** debuffs, emblems, special charge and Heal Charges stay, and so does Shiva once she is transformed. Squash is no Super Simian any more after the fight, and can become one again in the next.
- **Free battles** have no Void Level.

**How hard it is** (250 runs for each, played by the helper of the tests, heroes and pets two levels up). It plays worse than a person, so only the differences say something:

| Void Level | Past zone 9 | At the boss | Zone it ends in, on average |
|---|---|---|---|
| 0 | 42% | 28% | 8.5 |
| 1 | 34% | 24% | 8.0 |
| 2 | 35% | 22% | 8.2 |
| 3 | 17% | 6% | 6.2 |
| 4 | 14% | 5% | 6.0 |
| 5 | 15% | 8% | 6.1 |

So levels 1 and 2 are a small step, and **the one more enemy of level 3 is a large one**.

## 1 January 2027, later: Remielle, champions and Fish Sticks

> lets change remielle
> -her shield from sorrow caps at 100. it also disappears at the end of the fight. sorrow's children only life steal for half, not full dmg
> -increase her dmg slightly
>
> Also we want to make sure the logic on elemental champions for enemy teams can handle multiple elements if multiple events were rolled.
>
> Also give fishsticks a core passive that he cannot be randomly assigned to a team with shiva and the player cannot assign him to a team with shiva

**Asked before it was built, and answered by the owner:** "in the next fight with multiple orbs, there should be multiple aces and an orb for each champion even rolled" (read as "event").

**What came of it**
- **Remielle**: the ghosts' shield is half of what they do, 100 at most, and it ends with the fight. 140 Attack instead of 130. She wins about as often as before (`HEROES.md`).
- **Two champion events before a fight** are two Aces in it, a champion of Fire and one of Ice, each with its own orb, level, health and effect. Beating them brings the orb and the emblem of each. Before, they waited in line for one fight each.
- **Fish Sticks** was kept away from Shiva in runs since 31 December. In a free battle you could still put them together, here and in Pet Battling. Now that is refused on either side, and the page says why.

**Mine, and not confirmed**
- **Who the other Aces are**: the next ones in the team, in the order it was drawn. Never a cage, and never a Contagion Strain.
- **The same event twice** is two Aces of that element, with two orbs and two emblems.
- **With more champions than enemies** the rest wait for the fight after. A medium team has three.
- **All of them are two levels above the zone**, also when somebody was already a level higher for being weak.
- **Ours in Remielle**: 140, and that 100 is the same on every level. Her other shields stay as they were.
- **A team you saved before with both** loses Fish Sticks when it is opened. A lord you changed keeps both until you change that team.

## 1 January 2027: a title screen

> please clean up and improve the title screen of the darkstalkers game. It's too busy and not well thought out. make a title screen that looks like a something that would be made by professional game designers with a completeness of vision. show me a mock up before we make anything live

Shown as a mockup first, and after "Build it", while it was being built:

> instead of the camp, call it The Farm. use belle as the image

> put it live when u done

> imlooking at the line up when they are bunched together, and I think the layering should be focused on marinksa in the back and higher than others cause of her wings

> fix the line up of the darkstalkers. the iamges I see in ur thinking don't look good

> either b or maybe bring the ram and shiva in more for something like c

> I like it a lot. I think the mist on the background is a bit too much. I like what you're going for, but I think it blurs the details a bit too much

**What came of it**
- **The title**: the five under their white and gold tree in the swamp at night, the name, and one large button, "Begin cycle 2". Under it only Free battle, Go fishing and The Farm. The eleven tabs, the arrows under every hero, the two banners and the word "Beta" are gone from it.
- **The five are one group on the title** and no longer a row: Marinska behind all others and above them, so that her wings have room, Renekton and Garou at the sides, and Remielle and Shiva in front, close to the middle. So from left to right it is Renekton, Remielle, Marinska, Shiva, Garou there. Where you choose who sets out they stand as before.
- **"Who sets out?"** comes after the large button. Press a hero to leave them at home, and once more to take them along: they set out last then. So pressing one after the other makes the order, in place of the arrows and of dragging.
- **The Farm**, with Belle, has the other nine pages in three rows: what we have, heroes and pets, what we did.
- **Which save is open** stands in the corner of the title. It leads to a page about it.
- **"Start over"** is on the page about the game of this device, and asks once more. The canon save still has none.
- **The swamp behind them is sharp**, with only a little mist over the water.

**Mine, and not confirmed**
- **How far in Remielle and Shiva stand**: between Marinska and the large two, so that nobody hides a face or a weapon.
- **Of the tree only the crown and the ring show.** Its white roots looked like a skirt behind Marinska.
- **Whoever sits the cycle out** is grey, with the pet who sits out too under the name. Press them to let them go after all.
- **Belle looks the other way** than in her picture, towards the list, and the small holes in her bell are filled.
- **The lettering** (Almendra SC) comes from Google Fonts. Without a connection it is that of the rest of the game.

## 31 December 2026, around midnight: a crash in the middle of a fight

> Fix the crash

**What it was**
- **Celery's X-Saber** always hits the same five squares, and with nobody in them the special goes wrong and Celery throws a fit. Wrapped up by a Blightmaw, knocked out over there and on the last turn that Squash gives everybody, Celery hung in one of those squares, was counted as somebody to hit, and the game stopped with an error.
- **Whoever hangs there does not count themselves any more**, so it is a fit, as always when the X is empty. One line in `cast` in `src/SquadBattler/rules/simulate.js`, and a test in `stalkers.test.mjs`.
- **Nothing else fights differently**: of 16,000 fights, half of them by the rules of the Squad Battler, 15,968 were the same as before beat by beat, and the other 32 are those that used to stop.
- **Online since 1 January 2027**, with the title screen.

## 31 December 2026, after the canon save: two changes to the Sphinx

> two edits to the game:
> the mind emblem for sphinx should be buffed to add 10% more spc gen, not 5%
>
> Also the sphinx timer challenge should force end at a minute to allow for negative guesses

**What came of it**
- **The Sphinx's Mind** is worth 10% more special charge, for the hero and the pets. A run that has the emblem already gets it too. The Bat Bard's emblem is still 5%.
- **The hourglass of Will** goes on after the 30 seconds and is over by itself after 60. Before, it closed at 31, so nobody could press too late. It is still right within a second of the 30, before or after.

## 31 December 2026, after that: the canon save

> We want to update our dark stalkers app. i have the first cycle in the books on my computer, but I want to save this to our supabase and this will be linked so its the canon cycles and my friend can access them with a warning (on a different advice that its canon) basically I awnt a shared save file we can use. be careful not to look the cycle currently on my device

Read as "a different device" and "not to lose the cycle".

**What came of it**
- **There are two games on every device**: its own, as always, and the canon save, which everybody shares and which is kept in Supabase. The sign on the home screen says which one is open, and leads to the other. In the canon game "Canon" stands at the bottom of every page.
- **"Make this game the canon save"** is on the home screen of a device that has runs in its book, as long as there is no canon save. It works once. The game is copied, and the one on the device stays as it is.
- **Any other device gets a warning first**: that everything in it is real, where it is, and when it was last played.
- **A run in the middle is in it too**, so a run can begin on one device and go on on another.

**Mine, and not confirmed**
- **The device that made it gets no warning.** Every other one gets it each time the page is opened anew, and not after a refresh.
- **Take turns.** When another device has played, a page that has the canon game open stops, says so, and only goes on when somebody presses "Go on here". Without that a run would play itself on two devices, because some things in it begin by themselves.
- **When two devices played at the same time** nothing is made into one, because a cycle cannot be played twice. Whoever comes second is asked which game stays. The other one is kept.
- **Without a connection** the canon game goes on, and is sent later.
- **"Start over" is not there in the canon game.** Changing things at home and EXP by hand is, and it counts for everybody.
- **The teams of a free battle and practice fishing stay on each device**, as nothing there counts.

## 31 December 2026, the last of the night: levels, and Marinska

> so we want to reset the heros levels. every hero starts at level 5 with the first cycle giving them their first xp. increase marinskas atk but don't do a big balance pass then put it live
>
> lets also change the way knocked out pets work. for each hero sitting out one random pet from their previous squad is also sitting out (not the whole team)

**What came of it**
- **Every hero begins at level 5 without any EXP**, Marinska too, who was 4. Whoever has played before has their heroes set back to that once, the first time they open the page. **Mine:** only the heroes. Pets keep their EXP, and what is at home, the cycles, the records and the fishing log stay. A run that is going on ends as it began.
- **Marinska has 140 Attack** instead of 100 (the number is mine). One quick look: she wins 74% of the hard fights on level 2, next to Garou (73%). Nothing else was measured or changed.
- **With every hero who sits out one pet of their squad does too**, at random, and the others can go with anybody. **Mine:** any pet they set out with, also one you put there by hand, but nobody who joined on the way. If it is Lovey or Dovey both sit out. The page at the end of the run says who it is. Of two who were sitting out when this version came, the first still does.

## 31 December 2026, at night: Dark Stalkers, Remielle's ghosts, and changing things by hand

> we want to change the mire man. instead of ohkoing units when the battle ends while his special is triggered. it will do 25% floor 1 hp to the hero unit or bring the pet until down to 1 hp, but have the run continue to the next zone.
>
> on fishing when you fish up an item, that should count for that fish roll and means no fish comes up on that roll. then move on to the next fish roll if there is one left
>
> I also changed the emblem for the darkstalkers. its the golden tree. instead of little guys call it dark stalkers
>
> The home base resource list should have +- for each possible resource so we can manually change them.
>
> We also want to force pets to go home and not go on the cycle at the start
>
> We also want the turn order to always be randomized (though there are obv passives that effect thsi)
>
> we want to change ramielles passive and remove sorrow. we want her to have health like a normal unit with low health but very high def and aff def. Im thinking like 600 hp but ridic high defenses. ram force is her normal passive. her legendary passive is sorrow which at the start of combatsummons two ghosts in adjacent spaces to her (if she has 2 adjacent spaces) they die at the end of combat. these ghosts have a 50% chance to take no dmg or no effects from basic attacks. the dmg they do gives remielle a shield for the full amount.
>
> also have a tab showing all the units xp (hero and pets) we should be able to manually add or subtract.
>
> make the ghosts health 60% what it is now
>
> call them Cass (Girl) and Nero (boy)

And the card of the ghosts, from the friend:

> Pet: Sorrow's Children. Type: Aff Attacker. Faction: Undead. Attack type: Shadow. Defense type: Shadow. Ghostly minions of Sorrow summoned to defend Remielle
> Attack: Melee + affinity, Dash forward and headbutt. HP: low. Atk: Very low. Def: Very low. Aff Def: Medium. SPC: low. Tier: D- (they are summons)
> Passive 1: (Spectral Barrier) When attacked by a Basic Attack, there is a 50% chance to be immune to the dmg and all effects of that attack
> Passive 2: (Spectral Link) Damage done by this units basic attack gives Remielle a shield for 100% of the dmg done
> Special: (Wrap) Single target melee attack with low dmg. The unit is then pulled to an adjacent square next to Remielle (thus is swapped sides - in the same column as her, if possible, or in front of her if possible). The unit does get any turns until the end of the next round, at which time the unit returns to the square it was abducted from (or as close to it as possible) as is allowed to take its turn. During the time they are on the other team, they can be targeted for attacks per attack logic, and they absorb 100% of the aggro priority remielle. Using this special drains the special guage of the other sorrow's child to 0 as well

**Asked before it was built, and answered by the owner:**
- **Remielle still comes down below 100 health**, and has no Ram Force and no Rampage until the next fight.
- **A pet that was drawn for a hero and is sent home is replaced** by another random one, who stays with that hero.

**What came of it**
- **The Mire Man**: with nobody else of his side left the fight is won, he is gone, and whoever he had under gets out. A hero loses 25% of their full health and never the last point, a pet has 1 left.
- **Fishing**: a treasure or the emblem comes up instead of a fish and counts as one of the three. No duel, and on to the next. It is still 6 and 2 in 100, but of all that bites now, and not only of what you catch. What the Koi calls is always a fish.
- **The white and gold tree** is the emblem, on the banners and next to the name. **"Dark Stalkers"** is the name on the home screen and of the page, and everywhere it said "Little Guys", in the Squad Battler too. The biome is still The Swamp.
- **"Everything home"** lists all there is to find, with − and +, and a number you can type.
- **"EXP and levels"** is a new tab, the same for all heroes and pets. The level goes along, up and down, and nobody goes below the level they began at.
- **"Keep at home"** on the page of the armies is for every pet now. Nobody draws it again in that cycle, also with "Deal again". Press it once more, or put it in an army, and it can go.
- **Any unit can be next**, whichever side it is on, in the swamp only. In the Squad Battler the sides still take turns. Always first, First Frost, Chaos and Slow do what they did.
- **Remielle**: `HEROES.md`.

**Mine, and not confirmed**
- **The numbers of Remielle and her ghosts**: `HEROES.md`.
- **"The unit does get any turns"** was read as "does not get any". It is back as the next round ends, and has its turn in the round after.
- **Only what their basic attacks do shields her**, as on the card, and not Wrap.
- **One enemy at a time** can be wrapped up. **The last one of a team is only hit**, because with that one over here there would be nobody left to fight, and whoever is the last one left is let go at once. The bosses are too large.
- **With one free square next to her only one ghost comes**, either of them, and with none nobody.
- **With so many pets at home that there are not two for everybody**, everybody gets one before anybody gets a second one.
- **Lovey and Dovey** stay at home together. When only those two are left, they do not take the place of a single one.

**Found on the way, and fixed.** All of them are in the version that was online:
- The game stopped when a Contagion Strain floated onto one of Renekton's mines and that was the end of whoever it was going to.
- A pet out of the poachers' cage could end up in the same square as somebody who had been knocked away in that fight.
- Whoever was wrapped up and had a last turn could hit themselves with it, and could be moved or fly off to a square somebody else stood in.

## 31 December 2026, in the evening: what everybody did

> add one quick feature to our little guys adventure game. we want to keep track of the KO, dmg given taken, healing and all of that done by the units each run and save them. also save boss kills and things like that. try to do this and push it live before we run out of usage

**What came of it**
- **Every run keeps what each unit did**: damage, healing, what its shields kept away, damage taken, KOs, the fights it went into and how often it was knocked out. A lost run keeps it too. It shows at the end of a run, and with every run in "Past cycles".
- **A new page on the home screen, "Records"**: all runs together, with the seven bosses, the champions and everybody you knocked out.
- **Mine**: a boss or a champion only counts when the fight was won. What plants do to you counts as damage taken, but is no fight. Health from a Rest, an orb or a thing is nobody's healing. Whatever a Grub or a Decoy does counts for whoever called it up. Free battles do not count, and "Start over" erases the records with the rest.
- **Runs from before** cannot be counted any more: only their wins and whether they went all the way are known, and the page says so.
- **Fixed on the way**: since the version of the same day, the home screen broke ("Lost in the mist") in every cycle after one in which a hero fell. It could not name the two pets who sit out with them. `draws.mjs` draws that page now, too.

## 31 December 2026, later: the friend's notes after playing, and the owner's own

The friend (`Update_Notes_1231.txt`):

> Notes:
>
> There is a victory question mark after spirit orb fight that looks odd
> Marinska heals allies when she overheals - the amount of healing to allies should be 50% of this overheal, not 100%
> Exp should be rganted to all unit that began the fight alive, not ended alive
> Kancerous koi does not allow you to pick the final fish
> The final fish should have only a 1% chance of being encountered. This will be true of all zones fishing rolls.
> When pulling up a fish, there should be a rare chance of pulling up a treasure, and an even rarer chance of pulling up a fish emblem that, at the start of each round, has a fish leap from the emblem to a random enemy space and deal a tiny bit of damage if it strikes an enemy. Use a random fish sprite from the zone each time when flinging the fish. Have it do flips thru the air too on way to target
> The healer Viralphage, when using his special, should wait the probabilities of the viralphage according to their strengths. So germ most common, apoch least common
> Decrease fishing attempts from 4 to 3. Cheery stays at 6 though
> For merchant, stick to loot obtained in treasure chests - green flowers don't exist anymore
> Whole sigils in treasure chests should be more rare than other treasures, and high sigils should be remarkably rare to be in a chest
> For the poacher event, they should select 2 random treasure stacks to demand or else a fight occurs. I think rn its only 1 stack. For 3 stacks tho, theyll offer to give you a random kongan animal companion, other than cock/cerb/grouse from the cage as your companion. as always level = level of encounter
> Lower the HP of the axe wielding poacher a bit, maybe 5%
> Beast tamers in lvl 4 can have grouses, cockatrices, and Cerberuses. In which case, call them beast masters, use the older man version, and give them a stat boost across the board from the beast tamer counterpart. Their special should also do the same thing, but grant 2 strength stacks to the pet prior to their two attacks
> When infestation expires add 1-3 wasplings, randomly (pure random, not weighted). Also, for adventure mode, have a bonus effect. If the fight ends, and the unit doesn't have the infestion cleared by the next battle, the next battle at the start of the first round summons 3 wasplings for the enemy in random spaces.
> For infestation, when cleansed, summon 1 waspling for each stack it still had left. I know this contradicts what i said in the document
> You used the wrong image for the vile wurm. You made his larvae him. Use the correct image
> We watched the vile wurm kill marinsha, then die to dots. He had a grub alive, but it gave marinska the victory. In theory, she dies, uses squashs attack to kill the grub, then dies b4 its attack, thus she should lose
> Randomzie start of round effects to be in random ortder - against vile wurm, he always summoned adds, then marinksas ult always immediately killed them. The game should always randomize things that proc at the start of a round, unless one of those effects must be either first or last be design
> Im not sure the wurm ever summoned 3 grubs - just check he summons 1-3 grubs. It's ok if you weighted them for balance
> For the merchant trade, add a super low chance of offering a great +5.0 value deal
> Hydras basic attack should hit entire column, not row. Document had typo originally
> The boss monsters; the hydra, the corpse garden, the vile wurm, are not meant to fight other kongan pets. They should have ridiculous dmg and are in no way balanced. They all need way more dmg added to their basic attacks and abilities. The hydra, for example, should have his auto attack dmg doubled. the vile wurm could also use a dmg buff (maybe not double, but substantial). We haven't fought corpse garden, but its single target attack should hit luck an absolute truck. Prob a 50% buff. Increase their special stats from low to medium- (medioum minus). Buff vile wurms grub rain ability too.
> The hydra should only ever get 1 stun counter from being hit by Garou's tornados. Even if they both hit him, just have him capped to 1 stun counter per round from that particular ability. Garou's tornado passive actually should only ever give units up to 1 stun counter at the start of the round, even if they are hit by two tornados
> Renektons mines and wave should move in conjunction when hit so it visually appears as if the mines are hit by then ride the wave
> Rather than add 1d10 lure points after fishing, add 1 point for each fish caught, with perfected fish adding two. Decrease requirement down to 50
> Core passive for fish sticks - it is never randomly selected to be on shiva's team, and any attempt to place it on the team is negated during setup
> The blightmaw needs to face the other way - hes looking backwards
> Move sphinx event to high prio with fishing
> Move champion event to high prio. Also, have the orb of whatever waiting in the opposite zone instead of the event "?" sprite
> When you mouse over the top map on the zones, and a zone is/was a fight, it should tell you if the fight was "easy/medium/hard" as well as some other key information
> The buffs to final bosses should also apply to the Vex bosses
> When a treasure rolls multiple chests, just put additional full size chests but in different spaces of the enemy grid, as opposed to a small chest awkwardly next to first one
> The boss units (hydra/vikle wurm/entropy ele/corpsegarden) should never be used during encounters randomly in the zones, and only ever fought thru special events or on zone 12
> Flip the hydra around hes facing the wrong way
> Add a legendary passive to hydra. When his aoe basic attack targets squares with toxic puddles, he consumes them and heals a little bit of hp
> We have a new model for the fallen hero emblem event. Please use that when the event is encountered
>
> (Deadly Last Whisper) When defeated, shoots toxic spray into a random zone on the other team. If that zone contains a unit, that unit gains 8 stacks of toxic and immediately takes a dot tick from them as if it were the end of the round. Roll this zone twice, and, iof possible, select an occupied zone. If both or neither, choose randomly

The owner, with it and while it was built:

> also make jinny fae wider but at her current height. do not run a big balance script but add the new pets to the tier list pace if you have that handy

> force two pets onto each team at the start. remove aces from the good guy teams for little guys runs

> For champions, rather than auras, have the orb circling around them similar to the viralphage units

> vile wurm (with his picture)

> push all this live when you're done

**What came of it.** All of it is built, and `notes31.test.mjs` has a test for everything that can be tried without a screen. What was read one way and could be another:
- **"Kancerous koi does not allow you to pick the final fish"** was read as a rule, because until then it did: the Bramble Terror is not among those the Koi offers.
- **The last fish** had its 1 in 100 already, but with the Seres Sapphire it came up to 1.4 times in 100. It is 1 in 100 with any lure now.
- **The victory question mark** was the sign of the Emblem of Spirit, the "?" of Distracted, and it hung out of its tile. It is a halo over two wings now, and all signs there keep to their tile.
- **"For the poacher event"**: their camp. The event only comes with two stacks or more. The third stack buys whoever is in the cage that stands there.
- **The Wurm and Marinska**: with Squash in the fight both were down and waiting for a last turn, and the one who went down first had won. Whoever has a hero down has lost now if a Grub, or anything else that was called up, is still standing on the other side. Without one it is as before.
- **The Wurm did bring three Grubs**: about one round in seven. That is as it was.
- **Rounds start in a random order** in the swamp only. In the Squad Battler it is as it always was. Eggs still hatch before everything else, by design.
- **"The Vex bosses"**: Red Death and End Times are the Hydra and the Wurm, so they have all of it. Decay is the Entropy Elemental, and that one was not on his list.
- **Two fixed pets**: Lovey and Dovey are two already, so whoever draws one of them has just the two of them. With four heroes it can be that no army has room for both, and then they stay at home.

**Mine, and not confirmed:** all numbers he left open. A treasure is on the hook of 6 fish in 100, and the emblem on that of 2, only at a fishing hole of a run. The fish out of the emblem has 9 power. A Sigil comes a quarter as often as other finds in a chest, and a high one a twentieth as often. The merchant with +5.0 is 1 in 100. The Hydra heals 3% of its full health for each puddle. The Wurm hits 1.6 times as hard as before, his rain of Grubs 2.4 times, and Grubs and Sprouts of a boss 1.5 times. A Beast Master has 15% more of every stat than a tamer, and 40 of 100 tamers on level 4 are one. Of the strains a Contagion Strain adds, Germ, Scourge, Pandemic and Apocalypse come 4 to 3 to 2 to 1. Jinny Fey is 1.22 times as wide.

**How often some events come now** (990 runs before and after): champions every 8th Explore (it was every 9th), the Sphinx every 16th (62nd), and fishing every 10th (11th).

**The tier list** has the nine creatures of the third guide now. They were measured in the balance pass and only had no words yet. The Beast Master has no mark. Hydra, Wurm, Garden, Poacher and Garou are a little different since they were measured.

## 31 December 2026: the third guide

The friend's third version of his guide (`GUIDE.md`), and what the owner said while it was built:

> what are you doing... are you trying to put that screenshot into the app??? I just wanted the lineup poses to mirror it

(The home screen. For a moment it had the whole field, lake and yellow tree of the friend's picture.)

**What came of it**
- **The home screen**: the swamp again, and in front of it the five as they stand in that picture, with Remielle in the place of the rabbit. The pictures of the field, the lake and the tree are gone.
- **Everything else of the third guide is built** and waits for the owner to look at it. What he answered before that is in `DECISIONS.md`, and what is missing or made up in `GAPS.md`.
- **The four bosses once more.** Fresh armies as they are after ten zones, 390 fights each, first with five heroes sent (three in an army) and then with three (four or five in it): Hydra 27 and 70%, Entropy Elemental 34 and 60, Corpse Garden 14 and 71, Wurm 10 and 55. Those Vex hunts: Red Death 5 and 25, End Times 5 and 40, Decay 23 and 48. "In general we want this to be hard" (the friend).
- **Turned to stone** is a clear, darker grey now. It did not show at all here before: the style of the swamp lay over it.

## 30 December 2026, in the evening: a tier list and a unit guide

> look at our enemies/pets for the swamp in the little guys adventure as well as the 5 heros. than use whatever protocol we have to rate them as if they were battle pets in the squad battler tier list. push these results to the live site of the little guys redux page as a tab on the home screen along with a unit guide. DO NOT EDIT THE PETS FROM THE SQUAD BATTLER OR CHANGE THEIR STATS

**What came of it**
- **"Tiers and units"** is a tab of the home screen, with the tier list and a guide to everybody on it: the five heroes, the 19 who wait in the swamp and the five that can be tamed.
- **Rated as the Squad Battler rates its own guests**, the variants and Sprinkles: `src/Redux/tools/tiers.mjs`, on the same scale and with the same tiers. Nobody of theirs was touched, and their tier list is as it was.
- **Results**, 196,910 fights, each mark good to about 0.15. An average pet is at 5.2, and Squash, the best, at 9.2:
  - **S**: Garou 17.6, Entropy Elemental 16.9, Mimic 16.9, Shiva 16.7, Renekton 15.4, Remielle 13.7, Marinska 12.8. **A**: nobody.
  - **B**: tame Swamp Dragon 6.2, Bog Bat 6.1, tame Viralmander 6.1, Bog Bully 5.9, Swamp Dragon 5.6, tame Corpse Flower 5.6, Viralmander 5.4, Poacher 5.1.
  - **C**: Beast Tamer 4.6, Corpse Flower 4.4, Sap Sipper 4.3, Bramble Elemental 4.1, Bog Bug 4.0.
  - **D**: Rogue Sharpshooter 3.9, tame Mire Man 3.2, Mire Man 2.8, the Viralphages about 0, Lesser Entropy Elemental -3.6, Bramble -5.9.
- **The heroes in another order than in a run** (`HEROES.md`): here Garou is first, because his tornadoes sweep five enemies and not two to four.
- **By the rules of the swamp** the Mire Man would be at about 4.0 and the Bog Bug at 5.2, because Poison does more there (a quick look, give or take 0.4: `tiers.mjs --swamp`). So nothing says that the Mire Man is too weak where he lives.
- **Measured on the version that was online then**: without the stun nerf, and with an Entropy Elemental of 180 Attack. **Measured again on 31 December**, when those two went online: the Entropy Elemental 17.3 instead of 16.9, Mire Man 2.5, and nobody else moved by more than 0.3.
- **Mine:** by the rules of the Squad Battler, so Poison and the like do what they do there, and not a share of full health. Level 1 for everyone, heroes too. A hero is one of five there, and the fight goes on when they fall.
- **Mine:** all the words on the pages (`src/Redux/data/placements.js`), and "planned", which is the tier in the friend's guide, next to the one that was measured.
- **Mine:** on a phone the title and the large buttons are gone while this tab is open, or there would be no room to read. Any other tab brings them back.
- **Not in it:** what is only called up or stands around, such as Toxic Clusters, plants and Goose Goons.

## 30 December 2026, after the free battles: the Entropy Elemental and stuns

> double the basic attack dmg of the entropy elemental.
> also nerf to stun in both little guys and pet battler. units canot gain stun counters until end of turn AFTER they missed due to stun

**What came of it**
- **The Entropy Elemental** has 360 Attack instead of 180. His beams have half the power for it, so they do as much as before. A fresh army beats him 46% of the time in a medium fight (59% before) and 36% in a hard one (49%).
- **Stun Counters** do not stick to anyone from a stun until the turn after the lost one is over, heroes and creatures too. What of that is not confirmed: "The stun nerf" in `docs/squad-battler-prototype/DECISIONS.md`.

## 30 December 2026, after that: free battles

> make a free battle set up on the homescreen so we can make our team and chose enemies. build it and make it live

**What came of it**
- **Free battle** is a red button on the home screen. You put together your team and the enemies, and they fight by the rules of the swamp. Nothing of it counts.
- **From the Squad Battler's Free build**, that has these rules already: anybody on either side, five at most, one Little Guy to a team, levels 1 to 10, an Ace, and the same pet more than once. It is the same builder on screen too (`TeamBuilder.jsx`).
- **Mine:** a small round button with two swords opens it in the middle of a run too, which waits. The home screen cannot be reached before a cycle is over, so there would be no way to it otherwise.
- **Mine:** your side has lost when your hero falls, as in a run. A hero among the enemies is only one of them. A hero is never the Ace.
- **Mine:** heroes come at the level they have by now, farm pets of yours at theirs, everybody else at the level of the team. Every level can be changed.
- **Mine:** "Random team" is a hero with three farm pets. "Random enemies" are teams as you meet them, by level and by how hard they are, or the poachers, the Mimic or the Entropy Elemental.
- **Not there:** puddles, Brambles that come with a place, champions, and Viralphages that live in somebody from the start. A Viralphage can be chosen, and looks for somebody by itself.

## 30 December 2026, last thing: the start of a run, and the Mimic

> -only have the support and items in the bottom left corner after they have been revealed at the start intro
> -the animation for the mimic speial reveals which is the real one, and we don't want that

**What came of it**
- **The corner at the bottom left** is empty at the start of a run. It comes once whoever supports you has walked in and the card has said what they give you. **Mine:** that is before you press Embark, so you can read what you have got, and see which potion Jinny gave you.
- **The Mimic** slid from its old square to its new one, while the other chests were just there. It also moved differently, its square lit up as the target, its health bar had other notches, and its card said Mimic. Now the field shows it as a chest like the others in everything, until it is hit or springs out (`seenIn` in `src/SquadBattler/ui/poses.js`). The bars above and below still say that it was the Mimic who did it.
- **Not changed, it is a rule:** when it hides on a square with one of Renekton's mines, that mine does not go off, and under any other chest it does after the next attack. Whoever knows that can tell.

## 30 December 2026, late at night: after playing the second guide

> Fix
> The ingrain animation and art looks weird and off position. fix and improve
> improve the floating rocks of fthe champions substatinals. right now they too big and crude looking
> bog bully should throw his toxic cluster bombs at the targets like projectiles
> when u have multiple stacks of an item in the chest rewards combine those stacks into one
> when shiva revives, she should clear her buffs too
> keep the axe poacher height the same but up the width
> renek can have at most up to 2 mines on the field (so nerf the special to be up to 2 gened)
> improve the logic on the chest health orb. so the increased health and charge after they orbs hit the units. u also need to click the chest to open it
> also fix the cards so 3 stacks don't spill over
> in the beast tamer/poacher fight there needs to be an ace. strong pref to the tamer pet to be the ace

**What came of it**
- **Ingrain**: thorny roots that come out of the ground round the feet, behind and before whoever stands there. They were drawn beside it by mistake.
- **An earth champion** has small broken stones that go round it, before and behind.
- **Bog Bully** takes one cluster after the other into its hand and hurls it. **Mine:** when the target falls, those that are left are thrown after it and do nothing.
- **One stack** of everything, on a card, over several cards and in what you are told, also when a support has it rolled twice. Up to four stacks fit on a card.
- **Shiva** loses the buffs that can be taken off her. **Mine:** what raised her for good, like Sweet Tooth, stays, because its own text says that nothing takes it off. So do shields.
- **The Poacher** is 1.22 times as wide (the number is mine).
- **Renekton** never has more than two mines out. His special fills them up to two.
- **A chest** has to be pressed, and so has a Mimic, or it would give itself away. An orb brings its health or charge when it lands.
- **The Ace of the poachers** is the strongest tamed pet, 9 times in 10 (the number is mine). There was an Ace before too, but it was often a poacher.

## 30 December 2026, night: the friend's second guide

> I just downloaded a bunch of images and a update doc from my friend. go through it and update the little guys adventure game. try to not make stuff up if you are unclear and instead ask for clarification. also becareful not to change of the the farm battle pets or any of the pets from the squad battler

And while it was being built:

> I have anew sea mine downloaded. also use the whirlpool from fishing instead of the svg. find a nice wayt o have them play together

> keep the height the same but scale the elemntal so its wider. make the beam come from its eyes.

> ideally from a different eye each time if you can

All of it is built. The guide is `GUIDE.md`, what the owner answered and what is mine is in `DECISIONS.md`, and what the guide leaves open is in `GAPS.md`.

## 30 December 2026, last: Shiva's punch, Renekton, and who goes

> Can we remove the stun on base Shiva's big punch? Let's also change Renekton's passive so he only gains a block if he doesn't currently have any blocks. Also, you can lower his mine damage back from the previous update I had on him. And on the title select, I want to actually make it so that we don't have to send out everyone we want, and we could also change the order of the fights we have there.

Built. "Base" was read as before she is transformed, so the stun is still there after that. "The order of the fights" was read as the order the heroes set out in. The rest is in `HEROES.md` and `DECISIONS.md`.

And when that was online:

> lower remielles health a bit more. give her ram force attacks knock back damage when enemies colide (on both) with each other or into the boundary. lower her special gain substancially. up her atk.
>
> Instead of two pets fixed to each unit. assign one to each unit with a ace buff. if a hero is given either lovey or dovey they have to bring the other. also add a max team size (smartly figured out so if each pet was assigned no team would be 2 bigger than the smallest team)
>
> Marinska should only have a 1/6 chance of dodging melee specials.

> and if a hero is defeated on a cycle, the ace pet is unavailable the following cycle (if dovey or lovey is unavailable, both are unavail)

> lower her base health from 300 to 250. also

> when you're done with that, can you fix the tornado for garou? it does some weird stuff when things die or spawn in it like the corpse flower. also replace shivas cleave with something inspired by cerberus/hellberus (no fire aff)

> the collisions from rem don't put on stun do they?

(They do not.)

> lover her defenses and attack. no need to test. push live

(Remielle.)

> marinshka doesn't need the tornado swirl under her.
> lets change remielle. sorrow instead negates the first 2 basic attacks done by the enemy team regardless of targetting her or others. it doesn't work on specials. give her back the previous stats, but raise her health to 400 and push both her defenses even higher.

> also sorrow grab has the 1/6 now and not 1/4 on melee against her

> also, shiva should never use the same special twice in a row.

> lower her health and defenses then put it live

> 300 health then ship it

(Remielle's.)

All of it is built, see `HEROES.md` and `DECISIONS.md`.

## 30 December 2026, later: Renekton, Marinska and Remielle

> I want you to add 3 units to our little guys adventure mode (this is what Im calling the one with the heros)
>
> Reneketon: HP DFense very high. tank. off type melee water. def type shadow.
> legendary passive, start combat by summoning two sea mines in open enemy squares (up to 2 if not enough unoccupied) they explode for massive dmg if they hit somebody
> passive: immune to debuffs and gain a block each turn
> passive: attacks knock an enemy in a vector based on their relationship to reneckton
> special tidal wave. wave moves a random cardinal direction, doing dmg to all enemies. move all sea mines in that direction until hit enemy or boundry. then summon another sea mine
>
> Marinkska
> aff range dmg dealer shadow
> legendary passive, start combat by making a pool of blood that does low dmg to all enemies with full life steal
> passive: lfie steal basic attacks recover some health back
> passive: airborne, when in the backrow, 5/6 chance to dodge melee.  1/6 to dodge range and aoe
> special, blood rain (it's like the elephants but cooler. figure it out)
>
> Remielle
> Tank or Aff Tank. Im not sure. decide whats better. Shadow Def. Earth Offense 400 health
>
> Legendary Passive: Ram Force. (start of combat show her go from her normal sprite to her levitating sprite) when attacking, move to an unoccupied square on enemy field (if possible) make attack against all adjacent enemies and knock them in vector.  then return to ally field (in front of unit if possible (prio lower health)) ignore the first 2 attacks against her (melee, range, or specials or aoe) each turn. (whole passive stops when remielle falls below 100 health)
> Passive: Sorrow melee attackers attacking remielle have 1/6 chance of being grabbed by sorrow (this roll is applied after the ignores from ram force are spent). They stay next to remielle and have perma stun until remielle falls below 100 health. then they return to their side of the field as normal (have this as a cool ghostly arm carrying them around remielle) sorrow can only carry up to 2 enemies at once. these enemies cannot be targeted. if these enemies are last remaining, fight is won
> passive head maid: once per turn, clean yourself and a neighboring ally
>
> So ideally i want these five balanced around the same level with remielle then shiva being the strongest. I don't want to do a big balance test right now tho, so just give ur best first guess at this. obv remielle is a unit with low hp but all other stats are amazing. renekton should have at least 1200 hp
>
> We want the animations and design for all these units and their abilities to be high quality as well

And while they were being built:

> she goes back to her normal sprite when below 100hp fyi. she can't regain her ramforce until the next fight (assuming she starts it above 100hp)

> move those ignoring the first 2 attacks against her to the sorrow passive

> actually, have ramielle be 500 hp

> oh, remielle also prios moving to a square to hit most enemies

> 1/4 chance of grab by sorrow

> (she still takes the dmg from the melee attack)

> u can buff him a bit then.

(Garou, who won 29% of the hard fights on level 2.)

And when they were online, the same day:

> pitch me ideas for remielles special. also marinskas legendary passive should just be the first turn of combat. up the damage. the animation should start with her not on the fight screen. red energy should pull from each unit to above her starting square and she decends onto the map (ending by hovering over the square if she backline). up her health. give her immunity to certain things like the puddles if shes hovering in the backline

> remielle shouldn't show the horns when her passive starts at combat and she levitates, but keep them when she attacks. also when her ram force passive places her back on the ally map, she should be placed wherever gives her the highest overall aggro

> also her level 1 health should be 400

(Read as Remielle's health. All of it is built. What came of it: `HEROES.md`.)

> Go with option 3 for remedial special. So I want to change Shiva a bit. I want to change how our specials work. She shouldn't get a special meter. Instead, she can do a basic attack in one of 3 specials every turn. Cleave, like she currently has. Big punch, like Squash has. And something like Pounce, which should target the weakest enemy, ignoring... Actually, no, which should target the weakest enemy, and be that she jumps behind it and hits it for massive damage. Big Punch and Pounce should both have upgrades, just like when she's in her super form. That should be one of her passives. And then her other passive should be Looking for Trouble, which is if she goes to zone 3, having not had if she goes to the 3rd circle in a zone, having not fought, it's forced to be a fight. There could be some event logic that kind of avoids this, so think about how that works carefully. The event logic could supersede her passive. But I like these passives for her. Make sure the Pounce is an animation of kind of like her jumping behind. Put live the work you've done so far, and then make these. Don't do a big balance thing on all of them. I keep telling you to do that.

> Oh, I also want to buff Renekton. We want to make it that these mines, when they explode, do splash damage to adjacent cells for 50%. We also want to make it so that his wave actually is smartly facing, so that way it will maximize number of explosions, also factoring in splash. So we want some kind of like optimal waves with the direction it chooses, and then he should make 2 mines at the end of every special if possible.

> have the pounce be smart and avoid certain things. Like 1 health. Distractors.

> great. do a really quick upgrade to garous tornado's and special damage. then put all these new changes live in the beta

> remielle cannot do her special at below 100hp

> Also, the fight Shiva's looking for trouble trigger should be either a medium or a hard fight. It can never be an easy fight.

(Option 3 is Rampage. All of it is built, see `HEROES.md`.)

> Great. So now I want you to do a big balance pass on all of the heroes, being careful not to touch any of the pets. Right now I think the heroes are a bit too strong overall. I don't want them nerfed too severely, but we want to bring them down a bit. And again, I want Remiel and Shiva as the best. In fights, I want Shiva a little handicapped in her success rate, or very handicapped in her success rate by her passive. I want the heroes a bit closer together, but they don't need to be super close with regards to their success rate. Again, I want Remiel to stay very low health, 400 base at most at level 1. Also give Shiva a little bit more fanfare on using her special each turn, like specials usually have.

> yeah, nerf them a bit harder. marins start of fight ability does too much dmg

> Also, make it a bit more noticeable when Marichka is airborne, and add to her special that she returns to the back row if possible, if she's not in the back row.

> actually, buff renektons mines a bit. put shivas attack to 140 then.

> Remiel's cleanse passive should be herself or an ally, not both. Also, remove the stun from her special and make it that if she's in a situation where she's attacking the same target, I would like to avoid, if possible, her just staying in the same square. If all things equal, if she can move to another square that does the same number of hits, she should bounce to that. So that way it looks a little bit more dynamic. Also, lower her health a bit more.

> you can do a new test of all the heroes' viability.

> do you have marinska facing the wrong way?

**What came of it**
- All three are in, and what each does is in `HEROES.md`, with what is mine in it.
- **Marinska did face the wrong way**: her picture looks to the right. Turned round.
- **Garou** has a third more Health and about a tenth more of the rest.
- A save from before keeps its levels and its loot, and a cycle that has begun goes on with the heroes it began with.
- **The army screen** has three armies in a row on a wide screen, so that five of them are in view.
- **For the owner to say**: what Remielle's special is. There was none in the list.

## 30 December 2026: the home screen, and the supports once more

> i think in general the supports are a bit too tall in comparison to the heroes. also the home screen needs to be fixed so the units are the same height. replace Gil with Remielle. order Marin, Garou, Renek, Shiva, Rem

**What came of it**
- **Supports** are measured by Shiva now, on every screen: Lady Castalan is as tall as she is, the others a bit less, Averna a bit more, and Cherry is still the smallest. **The numbers are mine** (`size` in `src/Redux/data/things.js`). **The merchant and the Friendly Sentinel** too, a little later ("shrink the merchant and sentinel too"): he is a bit taller than Shiva with his pack, and she a bit less (`PEOPLE` in `src/Redux/ui/Opposite.jsx`).
- **The home screen**: Marinska, Garou, Renekton, Shiva and Remielle, all equally tall. Those who are not ready were drawn smaller, and wide pictures were squeezed into a column.
- **Remielle takes the place of Virgil** in the Redux (`src/Redux/data/heroes.js`). She was not ready then, like Marinska and Renekton. The Swamp that is online still has Gil.

## 29 December 2026, late: the balance notes

A file with notes about the beta, and what the owner added while they were being built.

> -comments about little guys beta:
>
> When it comes to dots and hots, we want to swap to % scaling, that way they scale up accordingly. So for example:
> Poison - 1% dmg at the end of each round per stack (1% max hp that is), then each stack has a 25% chance to remove itself
> Toxic - 2% dmg at the end of each round per stack, then each stack has a 33% chance to remove itself
> Ingrain - 20% healing at the end of each round, +1% for each stack of Ingrain on the target
>
> Burn and lifebloom should similarly be swapped to % as well.
>
> Sprinkles needs its egg logic checked. We saw it revive, then shift onto toxic puddle, and it didn't activate it.
>
> All battles, for now, should have enemies set to have their levels = the level of the adventure. So for the beta zones 1-3 will make armies be level 1. Zones 4-6 will have enemies be levels 2. The easy/medium/hard should roll to determine army size. An easy army should have roughly 2 units, medium 3, and hard 4. Furthermore, each team should have an "Ace", who has +1 level and the ace buff from pet battling. Maybe mark an "Ace" above them during setup
>
> Buffs that typically end after fights should persist in adventure mode. These include super simian, as well as all the +honey buff stacks given by Honey. Shields should persist too.
>
> Fix on the bog bug for his passive:
> (Swamp Sipper) Each turn has a 33% chance to Sip Swamp instead of attacking. This should make him do an animation where he tilts forward to put his sucker to the ground and begins "sipping up poison", gaining 1 stack of Swamp Sipper. Each stack increases the dmg of his next basic attack by 150% and increases the amount of poison stacks it adds by 150% as well
>
> When treasure cards flip around, have the values of the treasure roll displayed as opposed to ticking up the number at that point.
>
> The bramble bushes should have 40 hp at level 1, and scale up 20 hp per level. Their dmg should be lowered as well. They should be considered to have low- level dmg as far ass the pet battle mechanic is concerned.

The owner's own:
> add note that immunity plant should remove any current poison the unit has

> also the supports need to be size balanced so they are all reasonable to how tall they should be given what they are otto small averna big for example

> chest is facing the wrong way

> also on the team build screen the ui bugs out cause the element on the right appears when something highlighted. fixed this so it doesn't do that

> shiva, garou and all the heroes are shadow defensive typing

> the fishing minigame needs some ui improvements. we want the passive of each fish to be under the finish easy to read. also slow down the game a bit. also between casts everything blips out. we want something more smooth

> At the end of fights, the good guy unit should just stay in the position that they ended in and then walk off the map that way. So just have that kind of continuity carryover.

**What came of them**
- **Damage and healing over time go by full health**, in the Redux only (`SWAMP` in `src/SquadBattler/rules/tuning.js`, and `swamp: true` for `simulate`). The Squad Battler keeps its numbers: 1,200 of its fights were the same, beat for beat, before and after.
  Poison 1% and a 25% chance to go, Toxic 2% and 33%, Ingrain 20% and 1% for each stack. **Mine:** Burn 3% and Lifebloom 2%, with the chances they had, and Bleed 1% that never goes, as Poison and Bleed did the same before. Still 8 stacks of Poison or Toxic at most.
- **Fights**: 2, 3 or 4 enemies for easy, medium and hard, at level 1 in zones 1 to 3 and level 2 in zones 4 to 6. Each team has one Ace, a level higher and with the 15% more Health and Attack of the Squad Battler's Ace, and "Ace" over it while you set up. All 36 teams were put together anew. **Mine:** the Ace is
  the one of the highest tier, a lone Sap Sipper is its own Ace, the Brambles of a thicket come on top and are never the Ace, and the plants of an event stay as strong as they were, because that is no fight.
- **Buffs and shields last the run**: Super Simian, Honey's stacks, Sprinkles' presents, Shiva's transformation, Block, Strength, Lifebloom, Energized, Heal Charges and shields. What a thing gives for one fight still ends with it, and so do Zaptap and Celery's sharp blades, which only ever last a round or two.
  A cleanse takes off debuffs only. **Mine:** Celery's tantrum ends with the fight, because it hurts as much as it helps. At the end of a full run Honey has 6 stacks in the middle case, and 28 at the most seen.
- **Bog Bug** sips instead of attacking, a third of the time, leaning over until its sucker is in a pool. A full special still comes first, and so does a taunt.
- **Brambles** have 40 health, 20 more a level. "Low-" damage is 60 Attack (it was 88). **Mine.**
- **Sprinkles**: she hatched in a random free cell without anybody looking whether there was a puddle. Now it goes off. **She has 1 health then, so it is always the end of her**: 118 of 688 hatchings in fights that played themselves, 17%. That is how the owner wants it, see below.
- **Treasure cards** show what they hold as they turn over. **The chest** faces your army, closed and open.
- **The Immunity Plant** clears Poison and Toxic too.
- **Supports** have a height of their own. "Otto" is Cherry, who is an otter: she is the smallest, and Averna the tallest. **The numbers are mine** (`size` in `src/Redux/data/things.js`).
- **The army screen** stands still: the card of whoever you point at has a column that is always there, or lies over the page where there is no room. "Leave at home" is always there too.
- **All heroes defend as Shadow.** Shiva still attacks as Earth and Garou as Air. Everything in the swamp attacks as Earth, which is strong against Air, so this helps Garou most.
- **After a fight** everyone stays on the square where it left them, and walks off from there. In the next zone they stand where you put them, as the guide says (`ended` and `cell` in `src/Redux/rules/army.js`).
- **Fishing**: what makes a fish different is on a plate right under it. Each fish has one page from the first cast to the last (`Duel` in `src/Adventure/ui/Fishing.jsx`): between two casts the numbers fade and the rolls slide back, and nothing else moves. It used to be built anew twice for every cast. When a
  fish is caught or gone its page fades, and so does the pond. A cast takes about a third longer. **Mine:** the times (`src/Adventure/ui/casting.js`). The Swamp uses the same pages, so it has all of this the next time it goes online.
- **The creatures were fitted to the friend's tiers again**, because the new rules moved them by up to three points: Corpse Flower and Mire Man had become far too strong, and Bog Bug far too weak.

**How hard it is now**, in runs that played themselves (1,500 before and after). It is a good deal easier, because enemies are fewer and at a lower level, as the notes ask:

| | before | now |
|---|---|---|
| Hard fight on level 1, won | 90% | 96% |
| Medium fight on level 2, won | 81% | 96% |
| Hard fight on level 2, won | 51% | 89% |
| Shiva reaches the end of the beta | 58% | 75% |
| Garou reaches the end of the beta | 48% | 73% |

**Decided after that** (the owner: "1 yes 2 yes. give garou and shiva 50% more health")
1. A puddle does knock Sprinkles out when she hatches in one.
2. She survives a fight that is won while she is still an egg. She goes on with 1 health, as when she hatches in a fight. **Mine:** the same after plants knocked her out, which is no fight.
- **Shiva has 660 Health at level 1 and Garou 750** (it was 440 and 500), so 871 and 990 at their level here. In runs that played themselves Shiva now reaches the end of the beta 83% of the time (75% before) and Garou 81% (73%). A hard fight on level 2 is won 93% of the time.

## 29 December 2026, the first evening it was online

> few bugs. I think this happened after we gave the hammer to someone. also all the text for the items and things like that face the wrong way. also we couldn't use the coin before we got treasures. save these notes

With a picture of the page "Lost in the mist", and this line on it: `can't access property "label", F[e.stacks.status] is undefined`

> honey buddy bear didn't seam to hurt? using an old version? save note

> the camp site and similar things should be in the middle of the map

> have the other chat finish my changes to garou then import those changes yourself as well

> fyi I wanted the tent and similar things in the center of the 3x3 enemy grid. leave honey as is

> akiza facing the wrong way. similar units like supports should be facing the allies

**What came of them**
- **The crash: fixed.** It was not the hammer. Pointing at a Mire Man to read his card broke the page, and that is easily done while choosing who gets the hammer. He is in a quarter of the teams. Fights themselves were not wrong. `src/Redux/tools/draws.mjs` now draws every card, bar, log and effect of many fights, so such a thing shows before it is online.
- **The text the wrong way round: fixed.** A style of the Swamp that turns pictures of heroes round also turned the treasure cards. It would have turned a whole fight round on an upright phone as well.
- **The coin: fixed.** The page with the cards lay over it, so it could not be pressed. Now it can, and there is a button "Use the Lucky Coin" under the cards, until the first card is turned over (the guide: "usable when selecting a treasure card").
- **Honey: not an old version, and nothing changed yet.** Its stats, moves and passives are the same as on the newest branch of the Squad Battler. But it does the least damage of all eleven farm pets here, measured in 5,700 fights of the beta that played themselves:
  about 114 a fight, next to 119 for Peanut, 354 for Syrup and 505 for Fluffy, and it heals about 111. Its special does no damage itself. Only the bees do, about 23 in all, and in 3 of 10 specials none come, because they need a Sweet Tooth and it has not had a snack yet.
  **Decided by the owner: Honey stays as it is.**
- **The camp in the middle: done, in the centre of the enemy's 3x3 grid** (the owner said so after it had stood between the two grids for a while). So are the treasure chest, the merchant, the fishing hole, the question mark, the sentinel, the healthy herb, the campfire of R and R and a buddy who would like to come along. Plants that attack stay on the enemy side, and whoever supports you still comes from there. What is said lies under it on a wide screen, and the merchant looks at you.
- **Garou's new Gale: in the beta, and online since the same evening.** The chat that makes the Little Guys built it on branch `proto/little-guys-units`, and it is the same here. Every basic attack sends the enemy to a square next to it, by chance. If another enemy stands there, nobody moves: both take a third of the usual damage and gain 1 Stun Counter.
  It took the place of the 25% chance of double damage. Not confirmed, says that chat: which square it is, how much a bump hurts, that only basic attacks do it, and slightly lower stats for Garou to stay as strong (`LITTLE-GUYS.md` on that branch).
  In 2,000 fights of the beta that played themselves he wins 47% (49% before), blows an enemy away 4.6 times a fight and into another one 1.6 times. Shiva wins 58%, as before.
- **Everybody faces your army: done.** Akiza, Belle, Lady Castalan, Phaethon and Cherry are turned round, and so is the merchant. The others looked that way already, or straight ahead (Jinny Fey). A new picture that looks to the right needs `looks: 'right'` in `src/Redux/data/things.js`.
- **New tornadoes and a stronger Shiva: in the beta** (the owner asked the other chat for them, and then to put them online). A sweep has power 12 instead of 7, Garou's Tornado 48 instead of 32, and both have new animations. Shiva has 10% more of every stat.
  In fights of the beta that played themselves Shiva wins 65% (58% before) and Garou 49% (47% before).

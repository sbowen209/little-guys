# The friend's guide: Little Guys Redux

The version of 30 December 2026, word for word. It took the place of the one of 29 December, which is in the history of this file. What the owner decided about it is in `DECISIONS.md`, and that goes first. What is still missing in it is in `GAPS.md`.

~~~~text
New little guys mechanic:

Once a cycle begins, there is a start up screen. The player has every playable hero unit available. They have the same army construction as the pet battle mechanic. Each army has their hero automatically placed onto their army, as well as two randomly selected pets. The heroes are

Remielle
Shiva
Renekton
Marinshka
Garou


Before players embark, they need to construct the armies. The armies must be constructed in such a way that all armies must be within 1 unit of eachother in terms of quantity. So the army sizes, including heroes, can be: 3, 3, 2, 2, 2, but not 4, 4, 2, 2, 2 for example.
This comes later, but when a hero "fails" during a cycle, they cannot participate next cycle. In this case, they are still assigned random pets, which means those pets simply cannot be assigned to another army. The army limit constraint won't consider them though. So if 3 heroes are knocked out, the army sizes can be 5,4 for example.

Once the armies are constructed, the player can confirm their armies are set up. They are then brough to another screen with each biome that is available. Heroes are assigned to the biomes they will explore. For now, we will have only a single biome, the swamp, but still have the screen assigning heroes to the biomes. Once each hero is assigned, we start by selecting a random hero and they begin.

That heroes army is displayed against an empty army. The path before them is then displayed in the middle of the screen. It consists of 12 circles aligned horizontally, connected with line segments. The circles are numbered 1-12. Between 3/4, 6/7, and 9/10, there are markers that say "Rest". At the end of 12 (so where 12 would be), there is something that says "Temple". Before number 1 (where 0 would be) it says start. After showing this screen for a few seconds, this path shifts away from the middle of the screen to the top of the screen, where it will stay throughout the run to show the progress. 

In the empty army space across from the army, a random support will show up. When they do, theyll move to the middle square, and text will appear over them saying what they do. It will stary like this until players hit the "Embark" button that appears at the bottom. Once that button is hit, the entire team moves right through the enemy zones and off the map. The path above then shows them shift from 0 to 1 and the mechanic begins

When players enter a new zone, shift the map to an empty battle field with the two zones empty. Have the players army then arrive from offscreen left and take the positions they were set up in. What is on the other side of the battlefield depends on a roll you do while transitioning. The player does not see this roll. The roll can consist of three things


Combat: The player will arrive from screenleft to find an enemy army waiting for them. When the player arrives, they are allowed to click and drag the position of their board around. The battle begins when they hit the large "Fight" icon at the bottom of the screen

Explore: On the other side of the board waiting for them depends on what explore roll is rolled. Different biomes and zones have different things that can roll to be explored

Treasure: On the other side waiting for them is a treasure chest in the center of the enemy board. Once the player army takes their position the chest opens, and three backwards cards fly out from the chest and take center screen. The player clicks one and it flips to reveal that treasure, as the other two cards burn away. The card displays the treasure, it fades, effects happen (if any)

After the fight is won, the explore is resolved, the treasure resolves, the army again moves off screen right as the path up top shifts one space over. Again then the screen shifts and the player army comes from off screen left, sets up positions, and rinse repeat.

A few notes as we go forward:

Damage and status debuffs and spc bar are persistent. If a unit ends at an injured hp value and has 2 stacks of poison and 1 stun counter, they will arrive to the next zone with all of those values as well. Certain events may remove debuffs or restore hp, but either way they persist naturally

During the "Rest" areas, the players arrive with a campfire in the center of the enemy board. Two large options appear on screen. "Continue" and "Return". If the player hits continue, each of their units randomly remove a single debuff, regain 20% of their max hp (no overhealing), and continue onto the next zone. If they Return, the run ends at the stat screen will display for the run. This makes the entire board fade to black as only the hero is moved to the center of the screen, with all of their loot displayed below them in summary. There is a continue button that will then move onto the next hero and start this process again.

Note - the run ends immediately when the HERO unit dies, even if their army survives. Unless there is a battle effect that revives the hero, the run is over once they fall. Regardless of whats happening, the screen fades black except for the hero, who moves to center screen with defeated text above them, as u see the loot they received displayed and crossed out (unless some effect lets them keep some loot, in which case it wont cross out)


Supports:
At the start of the run, mentioned before, a random support appears. A support cannot appear more than once in a cycle and it is completely random. The supports are as follows.

Belle - MooMooMilk - Gives advantage when determing taming roll values during the cycle. She gives the player 1 usable Milk item. This item (like all usable items) will be moved to be a small icon in the bottom left. Before a fight, while determining unit position, the player can click the milk to use it. It prompts them to select a unit, in which case it will restore 50% of their max hp, remove all debuffs, and the milk will be gone.

Akiza - Botany - Advantage when determining quantities for flower items obtained during the cycle. She also gives a "Blackthorn" usable item. This item can be used in setup phase, prompting it to select an enemy unit. This unit will begin combat with 1-5 stacks of poison (random) and -10% to all their stats

Averna - Demon Smithing - Advantage when determing the quantity of sigil dust obtained during the cycle. If a sigil is obtained, two rolls are done and the higher is taken. Also grants the Forge Hammer item, which can be used during setup to give a friendly unit +20% to all stats for the duration of the battle

Lady Castalan - Capitalism - Advantage when determining delc rolls for the cycle. Grants the "Bribe Bag" item, which can be used during setup to make an enemy skip their first turn. It is random to determine if it works though. It scales down as the zone increases. On level 1 it has a 100% chance, and the chance decreases by 5% each zone

Jinny Fey - alchemy - Grants a random potion usable item. all are used during setup
Strength - Grant 5 stacks of strength
Protection - Grant 5 blocks
Intuition - Grants +100 special gauge, up to max filled meter
Concealment - This unit cannot be damaged during the very first two turns of combat
Cleansing - A unit removes all debuffs, and becomes immune to debuffs and stun counters for this one fight

Angela - Medical Professional - Grants an extra 10% healing at rest stops. When the hero is defeated, they get to keep all their loot and can be taken again next cycle. Grants the usable bandaid item that can be used in setup to heal every ally in the team by 15% of their max hp

Phaethon - Fence - Zone 6 is guaranteed to be the merchant. Grants the smoke bomb item that can be used in setup to flee, and the run is considered over via Return, allowing the player to avoid the fight and keep all their loot

Joyce - Inhuman Resources - grants +1 experience for each battle won. Grants Iternerary which is a usable item that can be used at a rest stop to reveal the next 2 zone rolls (so on the map up top the next two circles will be colored either red=fight, blue=explore, or green=treasure for which they will roll). 

Cherry - Fishing - Ensures that zone 6 is always the fishing hole, and grants +2 fishing attempts and +10 power to a random rod. Grants a red herring item, which can be used during setup to place a red herring (see the fox unit from battle pets) in a random unoccupied friendly space


Explore:
*poison = green, toxic = purple*
When a player rolls an explore, what is waiting for them depends on what is rolled in secret. This roll is random and the level determines the possibilities. We will use the following logic:
Zones 1-3: Level 1
Zones 4-6: Level 2
Zones 7-9: Level 3
Zones 10-12: Level 4

We will have one giant pool of events. Choose 1 randomly, considering constraints the event may impose about which levels it can be encountered. Choose at per random, but we will assign some logic to this rng later down the line
******************************************************************************************************************************************************************************
Poison Bog - Have a poison plant in a random square on the enemy side. Once the player is in position, it does moderate dmg in the row it is in, and inflicts 1-4 poison stacks to each target hit. For the purposes of this effect, and effects like it via explore, "start of combat" effects from units never activate. The dmg from this plant should scale higher the higher the level it was encountered

Next Treasure lost - Event - The player gets a curse (it will appear with the items in the bottom left). The next time they encounter a treasure chest, it contains nothing

Next Treasure doubled - Event - The player gets a blessing (it will appear with the items in the bottom left). The next time they encounter a treasure chest they can select two rewards

Toxic Swamp - Have a toxic plant waiting in a random square on enemy side. Once player in position, it selects 3 random squares on player side and shoots a purple toxic sludgeball. Everyone hit takes moderate dmg and gains 1-2 stacks of "toxic" (poison but more dmg). The dmg from this plant should scale higher the higher the level it was encountered

R and R - Have a campfire waiting for the player, which restores a bit of hp to each party member. This hp scales up the higher level it is encountered

Brambles - The enemy team has a random amount of brambles (1-6). Once the player is set up, the brambles all take a turn, attacking a random player unit. This is not considered a battle for start of battle effects, if any. After they all attack, the event is done. The dmg from this plant should scale higher the higher the level it was encountered
***************************************************************************************************************************************
Bramble
HP: Low
Atk: Hybrid + Physical		(shoot thorns)
Atk: low+
Def: low
aff Def: low
Tier: dont place
Passive: Thorny - attacks inflict 1 stack of quilled and have a 25% chance to inflict 1 poison stack
***************************************************************************************************************************************
Lucky Coin - Event - Gain a lucky coin, usable when selecting a treasure card. Can be used to receive all three treasures

Lost - Event - The player goes back a level instead of advancing. This cannot be rolled on level 1. If they pass by the rest station again, it is no longer there, as rest stations are used up when they have been used once

Skip Ahead - The player skips the next level and goes to the one after that

Pricklethorn - A prickletorn awaits. It shoots a thorn at a random allies unit. The thorn imposes a 25% all stat reduction debuff that does not fade unless cleared by debuff clearing effects

Healthy Herbs - A healthy herb awaits. It grants an item that can be used during setup to restore a small bit of hp and clean all debuffs

Sap Sipper Pet - A long sap sipper awaits. It has a different coloration and is full healed. The player sets up as if this is a fight and fights the spa sipper. When (if) it is defeated, it runs away, and the player gains 1d10 points towards taming it. A progress bar is displayed out of 50. This bar persists across runs. The pet is granted the passive "Immune to Stun", as to prevent it being stun locked by stunner teams. The level of the pet should be 1 higher than the current level of exploration

****In the future, for any "Event" rolls, they enemy team has a single taken in the center square as the player rolls up. Once the player army is set up the effect then appears it large text, and waits for the player to hit a confirm button so they can read it. If at any point during an event the players hero dies, the run is over******

Friendly Sentinel - A friendly sentinel appears who grants a random item
- Healing herbs - usable to regain 30% hp to a unit during setup and remove all toxic and poison stacks
- Cure plant - usable to remove all toxic poison and make unit immune to those debuffs for 1 battle
- Map - Usable at camp to reveal the next zone roll (red/blue/green)
- Spear - Usable to grant a unit +10% dmg for a fight
- Poison Arrow - usable to lower the stats of an enemy by 15% for the fight

Ram's blessing - An old ram woman gives the player an emblem that increases all pets dmg by 5%
*An emblem is an item, like a flag, that should sit at the back of the players combat zone (off the grid itself). It cannot be interacted with at all, but gives some positive effect. Sometimes an emblem has a trigger wherein it can be used and then disappears. Emblems should stack up behind the players zone as they accumulate them. Enemies can also have emblems*

Champion (Fire) - Event - The next combat the ace is promoted to a Fire Affinity Anamoly. They will have their level increased by +1 (in addition to the +1 level of the ace buff), and be given an additional 30% max HP. They will have a firey aura around them at all times, and all of their attacks are considered fire dmg (and their defense type is fire too). Their basic attacks inflict burning. This forces the next fight (with this champion) to automatically be the "medium" difficulty. Defeating this champion provides the loot "Orb of Fire" as well as an emblem that gives the hero unit +1 burn inflicted to their basic attacks

Champion (Ice) - Event - The next combat the ace is promoted to a Ice Affinity Anamoly. They will have their level increased by +1 (in addition to the +1 level of the ace buff), and be given an additional 30% max HP. They will have a freezing aura around them at all times, and all of their attacks are considered water dmg (and their defense type is water too). Their basic attacks inflict slow. This forces the next fight (with this champion) to automatically be the "medium" difficulty. Defeating this champion provides the loot "Orb of Frost" as well as an emblem that gives the hero unit 1 stack of slow added to their basic attacks

Champion (Storm) - Event - The next combat the ace is promoted to a Storm Affinity Anamoly. They will have their level increased by +1 (in addition to the +1 level of the ace buff), and be given an additional 30% max HP. They will have a lightning aura around them at all times, and all of their attacks are considered air dmg (and their defense type is air too). Their basic attacks inflict paralyze. This forces the next fight (with this champion) to automatically be the "medium" difficulty. Defeating this champion provides the loot "Orb of Thunder" as well as an emblem that gives the hero unit 1 stack of paralyze added to their basic attacks


Champion (Earth) - Event - The next combat the ace is promoted to an Earth Affinity Anamoly. They will have their level increased by +1 (in addition to the +1 level of the ace buff), and be given an additional 30% max HP. They will have a floating rock aura around them at all times, and all of their attacks are considered earth dmg (and their defense type is earth too). Their basic attacks give them a stack of block. This forces the next fight (with this champion) to automatically be the "medium" difficulty. Defeating this champion provides the loot "Orb of Earth" as well as an emblem that gives the hero unit to gain 1 stack of block added to their basic attacks

Sigil - In the center zone of the enemy grid lies a damaged mechmage. The player gains 1 random sigil. Consult the sigil roll table provided from the previous mechanic

Swamp Dragon Pet - A long swamp dragon awaits. It has a different coloration and is full healed. The player sets up as if this is a fight and fights the unit. When (if) it is defeated, it runs away, and the player gains 1d10 points towards taming it. A progress bar is displayed out of 50. This bar persists across runs. The pet is granted the passive "Immune to Stun", as to prevent it being stun locked by stunner teams. The level of the pet should be 1 higher than the current level of exploration

Viralmander Pet - A long viralmander awaits. It has a different coloration and is full healed. The player sets up as if this is a fight and fights the unit. When (if) it is defeated, it runs away, and the player gains 1d10 points towards taming it. A progress bar is displayed out of 50. This bar persists across runs. The pet is granted the passive "Immune to Stun", as to prevent it being stun locked by stunner teams. The level of the pet should be 1 higher than the current level of exploration

Corpse Flower Pet - A long Corpse Flower awaits. It has a different coloration and is full healed. The player sets up as if this is a fight and fights the unit. When (if) it is defeated, it runs away, and the player gains 1d10 points towards taming it. A progress bar is displayed out of 50. This bar persists across runs. The pet is granted the passive "Immune to Stun", as to prevent it being stun locked by stunner teams. The level of the pet should be 1 higher than the current level of exploration

Mire Man Pet - A long Mire Man awaits. It has a different coloration and is full healed. The player sets up as if this is a fight and fights the unit. When (if) it is defeated, it runs away, and the player gains 1d10 points towards taming it. A progress bar is displayed out of 50. This bar persists across runs. The pet is granted the passive "Immune to Stun", as to prevent it being stun locked by stunner teams. The level of the pet should be 1 higher than the current level of exploration

Caution Ahead - The player encounters a caution sign. It warns the player that the next two zones are ______ (roll 1d3 - lock the next two zones into that type. Color them above on the map)

Poison Resistant - Event - The player gains an emblem that halves the dmg they take from poison and toxic. This effects all units on the friendly side

Abnormality - Event - The next zone is rolled as if it is a Level 4 zone. This event can only be encountered in levels 1, 2, and 3

Detour - Event - The player "advances" to a map that has either a poison shooting plant in a random row, a toxic spewing plant, or 1-6 random brambles. After that, they have a 25% chance to advance on per normal and a 75% to "advance" again to another zone of this type. The probability then goes to 50/50, then 75/25, the finally they escape

Doubling Season - Event - For each stack of resources, it either doubles or disappears. This event cannot occur in level 1

Poachers - Have a fight of poachers waiting in the enemy grid. The player can decide to fight them, or keep moving on. If they fight them, their level is based on the level this is encountered. If defeated, have a cage appear and a random tamable animal comes out. The player then gets 1d10 points towards taming that animal, and it joins their part for the rest of the run (at the level of this encounter + 1)

Goon Squad - The player encounters 3 Goose Goons of the level of this zone. They are all aligned in the middle row. They join the players squad in random unoccupied squares. They cannot be moved during the set up of a battle

Secret Spring - Encounter a sacred spring (use the water swirl image). It prompts the player to select a pet. That pet is cleansed of all debuffs and is returned to full HP. It cannot select the hero unit

Merchant - A merchant awaits the player. They offer a trade deal with the stipulations laid out in the earlier documents from the previous build of the mechanic

Poison Poppy - A poison poppy plant is waiting. It is accompanies by a poison bog plant, which again procs its ability per the earlier description. Afterwards, the player is given 1 poison poppy loot. Only encountered in levels 1 and 2

Poison Thistlevine - A poison thistlevine plant is waiting. It is accompanies by 2 poison bog plants, which again procs their ability per the earlier description. Afterwards, the player is given 1 poison thistlevine loot. Only encountered in levels 3 and 4

Toxic Thistlevine - A toxic thistlevine plant is waiting. It is accompanies by 2 toxic spewing plants, which again procs their ability per the earlier description. Afterwards, the player is given 1 toxic thistlevine loot. Only encountered in levels 3 and 4

Bramble Bush - A bramble bush plant is waiting. It is accompanied by 1-6 random bramble plants, and per the earlier description they attack. Afterwards, the player gets the bramble bush loot. Only encountered in levels 1 and 2

Tox Spewer - A tox spewer awaits. It is accompanies by a toxic plant which per the earlier description shoots 3 squares and then the player is given a tox spewer loot. Only encountered in levels 1 and 2

R and R - Have a campfire waiting for the player, which restores a 30% max hp to each party member

Immunity Plant - Event - the player is prompted to select a party member. That party member is immune to toxic and poison for the remainder of the run, and takes 0 dmg from the various plant based events in this zone. They are also cleansed of any stacks of poison and toxic

Left Supplies - Player gains 3-5 random treasure cards taken from level 2 or 1 (each card rolls randomly 50/50 to determine which)

Sigil Dust - Event - The player gains 1dX sigil dust. A prompt appears that says "take" and "leave alone". If they take, there is a 25% chance they are attached by a Mech Mage (more on that later). X = zone # * 10

Fishing Hole - Have a lake waiting for the player (poison lake). The player proceeds to play the fishing minigame 4 times

Poison Berries - Event - The entire player team gets a debuff that lowers all stats by 10% until cleansed. It also inflicts a minor amount of dmg to each unit

Lost in the woods - Event - a random pet (not the hero) fades away, having got lost in the swamp

Wandering buddy - A wandering buddy awaits the player. Select a level X monster randomly amongst the following list, where X = level this encounter happened
- Corpseflower
- Swamp Dragon
- Bog Bug
- Viralmancer
- Mire Man
It joins the players army, and accompanies them until defeated.

Friendly Sentinel - A friendly sentinel appears who grants a random item
- Healing herbs - usable to regain 50% hp to a unit during setup and remove all toxic and poison stacks
- Cure plant - usable to remove all toxic poison and make unit immune to those debuffs for 1 battle
- Map - Usable at camp to reveal the next 2 zone rolls (red/blue/green)
- Spear - Usable to grant a unit +20% dmg for a fight
- Poison Arrow - usable to lower the stats of an enemy by 25% for the fight

Poison Windfall - Have a poison plant in the middle of the enemy combat zone. It fires green poison at each ally, giving them 1-4 poison stacks each (roll diff for each unit)

Vex - Encounter the sentinel "Vex" in the center space of other zone. She warns of a dangerous monster she is hunting. Color zone 12 red. If the player gets their, it automatically is rolled as fight, and one of the boss monsters are rolled. Vex will arrive before the fight (but after the set up) from the players side, full heal the team and remove all debuffs, and then claim she'll hold off its minions before leaving screenleft. These boss encounters are

Boss Encounters
 - *tba*
 - 
 - 
 - 

Nature's Bounty - Have a green mote waiting in the other zone. Players are given 50 motes x the number of this zone

Merchant 2 - The merchant again is waiting. He randomly rolls to determine two stacks. He offers a trade - the entirety of the first random stack to double the second random stack. 

Danger Ahead - a sign is waiting, it tells the player danger is ahead. The next two zones are automatically marked as combat zones

Thicket Ahead - a sign is waiting, it tells the player a thicket is ahead. The next two zones are automatically marked as exploration zones

Treasure Ahead - a sign is waiting, it tells the player treasure is ahead. The next two zones are automatically marked as treasure zones

Disaster - Event - lose all loot that has been obtained thus far

Mimic - A treasure chest awaits. For this event, the color of the zone is marked as green. When the player opens the chest, it instead begins combat with a powerful mimic. The level of the mimic = level of encounter. Defeating the mimic drops 3 treasures from this level




Probability Scaling of Events ****************************************************
While events are randomly determined, we want some events to appear more than others. So, events should have a certain "pity timer" based on what classification they are in. We will have high prio, medium prio, and low prio. Each time an event does not select something from this prio tier, the prob of that tier of events being selected increases (high prio the most, low prio the least). When an event from that prio is selected, it resets the pity from that entire prio tier. We want this to scale, but not so dramatically that it means we're seeing them too often. The pity timers should be remembered between ALL runs of a cycle, and should persist onto the next cycles. so if a run was completed with no high prio, the next hero begins their run with high prio having larger percentages due to pity

High Priority Events*******
-Fishing


Medium Priority Events******
- All of the events where the player is attached and then granted a particular flower
- All of the enhance the next fight to a champion events
- Merchant
- Sphinx Riddle


Low Priority Events*******
- All of the taming events


*Fishing*
There should be a free fishing mode available on the home page, up with the other options. This should offer the ability to practice fish, which lets u select the lure and the opponent fish, and canon fishing, which grants 4 fishing rolls. The practice fish are not recorded as catches in the codex, but any fish caught in canon fishing does count and thus would provide the bonuses to the rod power


Combat***************************************************************************************************************************************************************
For the purposes of combat, we again will use the logic
Zones 1-3: Level 1
Zones 4-6: Level 2
Zones 7-9: Level 3
Zones 10-12: Level 4


Keywords***********************************************************************************************************************************

Poison - At the end of each round lose 1% max hp per stack. Each stack has a 25% chance to drop off after ticking dmg
Toxic - At the end of each round lose 2% max hp per stack. Each stack has a 33% chance to drop off after ticking dmg
Burn - At the end of each round lose 3% max hp per stack. Each sstack has a 50% chance to drop off after ticking dmg (Yes, this is a change to these dots in pet battles as well). When doing your large balance adjustments, feel free to adjust these numbers, but they should be percentage based so they scale well into higher level battles
Weaken Spore - Each stack decreases all stats by 2%
Poison Puddle - Sits on a space. When a unit shifts to this, or is otherwise spawned or relocated here, they take dmg (scales off the pet that cast this ability) and gain stacks of poison. The puddle is then removed. Note, the small poison puddle spawned by the bog bug is not the same thing, and is specific to that unit



For combat, we want pretty high variance. The player should encounter fights ranging from fairly simple to pretty grueling. Obviously, the higher the level, the higher level and tier enemies, as well as higher possibilities for tougher teams. I dont know how exactly to balance this. There are some units though that shouldn't be encountered earlier, and some units that if encountered late should be scaled higher level wise. I'll provide stats for each creature like i do pet battling, including rough tier. 

When a battle is encountered, roll to determine "easy/medium/hard", with a 3/6, 2/6, 1/6 split. Consider both your roll and the level to determine the team. Also, roll to determine if the battle is in the poison swamp, the toxic bog, or the bramble thicket. This should change the layout of the map, as well as a few characteristics

Poison Swamp: Have a random unoccupied space on the players team be a poison puddle. If a unit shifts into this space, they take moderate dmg and are inflicted with a random amount of poison stacks

Toxic Bog: Have a random unoccupied space on the players team be a toxic puddle. If a unit shifts into this space, they take moderate dmg and are inflicted with a random amount of toxic stacks

Bramble Thicket: The enemy players team starts with 1 bramble bush on their side. It counts as an ally.

For each passive, the amount of puddles brambles = the level of zone this fight takes place in


Pet:		Corpse Flower
Type:	 	Aff Attacker
Faction: 	Supergrass
Attack type:	Earth
Defense type:	Earth
A swamp dwelling creature in the toxic swamps of supergrass. It consumes decaying bodies to fertizlize the plant on its head. It functions as a ranged debuff dealing attacker
Attack:		Ranged + Affinity		(Shoots a cloud of toxic fumes)
HP:		Medium
Atk:		Medium-	
Def:		Medium-
Aff Def:	Medium+
SPC:		Medium
Tier:		C-
Passive 1:	(Toxic Spores) When dmged by a melee attack, inflicts 1 stack of Weaken Spores on the attacker. Each stack decreases all of their stats by 2% until it is cleansed
Passive 2:	(Corpse Plant) When an ally dies, move to their now unoccupied space and gain 5 stacks of ingrain. Ingrain heals 15% max HP at the end of each round, then decreases stacks by 1. If multiple corpse flowers on a team, the one with lowest % hp will use this ability. If the corpse flower shifts off this new space, they lose all stacks of Ingrain. Ingrain should maybe display some vines around the units feet while it is active. This ability only activates once per round at most
Special:	(Spore Spray) Inflict minor dmg to all enemies and 1 stack of Weaken Spores


Pet:		Bog Bug
Type:	 	Aff Attacker
Faction: 	Supergrass
Attack type:	Earth
Defense type:	Earth
A bug that lives in the swamp, sucks up poison waste, and shoots it at predators to defend itself. Functions as a squishy ranged dps
Attack:		Ranged + Affinity		(Shoots a glob of poison)
HP:		low+
Atk:		Medium-
Def:		low
Aff Def:	low+
SPC:		low+
Tier:		D+
Passive 1:	(Swamp Sipper) Each turn has a 33% chance to Sip Swamp instead of attacking. This should make him do an animation where he tilts forward to put his sucker to the ground and begins "sipping up poison", gaining 1 stack of Swamp Sipper. Each stack increases the dmg of his next basic attack by 150% and increases the amount of poison stacks it adds by 150% as well
Passive 2:	(Poison Glob Shot) Each turn, before attacking, will shift to a space "covered" from melee, if available. In other words, will move "behind" another unit on their team". If multiple, chooses randomly. He then attacks. His attacks add 1-2 poison stacks to the target
Special:	(Toxic Snot Spout) As always, shift before attacking, then attack a 2x2 square, dealing moderate dmg to enemies within and inflicting poison stacks. Then, on three random unoccupied friendly spaces, place a small poison puddle. If the bog bug shifts into them, automatically proc swamp sipper and gain a stack. If an ally shifts into them, the puddle is removed and nothing happens

Pet:		Mire Man	(the green one)
Type:	 	Attacker
Faction: 	Supergrass
Attack type:	Earth
Defense type:	Earth
A bulky swamp dwelling monster. It grabs prey and drags them into the swamp to feast on them. functions as a bulky stunner with low dmg
Attack:		Melee + Affinity		(walks up and slams)
HP:		High+
Atk:		Medium
Def:		Medium
Aff Def:	Medium
SPC:		low-
Tier:		C
Passive 1:	(Man of the Mire) At the start of each round regain 5% max HP
Passive 2:	(Poison Stench) At the start of each round, a random space on the enemy team is chosen. all enemies adjacent to that space are inflicts with a random amount of poison stacks and 1 stun counter
Special:	(Dragged to the Swamp) Selects a random enemy, walks up to them, and drags them down into the poison swamp. Both units disappear, and cannot reappear until the end of the round after this ability was used. During this time their spaces are considered occupied but the units are not targetable by effects and functionally considered removed from the board. When the units re-emerge, the unit that was taken is dealt high dmg and given a random amount of poison stacks. The Mire Man is then healed linearly scaled based on how many poison stacks they have (including the ones they are given). While in the swamp, units take dmg from dots and healing from hots. If any unit dies while in this swamp state, it ends immediately and the other unit returns. if the mire man died, the returning unit is given the poison stacks but dealt no dmg.
*in adventure mode, if the only enemy unit is mire man(men) and they are in the swamp, the fight ends and the unit they took is considered defeated and doesn't come back*

Pet:		Swamp Dragon
Type:	 	Stunner
Faction: 	Supergrass
Attack type:	Earth
Defense type:	Earth
A large lizard that aquatically lives in the toxic swamp. Functions as a decent mid rounder attacker that inflicts debuffs to its prey
Attack:		Melee + Physical		Walks up and bites
HP:		Medium
Atk:		High-
Def:		Medium
Aff Def:	Medium
SPC:		Medium-
Tier:		B-
Passive 1:	(Toxic Fangs) Attacks inflict 1 stack of Toxic
Passive 2:	(Paralyzed Prey) When an enemy unit becomes stunned, this unit immediately makes an attack on them (shoots toxic spray). This attack does a bit of dmg and inflicts a random amount (1-2 prob) of toxic stacks on the target
Special:	(Veno-Shock) Single Target attack. Can target any enemy (shoots toxic spray). This attack does medium+ affinity dmg and the dmg scales linearly based on how many toxic stacks they have. Targets the enemy with the most toxic stacks. The attack then adds 1dX toxic stacks, where X = the amount they alrdy had

Pet:		Viralmander
Type:	 	Tank
Faction: 	Supergrass
Attack type:	Earth
Defense type:	Earth
A large toxic lizard that has boils filled with toxic on its back. When attacked, they burst, injuring the predator
Attack:		Hybrid + Affinity		Sprays toxic
HP:		High+
Atk:		Low+
Def:		Medium
Aff Def:	High-
SPC:		Medium-
Tier:		C
Passive 1:	(Toxic Boils) Melee attackers receive a small amount of dmg and 50% chance to gain a toxic stack. If they get one, they roll a second time to see if they get a second toxic stack. When given a stack of toxic, they also gain "Disoriented"
Passive 2:	(Toxic Swamp) At the start of combat select one random unoccupied enemy zone and place a toxic puddle there. This follows the rules outlined in the event tab. When a unit shifts to this space, they take moderate dmg and gain random toxic stacks. At the start of each round, if the enemy team has no toxic puddles, this unit repeats this ability. If there are multiple viralmanders and there are 0 toxic puddles at round start, they ALL place a new one
Special:	(Toxic Deluge) Place a toxic puddle in a random unoccupied space and inflict disorient on all enemies. Then gain a slight amount of HP for each toxic stack present on the enemy team

Pet:		Bramble Elemental
Type:	 	Attacker
Faction: 	Supergrass
Attack type:	Earth
Defense type:	Earth
An elemental spawned from the chaotic affinity of the swamp. serves as a decent melee attacker 
Attack:		Melee + Physical		Walks up and lashes
HP:		Medium
Atk:		Medium+
Def:		low+
Aff Def:	Medium-
SPC:		Medium-
Tier:		C-
Passive 1:	(Thorny Lasher) Basic attacks inflict 1-4 quills on the target, and 1d4 quills to targets adjacent to them. 
Passive 2:	(Toxic Cluserbomb) When defeated, in two random unoccupied adjacent cells, summon toxic clusters. They are 1 units, and when destroyed by a melee attack inflict mild dmg and toxic stacks to the attacker
Special:	(Thorn Bush) Make an attack on all enemies in a row, targeting the most populated row. They all take medium dmg and gain 1-4 quills
*in adventure mode, killing this unit removes all quills from self and any adjacent allies*


Pet:		mimic
Type:	 	Attacker
Faction: 	Supergrass
Attack type:	Shadow
Defense type:	Spirit
A shapeshifting creature disguised as a treasure chest. Functions as a bulky single target dmg encounter
Attack:		Physical + Melee		Hops forward and bites
HP:		Very High + (roughly 200 per level)
Atk:		Very High
Def:		High+
Aff Def:	High+
SPC:		High
Tier:		A+
Passive 1:	(Amorphus) Immune to all debuffs and stun counters
Passive 2:	(Surprise) Begins the fight by attacking first in the first round of combat. This attack deals double damage
Special:	(Treasure Pile) Summons 1 HP chests in all 9 squares of his grid. One chest is randomly decided to be him. If the player attacks him, he takes no damage, but reppears in that square and all other chests are destroyed. If he attacks while in disguise, all other chest are destroyed, and he deals triple damage


Pet:		Bog Bat
Type:	 	Healer
Faction: 	Supergrass
Attack type:	Shadow
Defense type:	Earth
A swamp dwelling bat that snorts poison. 
Attack:		Ranged + Affinity		Shoots a glob of poison (it should be like a lobbed shot that has larger air time than most ranged attacks)
HP:		Medium-
Atk:		Medium-
Def:		Medium
Aff Def:	Medium-
SPC:		High
Tier:		C-
Passive 1:	(Snot Glob) After making a basic attack, a different random space on the enemy side is chosen. The shot then lobs over to that space, dealing full dmg if a target is there, or leaving a poison puddle if no one is there
Passive 2:	(Airborne) While in the back column, have a 5/6 chance to dodge melee attacks and a 1/6 chance to dodge ranged attacks. At the start of battle, shift to the back column if not already placed there
Special:	(Snot Rocket) This unit sucks up all Poison Puddles from the enemy team. The animation for this should be him inhaling through its nose and all the poison puddles flying from the board into him. He then blasts a cone that deals dmg to the entire enemy team. This attack does a bit of dmg, but the dmg scales based on how many poison puddles it sucked up. For each puddle sucked up this attack also inflicts 1 stack of Poison


Pet:		Viral Phage (Germ Strand) *round*
Type:	 	Aff Attacker
Faction: 	Parts Unknown
Attack type:	Shadow
Defense type:	Shadow
A large virus shaped entity. It inhabits the bodies of its victims, and emerges only when it needs to find a new host. It is incredibly weak, but while inside of a host can grant bonuses
Attack:		Hybrid + Affinity		(Sort of undulates and shoots viral spores out all around him like a nova)
HP:		Very low -
Atk:		Low
Def:		Very low
Aff Def:	Low+
SPC:		Medium
Tier:		D-	*This is simply as a stand alone unit - while inside host they improve considerably*
Passive 1:	(Viral Host) While this viralphage inhabits a host, their HP bar is purple. The host gains 25% max HP, 10% more dmg. Their basic attacks inflict 1 stack of Toxic on the targets. The sprite of the viralphage unit should be made small and orbit around the possessed units head area
Passive 2:	(Viral Outbreak) While not within a host, this units attacks target all enemies and inflict 1 stack of Toxic
Special:	(Incubate) This unit will attempt to enter another host on its side of the field. Doing so grants all the bonuses from before, restores 50% of the missing HP back, and that unit can immediately make an action. If the unit has not acted before this turn during this round, this counts as their turn. If there are no valid hosts, this special instead hurts this viral phage unit for 50% of their remaining HP

Pet:		Viral Phage (Scourge Strand) *purple with spikes*
Type:	 	Aff Attacker
Faction: 	Parts Unknown
Attack type:	Shadow
Defense type:	Shadow
A large virus shaped entity. It inhabits the bodies of its victims, and emerges only when it needs to find a new host. It is incredibly weak, but while inside of a host can grant bonuses
Attack:		Hybrid + Affinity		(Sort of undulates and shoots viral spores out all around him like a nova)
HP:		Very low -
Atk:		Low
Def:		Very low
Aff Def:	Low+
SPC:		Medium
Tier:		D-	*This is simply as a stand alone unit - while inside host they improve considerably*
Passive 1:	(Viral Host) While this viralphage inhabits a host, their HP bar is purple. The host gains 25% max HP, 10% more dmg. This unit will ignore targeting logic for its Basic Attack and ALWAYS target the lowest HP unit on the enemy team (if applicable). The sprite of the viralphage unit should be made small and orbit around the possessed units head area
Passive 2:	(Viral Outbreak) While not within a host, this units attacks target all enemies and inflict 1 stack of Weaken
Special:	(Incubate) This unit will attempt to enter another host on its side of the field. Doing so grants all the bonuses from before, restores 50% of the missing HP back, and that unit can immediately make an action. If the unit has not acted before this turn during this round, this counts as their turn. If there are no valid hosts, this special instead hurts this viral phage unit for 50% of their remaining HP


Pet:		Viral Phage (Pandemic Strand) - *green one*
Type:	 	Aff Attacker
Faction: 	Parts Unknown
Attack type:	Shadow
Defense type:	Shadow
A large virus shaped entity. It inhabits the bodies of its victims, and emerges only when it needs to find a new host. It is incredibly weak, but while inside of a host can grant bonuses
Attack:		Hybrid + Affinity		(Sort of undulates and shoots viral spores out all around him like a nova)
HP:		Very low -
Atk:		Low
Def:		Very low
Aff Def:	Low+
SPC:		Medium
Tier:		D-	*This is simply as a stand alone unit - while inside host they improve considerably*
Passive 1:	(Viral Host) While this viralphage inhabits a host, their HP bar is purple. The host gains 25% max HP, 10% more dmg. When this unit makes a basic attack, any target adjacent to their target should take 50% of the dmg. If the host has an aoe ability, no other unit can suffer dmg from this passive more than once per attack. The sprite of the viralphage unit should be made small and orbit around the possessed units head area
Passive 2:	(Viral Outbreak) While not within a host, this units attacks target all enemies and inflict 1 stack of Weaken
Special:	(Incubate) This unit will attempt to enter another host on its side of the field. Doing so grants all the bonuses from before, restores 50% of the missing HP back, and that unit can immediately make an action. If the unit has not acted before this turn during this round, this counts as their turn. If there are no valid hosts, this special instead hurts this viral phage unit for 50% of their remaining HP

Pet:		Viral Phage (Apocalypse Strand) - *skull with spikes one*
Type:	 	Aff Attacker
Faction: 	Parts Unknown
Attack type:	Shadow
Defense type:	Shadow
A large virus shaped entity. It inhabits the bodies of its victims, and emerges only when it needs to find a new host. It is incredibly weak, but while inside of a host can grant bonuses
Attack:		Hybrid + Affinity		(Sort of undulates and shoots viral spores out all around him like a nova)
HP:		Very low -
Atk:		Low
Def:		Very low
Aff Def:	Low+
SPC:		Medium
Tier:		D-	*This is simply as a stand alone unit - while inside host they improve considerably*
Legendary P:	(Deadly) The unit that knocked this unit out loses HP = 25% max hp. 
Passive 1:	(Viral Host) While this viralphage inhabits a host, their HP bar is purple. The host gains 25% max HP, 10% more dmg. . The sprite of the viralphage unit should be made small and orbit around the possessed units head area
Passive 2:	(Viral Outbreak) While not within a host, this units attacks target all enemies and inflict 1 stack of Weaken
Special:	(Incubate) This unit will attempt to enter another host on its side of the field. Doing so grants all the bonuses from before, restores 50% of the missing HP back, and that unit can immediately make an action. If the unit has not acted before this turn during this round, this counts as their turn. If there are no valid hosts, this special instead hurts this viral phage unit for 50% of their remaining HP

Pet:		Bog Bully	(the purple mire man one)
Type:	 	Healer
Faction: 	Supergrass
Attack type:	Earth
Defense type:	Earth
A much bulkier mire man 
Attack:		Melee + Physical		(walks up and slams)
HP:		Very High
Atk:		Medium+
Def:		Medium+
Aff Def:	Medium+
SPC:		low
Tier:		B-
Passive 1:	(Man of the Mire) At the start of each round regain 5% max HP
Passive 2:	(Toxic Boils) When damaged, has a 25% chance to summon 1 Toxic Cluster bomb in a random unoccupied adjacent space (see the elemental unit for information on that keyword)
Special:	(Toxic Barrage) Summon 1 Toxic Clusterbomb in every adjacent unoccupied space. Then select 1 random enemy unit, and throw all toxic clusterbombs at them. They take dmg and gain toxic stacks as if they "activated" each one mechanically by attacking it. If the Box Bully uses this ability and throws 0 toxic clusterbombs, he gets frustrated and skips his turn



Pet:		Entropy Elemental	(Swamp)	*the sprite of this guy should be scaled way up as he is massive*
Type:	 	Attacker
Faction: 	Supergrass
Attack type:	Shadow
Defense type:	Shadow
A large elemental formed from the shadow chaotic energies of the Void Spheres. Serves as a high tier bruiser unit that no party wants to encounter
Attack:		Melee + Physical	(walks and bashes)
HP:		Very High+
Atk:		High+
Def:		Medium+
Aff Def:	High-
SPC:		Medium+
Tier:		S
Passive 1:	(Chaos) Begins the fight at 100% special gauge, goes first during the very first round, and ofc uses his special
Passive 2:	(Entropy Unleashed) Instead of attacking, has a 1/4 chance during their turn to summon 2 lesser entropy elementals in random spaces on his side of the field. When one of these dies, he gains 1 stack of Energize
Special:	(Entropy Beams) 1 random space is targeted and shot with a green entropy laser beam, dealing dmg to any unit found there. This dmg of course scales off the strength of the caster of this ability. Repeat this 10 times, selecting a random space each time (can select the same space more than once and consecutively)

Pet:		Lesser Entropy Elemental			*in the image of these guys they should be scaled down as they are failry tiny*
Type:	 	Healer
Faction: 	Supergrass
Attack type:	Shadow
Defense type:	Earth
A minor entropy elemental 
Attack:		Range + Affinity	(Shoots a green laser)
HP:		Low
Atk:		Low-
Def:		Low
Aff Def:	Low+
SPC:		Low+
Tier:		D-
Passive 1:	(Elemental Enhancement) Whenever this unit gains 3 heal stacks, he will always target an "Entropy Elemental" if possible. Any healing done to him past his full HP is converted into a shield
Passive 2:	(Entropy Infusion) Upon death, 1 random ally gains HP and 1 stack of Block. Always target an entropy elemental, if possible
Special:	(Entropy Resonance) 1 random space is targeted and shot with a green entropy laser beam, dealing dmg to any unit found there. This dmg of course scales off the strength of the caster of this ability. Repeat this 2 times, selecting a random space each time (can select the same space more than once and consecutively). After this, an Entropy Elemental on the team may immediately make a turn. That turn does not count as their turn this round


Pet:		Poacher (Bruiser) *the axe guy*
Type:	 	Attacker
Faction: 	Outlands
Attack type:	Earth
Defense type:	Earth
A big, dumb, mercenary looting the biomes to make a bit of Delc for himself
Attack:		Melee + Physical		(Walks up and swings)
HP:		High-
Atk:		High
Def:		low
Aff Def:	low
SPC:		low+
Tier:		C-
Passive 1:	(Anger) When damaged by an attack, gain 1 stack of Strength. This ability doesn't activate if this unit already has 1 stack of Str
Passive 2:	(Juggernaut) When knocked out, may immediately make 1 last turn. This is similar to Squash's legendary passive and works similarily. If Squash is on the battlefield, the abilities stack and he gets 2 extra actions
Special:	(Whirlwind) Shift to an unoccupied space on the enemy team and inflict medium dmg to every enemy adjacent. Target logic prioritizes the number of units hit


Pet:		Beast Tamer
Type:	 	Stunner
Faction: 	Outlands
Attack type:	Earth
Defense type:	Earth
A mercensary who captures and tames wild beasts
Attack:		Hybrid + Physical	(dashs forward and whips)
HP:		Medium
Atk:		Medium-
Def:		Medium-
Aff Def:	low+
SPC:		Medium
Tier:		C-
Passive 1:	(Beast Master) Any "beasts" on his team gain 10% more dmg. This can stack with other beast tamers. A beast is anything non-human or sentient
Passive 2:	(Lashes) Attacks inflict 1 Bleed stack
Special:	(Kill Command) Immediately command a random friendly beast to perform 2 Basic Attacks. These Attacks generate SPC for the beast, but it will not use its SPC during this ability. If no friendly beast, the tamer doesn't use his special and simply keeps attacking


Pet:		Rogue Sharpshooter
Type:	 	Attacker
Faction: 	Outlands
Attack type:	Air
Defense type:	Air
A sharpshooting bandit archer
Attack:		Ranged + Physical	(shoots an arrow)
HP:		Medium-
Atk:		Medium+
Def:		low+
Aff Def:	Medium-
SPC:		Medium
Tier:		C-
Passive 1:	(Sharpshooter) Basic Attacks have a 25% chance to inflict double damage
Passive 2:	(Called Shot) Attacks inflict Marked *see the fluffy dog in the pet battling logic*
Special:	(Multi-shot) Make a Basic Attack against two random enemies simulataneously. If only one enemy left, just a single attack is made


Pet:		x
Type:	 	x
Faction: 	Supergrass
Attack type:	x
Defense type:	x
A shapeshifting x
Attack:		x
HP:		x
Atk:		x
Def:		x
Aff Def:	x
SPC:		x
Tier:		x
Passive 1:	x
Passive 2:	xxx
Special:	xxx


Pet:		x
Type:	 	x
Faction: 	Supergrass
Attack type:	x
Defense type:	x
A shapeshifting x
Attack:		x
HP:		x
Atk:		x
Def:		x
Aff Def:	x
SPC:		x
Tier:		x
Passive 1:	x
Passive 2:	xxx
Special:	xxx


Pet:		x
Type:	 	x
Faction: 	Supergrass
Attack type:	x
Defense type:	x
A shapeshifting x
Attack:		x
HP:		x
Atk:		x
Def:		x
Aff Def:	x
SPC:		x
Tier:		x
Passive 1:	x
Passive 2:	xxx
Special:	xxx

***************************************************************

Battles:

Certain enemies should be more present in some levels than others, and won't match up with certain allies. Here are examples:

- The outlander units will not team up with swamp creatures, and will have a team entirely composed of outlanders. However, for each beast tamer, one slot will be reserved for a random Kongan pet from the pet battling mechanic. At levels 1-3, this pet should be B tier or below (so as of this writing no cockatrice/cerb/grouse). The tamer will always start either in front of his pet if its determined to not be bulky, or behind his pet if its bulkier

- Lesser entropy elementals will only team up with an entropy elemental. An entropy elemental never is on a team with beasts, his team will always be 1 entropy ele and then every other slot is lesser eles. He will never roll the "weak" battle type, thus should always have a squad of at least 3

- The biome determines hazards. fights in poison swamp will start with a random amount of poison puddles on players side. The number of puddles is 1dX, where X = level the encounter was encountered on. Toxic swamp is same but with toxic puddles, and bramble thicket the same but with bramble bush adds on enemy team

- Viralphage are not encountered on level 1. On level 2 germ strands can be encountered, and on a hard encounter the scourge strand may appear. They never count towards the number of combantants, and start with a creature from that encounter possessed. They do not possess elementals. Some for example, in a medium encounter with 3 enemies, it can potentially contain viral phage, who will start the fight incubated in random enemies

 - The pandemic viralphage should only be encountered on level 3, and the apocalypse only on hard level 3 battles or on level 4

In general, units should stick to their difficulty levels, but can have variance. Level 2 enemies can show up in level 1, but are considered hard and thus should be rare. Easier enemies can ofc show up in later levels, but a later level army should not be entirely composed of easy units. Use the tier lists to determine difficulties, ignoring the oddities that are viralphages


*****************************************
TREASURE

When a treasure is opened, each card should have a random loot roll, then a second loot roll on the card. The roll can be the same in which the loot is added together. If the first loot roll is nothing, the entire card is nothing. After the chest is opened, a random amount of red and blue orbs fly out of the chest. Red orbs each heal 2% max hp to a random hurt ally, and blue orbs fill 5% of the special gauge to a random ally not on full spc gauge. Each orb targets a random unit so long as they are not going to overcap. The amount of red and blue orbs should each be a roll with somewhat high variance, maybe 1d10 red and 1d10 blue










********************************************************************

We will be performing another beta test. This one should run up till level 3 (so u can play thru level 3 but not go beyond). At the rest stop b/w 3 and 4 thank the player and say the beta is incomplete. There are obviously gaps in this document. Please make a note of the gaps, but ultimately ignore what u cant do. For items, use placeholders, but for units with no kits ignore them (so for example ignore the Vex boss event and the mech mage battle chance). For things like the orbs of the champions tho use recolored versions of the green mote, since that will suffice

I new chest image is provided for treasure. Please scale it less extreme than the last since the last was too huge. Also, make it so when an event has a giant question mark, it must be clicked to reveal the event's effect

We want each unit made to be in the pool for encounters. Even the entropy elemental should, in theory, be able to be encountered, but obviously later if possible.

Thank you for your hard work and i hope this all works smoothly and was communicated well. Obviously many typos have been made so please do your best to interpret and ask questions if you have them
~~~~

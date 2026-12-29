# The friend's guide: Little Guys Redux

Received 29 December 2026, word for word. What the owner decided about it is in `DECISIONS.md`, and that goes first.

~~~~text
New little guys mechanic:

Once a cycle begins, there is a start up screen. The player has every playable hero unit available. They have the same army construction as the pet battle mechanic. Each army has their hero automatically placed onto their army, as well as two randomly selected pets. The heroes are

Virgil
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

Belle - MooMooMilk - Gives advantage when determing taming roll values during the cycle. She gives the player 1 usable Milk item. This item (like all usable items) will be moved to be a small icon in the bottom left. Before a fight, while determining unit position, the player can click the milk to use it. It prompts them to select a unit, in which case it will restore 35% of their max hp, remove all debuffs, and the milk will be gone.

Akiza - Botany - Advantage when determining quantities for flower items obtained during the cycle. She also gives a "Blackthorn" usable item. This item can be used in setup phase, prompting it to select an enemy unit. This unit will begin combat with 1-5 stacks of poison (random)

Averna - Demon Smithing - Advantage when determing the quantity of sigil dust obtained during the cycle. If a sigil is obtained, two rolls are done and the higher is taken. Also grants the Forge Hammer item, which can be used during setup to give a friendly unit +10% to all stats for the duration of the battle

Lady Castalan - Capitalism - Advantage when determining delc rolls for the cycle. Grants the "Bribe Bag" item, which can be used during setup to make an enemy skip their first turn. It is random to determine if it works though. It scales down as the zone increases. On level 1 it has a 100% chance, and the chance decreases by 8% each zone

Jinny Fey - alchemy - Grants a random potion usable item. all are used during setup
Strength - Grant 3 stacks of strength
Protection - Grant 3 blocks
Intuition - Grants +50 special gauge, up to max filled meter
Concealment - This unit cannot be damaged during the very first turn of combat
Cleansing - A unit removes all debuffs, and becomes immune to debuffs and stun counters for this one fight

Angela - Medical Professional - Grants an extra 10% healing at rest stops. When the hero is defeated, they get to keep all their loot and can be taken again next cycle. Grants the usable bandaid item that can be used in setup to heal every ally in the team by 5% of their max hp

Phaethon - Fence - Zone 6 is guaranteed to be the merchant. Grants the smoke bomb item that can be used in setup to flee, and the run is considered over via Return, allowing the player to avoid the fight and keep all their loot

Joyce - Inhuman Resources - grants +1 experience for each battle won. Grants Iternerary which is a usable item that can be used at a rest stop to reveal the next 2 zone rolls (so on the map up top the next two circles will be colored either red=fight, blue=explore, or green=treasure for which they will roll). 

Cherry - Fishing - Ensures that zone 6 is always the fishing hole, and grants +2 fishing attempts and +10 power to a random rod. 


Explore:
*poison = green, toxic = purple*
When a player rolls an explore, what is waiting for them depends on what is rolled in secret. This roll is random and the level determines the possibilities. We will use the following logic:
Zones 1-3: Level 1
Zones 4-6: Level 2
Zones 7-9: Level 3
Zones 10-12: Level 4

Here are the rolls. For each, roll 1dX, where X = number of possibilities listed. If a player encounters multiple explore rolls on the same level, then they cannot get the same result, so remove that from the pool
Level 1:***************************************************************************************************************************************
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

Sap Sipper Pet - A long sap sipper awaits. It has a different coloration and is full healed. The player sets up as if this is a fight and fights the spa sipper. When (if) it is defeated, it runs away, and the player gains 1d10 points towards taming it. A progress bar is displayed out of 50. This bar persists across runs

Poison Poppy - A poison poppy plant is waiting. It is accompanies by a poison bog plant, which again procs its ability per the earlier description. Afterwards, the player is given 1 poison poppy loot

Bramble Bush - A bramble bush plant is waiting. It is accompanied by 1-6 random bramble plants, and per the earlier description they attack. Afterwards, the player gets the bramble bush loot

Tox Spewer - A tox spewer awaits. It is accompanies by a toxic plant which per the earlier description shoots 3 squares and then the player is given a tox spewer loot

****In the future, for any "Event" rolls, they enemy team has a single taken in the center square as the player rolls up. Once the player army is set up the effect then appears it large text, and waits for the player to hit a confirm button so they can read it. If at any point during an event the players hero dies, the run is over******

Friendly Sentinel - A friendly sentinel appears who grants a random item
- Healing herbs - usable to regain 30% hp to a unit during setup and remove all toxic and poison stacks
- Cure plant - usable to remove all toxic poison and make unit immune to those debuffs for 1 battle
- Map - Usable at camp to reveal the next zone roll (red/blue/green)
- Spear - Usable to grant a unit +10% dmg for a fight
- Poison Arrow - usable to lower the stats of an enemy by 15% for the fight

Level 2:***************************************************************************************************************************************

Poison Bog - Have a poison plant in a random square on the enemy side. Once the player is in position, it does moderate dmg in the row it is in, and inflicts 1-4 poison stacks to each target hit. For the purposes of this effect, and effects like it via explore, "start of combat" effects from units never activate. The dmg from this plant should scale higher the higher the level it was encountered

Toxic Swamp - Have a toxic plant waiting in a random square on enemy side. Once player in position, it selects 3 random squares on player side and shoots a purple toxic sludgeball. Everyone hit takes moderate dmg and gains 1-2 stacks of "toxic". The dmg from this plant should scale higher the higher the level it was encountered

Brambles - The enemy team has a random amount of brambles (1-6). Once the player is set up, the brambles all take a turn, attacking a random player unit. This is not considered a battle for start of battle effects, if any. After they all attack, the event is done. The dmg from this plant should scale higher the higher the level it was encountered

Merchant - A merchant awaits the player. They offer a trade deal with the stipulations laid out in the earlier documents from the previous build of the mechanic

Poison Poppy - A poison poppy plant is waiting. It is accompanies by a poison bog plant, which again procs its ability per the earlier description. Afterwards, the player is given 1 poison poppy loot

Bramble Bush - A bramble bush plant is waiting. It is accompanied by 1-6 random bramble plants, and per the earlier description they attack. Afterwards, the player gets the bramble bush loot

Tox Spewer - A tox spewer awaits. It is accompanies by a toxic plant which per the earlier description shoots 3 squares and then the player is given a tox spewer loot


R and R - Have a campfire waiting for the player, which restores a bit of hp to each party member. This hp scales up the higher level it is encountered

Immunity Plant - Event - the player is prompted to select a party member. That party member is immune to toxic and poison for the remainder of the run, and takes 0 dmg from the various plant based events in this zone

Left Supplies - Player gains 1-4 random treasure cards taken from level 2 or 1 (each card rolls randomly 50/50)

Sigil Dust - Event - The player gains 1d40 sigil dust. A prompt appears that says "take" and "leave alone". If they take, there is a 25% chance they are attached by a Mech Mage (more on that later)

Fishing Hole - Have a lake waiting for the player (poison lake). The player proceeds to play the fishing minigame 4 times

Poison Berries - Event - The entire player team gets a debuff that lowers all stats by 10% until cleansed. It also inflicts a minor amount of dmg to each unit

Lost in the woods - Event - a random pet (not the hero) fades away, having got lost in the swamp

Wandering buddy - A wandering buddy awaits the player. Select a level 1 monster randomly amongst the following list
- Corpseflower
- Swamp Dragon
- Bog Bug
It joins the players army, and accompanies them until defeated.

Friendly Sentinel - A friendly sentinel appears who grants a random item
- Healing herbs - usable to regain 30% hp to a unit during setup and remove all toxic and poison stacks
- Cure plant - usable to remove all toxic poison and make unit immune to those debuffs for 1 battle
- Map - Usable at camp to reveal the next zone roll (red/blue/green)
- Spear - Usable to grant a unit +10% dmg for a fight
- Poison Arrow - usable to lower the stats of an enemy by 15% for the fight


Combat***************************************************************************************************************************************************************
For the purposes of combat, we again will use the logic
Zones 1-3: Level 1
Zones 4-6: Level 2
Zones 7-9: Level 3
Zones 10-12: Level 4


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
Passive 2:	(Corpse Plant) When an ally dies, move to their now unoccupied space and gain 5 stacks of ingrain. Ingrain heals a fairly moderate amount of HP at the end of each round, then decreases stacks by 1. If multiple corpse flowers on a team, the one with lowest % hp will use this ability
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
Passive 1:	(Swamp Sipper) Each turn has a 33% chance to Sip Swamp, gaining 1 stack of Swamp Sipper. Each stack increases the dmg of his next basic attack by 150% and increases the amount of poison stacks it adds by 150% as well
Passive 2:	(Poison Glob Shot) Each turn, before attacking, will shift to a space "covered" by a melee defender, if available. If multiple, chooses randomly. He then attacks. His attacks add 1-2 poison stacks to the target
Special:	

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
Passive 1:	(Man of the Mire) At the start of each round regain a moderate amount of HP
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
Passive 2:	(Paralyzed PRey) When an enemy unit becomes stunned, it immediately makes an attack on them (shoots toxic spray). This attack does a bit of dmg and inflicts a random amount (1-4 prob) of toxic stacks on the target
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


Pet:		xxxx
Type:	 	xxx
Faction: 	Supergrass
Attack type:	xxx
Defense type:	xx
xxx
Attack:		xx		xx
HP:		Mxx
Atk:		x
Def:		x
Aff Def:	xx
SPC:		xx
Tier:		Cxx
Passive 1:	xxx
Passive 2:	xxx
Special:	xxx




*****************************************
We will obviously add more, but for now, we want a test run. This test run can only go up to level 2. If they rest after level 2, it comments that this is a beta and that more is coming, then it waits for confirmation and ends the run. In the test build, please create a set of easy/medium/hard teams. Ideally, for each level, there should be 10 different easy teams, 5 medium, and 3 hard teams. This might change more in future versions. Try to build the beta with what we have here and dont interpolate anything u dont have to. We want to test that this stuff is working, and not have to correct a lot of mechanics we didn't design. For the treasure rolls, use the exact treasure rolls that the other adventure mechanic used. Eliminate the possibility of taking dmg on treasure, and simply combine all level 1 treasures into level 1 treasure roll here, and combine all level 2 treasures to level 2 treasure here.
~~~~

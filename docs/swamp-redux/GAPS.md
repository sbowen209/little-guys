# Gaps in the friend's guide, the version of the night of 30 December 2026

The friend: "Please make a note of the gaps, but ultimately ignore what u cant do." This is that note, for him: what is missing, what we made up in its place so that the two of you can change it, and where he says two things.

## Questions for the friend
1. **Answered on 31 December:** End Times "gains 1 stack of a buff granting 2% stats whenever a unit dies, on either side". Built. Ours: only End Times itself gains it, grubs count, and those it squashes do not, because they "are not counted as KOed".
2. **What do the upgrades of the supports do, and what are they called?** The page is there, with ten circles for each of them that you switch on and off. All are blank, and they change nothing.
3. **What does the Sphinx give when her bar is full?** It stops at 50 and says "She trusts you". Nothing else happens ("that's on our end").
4. **How do a tame Hydra and a tame Wurm fit into an army?** Each needs two squares, and an army is put together square by square. They are on the Taming page once they are tame, and cannot be sent along yet.
5. **What does the Corpse Garden leave behind?** He names the Hydra and the Wurm for the golden skull. Here the Corpse Garden leaves one too.
6. **Is there a picture of the Mech Mage and of the Temple?** See below for what stands there now.
7. **The Detour: "20/80" the third time.** Is that 80% to get out (built), or 80% to go round again?
8. **Do Poison Berries still hurt a little?** Your new text leaves that out, so they do not.
9. **Can a thorn stick to Renekton?** He is immune to debuffs, so it does not. The berries do stick to him.

## Pictures that are missing
- **The Mech Mage**: a question mark stands there, for the Sigil and for the one who sits beside Sigil Dust.
- **Wasplings** are the Willow Wasp at about 40%, as he said.
- **The Temple**: the gate and the two fire bearers are his own, from his Roll20 map of the farm.
- **Everybody who can be tamed** is the usual picture in other colours, as he said.
- **Healthy Herb and Pricklethorn** still have any plant picture.
- Without a unit yet: the antler slime. The man with the grey beard is the Beast Master since 31 December.

## Made up, because he said "use your imagination"
Everything here can be changed: a name, what it does, how strong it is, or the whole thing. How strong one is goes by the level of the zone, and now and then it is one step weaker or stronger. All of it is in `src/Redux/data/things.js`.

### Eight things to use before a fight
| | Small | Normal | Fine | Grand |
|---|---|---|---|---|
| **War Drum**: all of yours start with so much Strength | 1 | 2 | 3 | 4 |
| **Iron Bark**: a shield for one of yours, of its full health | 15% | 25% | 35% | 50% |
| **Thunder Jar**: an enemy starts with so much Paralyze | 1 | 2 | 3 | 4 |
| **Fire Jar**: an enemy starts with so much Burn | 2 | 3 | 4 | 6 |
| **Honey Cake**: one of yours has more of every stat for the rest of the run | 2% | 4% | 6% | 10% |
| **Smelling Salts**: clears all debuffs of all of yours, and heals them | 5% | 8% | 11% | 15% |
| **Spark Bottle**: special charge for all of yours | 10 | 20 | 30 | 45 |
| **Cloak of Fog**: one of yours starts with so much Concealment | 1 | 1 | 2 | 3 |

### Eight emblems
| | Small | Normal | Fine | Grand |
|---|---|---|---|---|
| **Lion**: more damage | 3% | 5% | 7% | 10% |
| **Oak**: more of both defences | 4% | 6% | 9% | 12% |
| **Hourglass**: more special charge as a fight starts | 10 | 15 | 20 | 30 |
| **Briar**: whoever hits one of yours up close loses so much of their full health | 2% | 3% | 4% | 6% |
| **Leech**: a basic attack heals whoever makes it, of the damage | 4% | 6% | 8% | 12% |
| **Moss**: all of yours heal so much at the end of a round | 1% | 1.5% | 2% | 3% |
| **Wall**: Block for all of yours as a fight starts | 1 | 1 | 2 | 3 |
| **Clover**: chance that a basic attack does double damage | 4% | 6% | 8% | 12% |

**The Mech Mage's emblem** is his idea and our number: 35 of 100 finds in a chest are Sigil Dust with it.

### Numbers he left to us
- **All stats of the creatures**, by his words and for the tiers he gave them, on the scale of the pets of Konga: `BALANCE.md`, with how often an army beats each boss, and the four places where a number was hard to fit to what he wrote.
- **How often things come**: the pity timers, poachers with a cage (12 in 100, and 12 more every time there was none), Viralphages, and teams that are all insects or all lizards (60 in 100).
- **The Sphinx's Body**: the arrow takes 0.55 seconds from one end to the other (0.8 until 2 January 2027), and the red part is 6% of the bar.

## Where the guide says two things
| | One place | The other | Built |
|---|---|---|---|
| R and R | a campfire, twice, with different numbers | med kits (his list of 2 January 2027) | The med kits |
| Poison Bog, Toxic Swamp | one plant | one for each level (the same list) | One for each level, and one on a detour |
| "Cannot be cleared in any way" | Pricklethorn and Poison Berries, in the same list | until cleansed (the guide) | In no way |
| Friendly Sentinel | weaker things | better things | The weaker ones on level 1, the better ones from level 2 |
| Puddles and Brambles in a fight | as many as the level | 1dX, X is the level | 1dX, "so, there will always be one" |
| Points to tame somebody | 50 for each animal | 25, 30, 50 and 100 by tier ("as law") | By tier |
| Infestation, when it is cleansed | nothing hatches | one Waspling for each stack (his notes of 31 December, "I know this contradicts what i said in the document") | As in his notes |
| The Hydra's basic attack | a row | a column (his notes: "Document had typo originally") | A column |
| Those who stand beside what Vex hunts | she "holds off its minions" | "still given armies" | They have their armies, and she says that she holds off the rest |
| "Lost" | "cannot be rolled on level 1" | in zones 2 and 3, not in zone 1 (the owner) | As the owner decided |
| An army | two random pets for each hero | one, who is the Ace (the owner) | As the owner decided |

## Not done, on purpose
- **Poison, Toxic and Burn by full health in the pet battles too.** The owner said not to touch the farm pets or any pet of the Squad Battler, so it is only so in the Redux.
- **What the wheel of the Temple brings.** It only says where it stopped ("we will deal with the winnings on our end").
- **Biomes other than the swamp.**
- **The tier list** has no marks for the newest units: the owner does not want it measured now.

# The friend's second list

Written 29 December 2026. After playing the redesign the friend wrote his notes again. The first half is the list the redesign was built from, word for word the same (`REDESIGN.md`, part 2). The second half, "After update", is new.
**All of it is built, with tests, and online since the same day.** Where this differs from `REDESIGN.md`, `PLAN.md` or the sheet, this goes first. The new numbers are also in `RULES.md`, in the parts Allies, Sigils, Fishing, Levels and EXP, and Trader.

1. The notes, word for word
2. How each point came out
3. What I chose, and what has been confirmed since
4. Questions for him

## 1. The notes, word for word

> When spinning the power wheel in combat, the numbers jumping around and the glowing frame of the circle of jumping around too iridically. Instead, spin the glowing frame of the circle around the circumference of the circule smoothly. Don't ever "slow down", just stop when it stops. While spinning, do not display any numbers iniside the circle. Only display the number once the roll is cast. In dramatic moments, always lock in the monsters roll before the player, as the players roll is more suspenseful
>
> When shiva is defeated in combat, there should be a bit more animation. Give her an aura similar to goku going kaio-ken x4. The aura is for the transformation and doesn't need to persist after transformation
>
> when you "zoom in" on the zones 1 and 3, they are offcenter- showing parts of the center zone. In theory the zones should always be centered after zoomin. For the stuff you would see in the margin, just show a thicket of tree doodads
>
> When at the next cycle, you cross out ppl who were knocked out. This is good, and mechanically sound, but please include an option where we can "un-knockout" this party member, allowing them to go on the cycle if the story allows
>
>
> Balance changes to the supports:
> Belle - MooMooMilk - Whenever exploring in the middle column of zones, regain 1 HP (if not full health). Display a Zelda oot style milk bottle being drained. This ability is used each time it procs
>
> Akiza - Advantage on all flower rolls
>
> Averna - Advantage on Sigil rolls. Consult the little guys 4.0 document for the sigils. Roll 1d20
> 1-2: El
> 3-4: Eld
> 5-6: Tir
> 7-8: Nef
> 9-10: Eth
> 11: Ith
> 12: Tal
> 13: Ral
> 14: Ort
> 15: Thul
> 16: Amn
> 17: Sol
> 18: Shael
> 19-20: Roll another 1d20
> 1-2: Dol
> 3: Hel
> 4: Io
> 5: Lum
> 6: Ko
> 7: Fal
> 8: Lem
> 9: Pul
> 10: Um
> 11: Mal
> 12: Ist
> 13: Gul
> 14: Vex
> 15: Ohm
> 16: Lo
> 17: Sur
> 18: Ber
> 19: Jah
> 20: Cham
>
> Lady Castalan: Gain advantage on delc rolls
>
> Explorer: Remove them from the game
>
> For the tornado werewolfs whirlwind ability, dont have the roulette animation. Show the 3 rolls middle of the screen, then animate a gust of wind blowing throw them, and have the ones that roll clear (you roll behind the scenes) flip around and become clear (like a coin turning over)
>
> Marinska's bloodsteal 1/4 passive can overcap her healing, so make sure she rolls it even when she is full hp
>
> For the trader event, have the trader come up as a big image, and make it clear from the ui what he's offering. Mechanically, have him identify a stack of items randomly in the players collected inventory. Roll a different set of treasure, and have him offer a trade. Calculate the quantity of what he offers based on how big the stack of the players item was relatively to how easy/hard it is to get that item, and offer them a "better" deal for a different item. For example, let's say they have 7 blue flowers. On level 1, a blue flower roll is 5.5 expected value. On level 2 its 10.5. So he identifies the player has about a level 1.5 blue flower roll. So the trader rolls a new treasure behind the scenes randomly. Let's say he rolls "Delc". He should offer an amount of delc - level 1.5 + 0.5. So, basically offer ~50 delc (add slightly variance up or down randomly). If the player has no stack of tradeable items (i.e. items that can be found as treasure), he feels bad and gifts the player a random level 1 treasure associated with the zone type the player encountered him in
>
> Have the trader, on rare occasions, offer equal level + 1.0 instead of 0.5, and on very rare occasions offer 1.5 instead of 0.5. Use different spirtes for these three different traders. I imagine their probabilieis are: 60% basic, 30% advance, 10% rare
>
> when the map is zoomed out for deciding to go deeper, etc. the left side is mostly unused. Along the left side can you display all the pets that can be tamed, their progress next to them, and their level+zone of finding them next to them too please?
>
> Let's talk fishing. There are 8 fish. You can find the swamp fish images and stats in the little guys 4.0 folder. You should, if you can, use those images. The player has a rod that rolls 5 dice. Currently, they are
> 1d13
> 1d45
> 1d66
> 1d101
> 1d101
>
> The fish has a pool of dice as well. Display the fish above, the player below, and their dice inbetween them on their sides. Randomly product the numbers without any big roll animation or cycling. Instead, display X empty circles for each, X = their amount of dice. Both go at same time. From left to right their empty circle enlarges slightly and the number reveals itself, then swells back down to normal size. Go through all dice fairly quickly. Then rearrange the players dice to beat as many of the corresponding fish dice as possible. Ties go to player. After rearranging the players dice to be optimized, left to right for each fish dice beat darken the circle in red and the fish takes a dmg. For each one the fish wins, have it glow blue and the fish loses a break. The 3 break for the fish should be displayed above its head under it's HP. If HP reaches 0, the fish is caught. If break = 0, the fish escapes. If both happen on same cast, the fish escapes. Resolve all dice in a cast before reaching a decision on what happens. When the player triggers fishing, they should fish 4 times, potentially getting the same fish back-to-back multiple times. There are different lures the player can select. When fishing, show their lures and have them select. The same lure choice must be used for all casts so only show at start. Rght now the only lure is the "Seres Sapphire", preventing the same fish from being encountered twice in a row.
>
> when choosing which fish to encounter, enlarge an image of a ponds surface. For the swamp, have it be green poisonoue bubbling water. Have some ripples, getting more intense, before the fish "jumps out", displaying its name, then transition to the fishing screen.
>
> Once a fish is caught, roll to see if its male or female. Track these catches separately (different genders matter)
>
> the characters rn are different levels. They are
> Marinska - 4
> Virgil - 9
> TW - 5
> Croc - 5
> Shiva - 5
>
> When a character levels up, they gain 1d10 power permanently. The exp cost to level up should be 50. This is consistent and shouldn't increase for now.
>
> On the lobby screen, there should be a way to see the past cycles. This information should show the list of each character, and their winnings. You have this now, but it cannot go back and look at previous cycles. There should also be an option to see the total treasure each character has accumulated over all of the cycles
>
>
> I will attach 3 images to use for battle backdrops for the three different zones
>
> A full clear should give 1 EXP per level - so a full clear on level 2 would give 2 exp, for example. A fight gives 1 exp per level of the opponent. so a fight on level 3 would reward 3 exp. If an event causes u to fight like a level 2 opponent, then its 2 exp, regardless of what level you fought said opponent. Gained exp should be tracked in the bottom left with the other rewards. It should always be the first displayed, even if its currently at 0 exp. It cannot be lost when being defeated

## 2. How each point came out

| Point | How it is now | Where |
|---|---|---|
| The power wheel | One light goes round the ring, always as fast (one turn in 0.9 seconds), until it stops. No number is there before that. In a dramatic moment (your last Heart) the enemy's stops first | `ui/War.jsx`, `ui/scenes.js` |
| Shiva's second life | An aura of red flames along her outline, in four bursts, then she turns red, and it goes out. 5 seconds | `ui/stage/arena.js`, `AURA` in `shaders.js` |
| Zones off-centre | The camera looks at the middle of the zone. Where the other zones are there are only his trees, which come as you dive in | `restIn` and `thicket` in `ui/stage/layout.js` |
| Un-knockout | A button beside whoever is crossed out, on the front page and in the list of the cycle | `pardon` in `rules/book.js` |
| Belle | A Heart at every Explore in the middle column, the Fishing Hole included, if one is missing. A bottle of milk is emptied | `rules/events.js`, `Milk` in `ui/Show.jsx` |
| Akiza, Averna, Lady Castalan | Every amount of Flowers, Sigil Dust or Delc is rolled twice, and the higher counts. Which Sigil it is as well | `data/allies.js` |
| Sigils | They have names now, by his two tables | `data/sigils.js` |
| The Explorer | Out of the game. Whoever had that support in a climb gets another one | `save/mend.js` |
| Whirlwind | The three lie there, a gust goes through them, and those that are done turn over like coins | `Whirl` in `ui/Show.jsx` |
| Marinska | She drinks also when nothing is missing, past her full number | `rules/fight.js` |
| The trader | Three of them, large, with "You give" and "You get". What things are worth is one table | `data/traders.js`, `ui/Trader.jsx` |
| Pets | Down the left of the whole map: picture, points, level and zone. On a phone under a button with a paw | `ui/Taming.jsx` |
| Fishing | A lure first, then four fish, each cast as he describes it. A tie is yours, and a fish without HP and without Breaks gets away | `rules/fishing.js`, `ui/casting.js`, `ui/Fishing.jsx` |
| The pond | Green, bubbling, with rings that grow until the fish jumps out and has its name | `POND` in `shaders.js`, `Pond` in `ui/Fishing.jsx` |
| Male or female | Four tokens, two of each. They are counted apart everywhere | `sexWheel` in `ui/wheels.js` |
| Levels | Shiva is at 5 now. A level costs 50 EXP and brings 1d10 Power, always | `data/heroes.js` |
| Past cycles | "Cycles and loot" on the front page: this cycle, every one before it, and totals per hero | `ui/Cycle.jsx` |
| Backdrops | His three pictures, for the three kinds of zones. Only water and smoke in them move | `ui/stage/arena.js`, `tools/fight_art.py` |
| EXP | 1 for each level of whoever you beat, 1 for each level of a full clear. First in the bottom left, also at 0, and never lost | `winOver` in `rules/events.js`, `clearZone` in `rules/run.js` |

His own pictures of the eight fish are in the game, as he asked, in place of the stand-ins.

## 3. What I chose, and what has been confirmed since

Only what says **Confirmed** is. The rest is still mine.

**Supports**
- The new line of Akiza, Averna and Castalan takes the place of all they could do before. So "once, a Treasure can be Flowers" and the like are gone.
- **Confirmed (29 December 2026):** for Averna, Sigil Dust counts as a Sigil roll too.
- Belle's milk comes after the zone's own Rest and Relaxation.

**The trader**
- **Confirmed (29 December 2026):** the trader of these notes is the only one there is. His old offers (swapping one for one, a Treasure for 50 Delc) are gone for good.
- One trade each. Whoever says no can go back to him on the same level, and the offer is still the same.
- What counts as "level 1.5" is counted exactly: 7 Blue Flowers are level 1.3, and half a level more of Delc is about 46.
- The little more or less is up to 10%. It never makes his offer worth less than your stack.
- EXP is not traded. Seeds and the rarer Flowers have no die on the lower levels, so their worth there is a guess that follows the other things.
- The gift is never poison or nothing.
- The three pictures are of his own characters: the red panda, the badger with the axe, the old tortoise.

**Fishing**
- "No lure" can be chosen too: with it the same fish can come twice in a row.
- The Maiev Bramblelure is the second lure, for whoever has put it together at the Fishing Hole.
- What each fish does (its passive in the sheet) still counts.
- The first cast for every fish has a button. The others go on by themselves.
- Cherry's two more fish come on top: six.
- How often each is caught: Guppy 64%, Grooper 43%, Trout 39%, Puffer 70%, Balloonfish 46%, S. Balloonfish 21%, Koi 5%. The Bramble Terror loses about 5 of its 20 HP at every visit.

**EXP and levels**
- EXP is no part of the haul any more. So nothing can double, hide or lose it, also not a Catastrophe or Shiva's pride.
- A fight that a badge wins for you gives EXP as well.
- The sheet has Power for Shiva at level 6 and 7. She rolls 1d10 for them again.
- A book from before goes on: Shiva goes back two levels there, once, and keeps what she has learned since.

**The rest**
- When it is not about your last Heart, your roll still stops first.
- In past cycles from before today there is no row for each hero, because the game did not keep them. It shows who climbed, and what came home altogether.
- The painted cave is no longer used. It is in git, before this change.

## 4. Questions for him

Two are answered, both with yes: no more Treasures for 50 Delc, and Averna counts for Sigil Dust. One is left:

- Three of the eight fish pictures (Bramble Balloonfish, S. Bramble Balloonfish, Bramble Terror) look like official art from another game. They are used as he asked, and online after the owner's yes. Does he have others he would rather use?

# Swamp Redux: decisions

A beta of the big overhaul: a hero leads an army of farm pets along a path of 12 zones, and fights go as in the Squad Battler. For the owner and their friend to test and change.
`GUIDE.md` is the friend's guide, word for word, since 31 December 2026 his third version. This file goes first where they differ. What is missing in his guide is in `GAPS.md`. What the owner says after playing is in `NOTES.md`. **"Mine" means Claude's reading or number, and nobody has confirmed it.**

The owner's rule: **make up no mechanics. Ask before the design stage.**

## The Entropy Elemental takes two squares, and Garou has less defence (2 January 2027, later)
Word for word, with what it does to the fights, in `NOTES.md`. It goes before anything older in these files, and before the guide.
- **The Entropy Elemental stands in two squares, one above the other**, like the Hydra ("large 2x1" in the guide). So does Decay, who has the same kit.
- **The first and the last of its ten beams go for a square with somebody in it** (`sureEnds` on the special). The Lesser one's two beams are as before.
- **It has more health** ("Yes, more Health", the owner; the numbers are mine): 730 as a pet and not 645, and 1.4 times that where you meet it and not 1.25. So 1022 and not 806 before its level. The Vile Wurm still has the most, 735 and 1213.
- **Garou has 92 / 78 defence**, and no longer 112 / 98.
- **It went online on 2 January 2027** ("Put it live"), from commit a88e852.

## The friend's list of events, and the Emblem of the Void (2 January 2027)
Word for word, with what is ours in it and what he still has to say, in `NOTES.md`. It goes before anything older in these files, and before the guide.
- **Nothing clears a Pricklethorn or Poison Berries**, for the rest of the run. In `statuses.js` that is `lasting` (no cleanse) and `forever` (also on whoever gets up again).
- **R and R is no campfire any more**, but 2 to 4 med kits for pets. So honey only wears off at a Rest.
- **Plants come one for each level**, a curse puts two of them where a treasure would be, and a good omen is an emblem that brings one more chest.
- **The Void Level is an emblem behind the enemies** in every fight, with the level on it (the owner), and the fight takes the extra levels from it: `theirEmblems` in `rules/run.js`.
- **`made` in `rules/book.js` is 3**, because a page from before cannot read a run with a Med Kit or an Emblem of Plenty in it. Nobody's levels are set back by that. The old page at `/little-guys/redux/` reads the same canon save and was not built anew, so once the new page has written to that save, the old one says that it is out of date.
- **It went online on 2 January 2027** ("Put it live"), from commit b3be42f. The friend's three answers are still to come (`GAPS.md`, questions 7 to 9).

## Remielle washes one debuff (1 January 2027, later that evening)
Word for word in `NOTES.md`, and how it works now in `HEROES.md`. It goes before anything older in these files.
- **Head Maid takes one kind of debuff off a turn, with all its stacks**, and a pet next to her goes before herself.
- **She has 160 Attack for it, and no longer 140** ("increase her dmg slightly to make up for it", the owner, 2 January 2027; the number is mine). What it does is in `HEROES.md`. Online since 2 January 2027 ("Put it live").
- **Syrup is immune to Poison only, and Toxic sticks** (the owner, once more). It was looked at again, and it was like that already, so nothing changed.
- **It went online on 2 January 2027** ("Put it to the live site").

## The Void Level (1 January 2027, in the evening)
Word for word, with what is ours in it, in `NOTES.md`. It goes before anything older in these files.
- **The Void Level is one for every run that has come all the way to the Temple**, whoever it was, in any cycle, and for everybody. Clears from before count (asked), so the canon save began at 1, with Marinska's of cycle 4.
- **For each level a random enemy is a level higher**, drawn as the fight starts, and the same one can be drawn again. It glows, so that you see who it is. And a few fights fewer are easy.
- **From level 1 on** there is a fight in zone 6 if there was none in zones 1 to 5, unless an event or a support has decided about it. **From 2** the boss has 5% more of every stat, and **from 4** 10%. **From 3** every easy, medium and hard fight has one more enemy, **but not the boss fight** (asked). **From 5** your buffs, honey **and shields** are gone after every fight (asked).
- **At every campfire all honey is gone**, at any Void Level.
- It is `src/Redux/data/void.js`, `voidLevelOf` in `rules/book.js`, and `voids` in `simulate.js`. Tests: `void.test.mjs`. A next biome needs a count of its own: today every clear is one of the Swamp.
- **It went online on 1 January 2027** ("push them live"), with the six smaller things of that evening.

## Remielle, champions and Fish Sticks (1 January 2027)
Word for word, with what is ours in them, in `NOTES.md`. They go before anything older in these files.
- **Remielle's ghosts shield her for half of what they do**, 100 at most, and that shield is gone when the fight is over. She has a little more Attack: `HEROES.md`.
- **Several champion events before a fight are all in that one fight**: an Ace for each of them, and every one has its own orb (asked). They no longer wait in line for one fight each.
- **Fish Sticks and Shiva are never on the same team**, now also in a free battle, here and in Pet Battling. It is `isApart` in `src/SquadBattler/rules/builder.js`, for both games.
- **It went online on 1 January 2027** ("push to live site when you're done").

## The title screen (1 January 2027)
- **Calm, with one thing to press** (the owner: the page before was "too busy and not well thought out"). The five under their tree, the name, "Begin cycle", and three small ways on: Free battle, Go fishing, The Farm. Whatever is new goes to The Farm or one of its pages, not on the title.
- **On the title the five are one group**: Marinska at the back and higher than the others, for her wings, and Remielle and Shiva further in (the owner). The order from left to right below is only for where you choose who sets out.
- **The Farm, with Belle as its picture** (the owner), has everything that is not a game of its own. Its pages are in `src/Redux/data/pages.js`.
- **Pressing the heroes makes the order**: whoever is taken along again sets out last (the owner saw it in the mockup). It is `choose` in `rules/book.js`.
- The code is `src/Redux/ui/Title.jsx` and `title.css`, and the pictures come from `tools/title_art.py`. What is ours in it: `NOTES.md`.
- **It went online on 1 January 2027** ("put it live when u done").

## The Sphinx (31 December 2026, after the canon save)
- **Her Mind gives 10% more special charge**, not 5%, and **her hourglass is only over after a minute**, so that somebody can also press too late (the owner). They go before the guide. Online since the same night.

## The canon save (31 December 2026, after that)
- **One save that the owner and their friend share, and that is canon** (the owner). It begins as the owner's own game, with the first cycle in it. Any other device is warned before it opens it. What is ours in it: `NOTES.md`.
- **Never lose a cycle.** A device's own game is under its old keys, and nothing about the canon save writes to them. The database refuses whoever is behind, and keeps older copies (`supabase/README.md`, with how to bring one back).
- **It went online on 31 December 2026** ("Put it live"). The database was made ready first. The canon save is empty until the owner presses "Make it canon" on the computer with the first cycle.
- The rules are `src/Redux/save/canon.js`, what a browser keeps is `save/device.js`, and the pages are `ui/Canon.jsx` with `ui/useCanon.js`. Tests: `canon.test.mjs`.
- **Whoever changes what is in a book or a run**: a page that is still open from before must not write over it. Raise `made` in `rules/book.js` when an old page could not read the new book.

## The night of 31 December 2026
Word for word, with what is ours in them, in `NOTES.md`. They go before anything older in these files.
- **The game and its heroes are called Dark Stalkers**, not Little Guys, and their emblem is the white and gold tree (`roll20-art.local/guild-hall/logo`).
- **Remielle** has 600 Health and "ridic high defenses". **Sorrow is two ghosts at her side** now, and no arm that keeps attacks off. She still comes down below 100 health (asked).
- **Nobody is lost to a Mire Man any more** when he is the last of his side: a hero loses 25% and keeps at least 1, a pet has 1 left, and the run goes on.
- **An item on the hook takes the place of a fish.**
- **Turns come in a random order**, whichever side anybody is on. Only in the swamp (mine).
- **Any pet can be kept at home for a cycle.** One that was drawn for a hero is replaced by another random one (asked).
- **What is at home and everybody's EXP can be changed by hand** at the camp.
- **Every hero begins at level 5**, Marinska too, and everybody's heroes were set back to that once (31 December 2026). A next reset is `made` in `rules/book.js`, one higher.
- **With a hero who sits out one random pet of their squad does too**, and no longer both that were drawn for them.
- **It went online on 31 December 2026** ("then put it live").

## The friend's notes of 31 December 2026, later that day
Word for word, with what is ours in them, in `NOTES.md`. They go before anything older in these files.
- **Every hero starts with two random pets who stay with them, and nobody on your side is an Ace in a run** (the owner). Enemies still have theirs, and a free battle has one on both sides. Whoever is defeated sat the next cycle out together with those two; since that night it is one of their squad, at random.
- **Fish Sticks never goes with Shiva**: not drawn for her, and not to be put in her army.
- **Champions have the orb of their element going round their head**, as a Viralphage does, and no aura.
- **The four bosses are only met in zone 12** or in an event of their own, never in a zone on the way.
- **The Hydra, the Garden and the Wurm are not balanced on purpose**: "they should have ridiculous dmg".
- **A fishing hole has 3 fish**, 6 with Cherry. In the Swamp that is online there are still 4.
- **EXP of a fight is for everybody who went into it**, also when they fell.
- **What starts a round starts in a random order**, unless it has to be first or last by design.
- **It went online the same day** ("push all this live when you're done").

## What everybody did (31 December 2026, in the evening)
- **Damage, healing, damage taken, KOs and boss kills are kept for every run** (the owner). The rules are `src/Redux/rules/tally.js` and the pages `ui/Tally.jsx`. It only reads fights that are over, so nothing goes by it. What is ours in it: `NOTES.md`.
- **It is kept in the row of each run in the book**, in the browser like everything else, and "Records" adds the rows up. Nothing is written down twice.

## The balance pass of 31 December 2026
- **Every swamp pet is on the scale of the pets of Konga**, by the friend's words and tiers, "so that these pets will be able to play against each other". What came of it, all numbers and what is not confirmed: `BALANCE.md`. It goes before older numbers in these files.
- **Do not change the pets of Konga or the farm pets** (the owner, once more).
- **Syrup cannot be poisoned** (the owner, the same day): a core passive, so no card shows it, and Toxic still sticks. It is the only change to a farm pet, counts in the Squad Battler too, and was not measured on purpose.
- **Those you fight to tame cannot be stunned in that fight only.** Once it is a pet it can be, like anybody (the owner). It was built like that already.

## Where the game and the guide differed: the answers (31 December 2026, after the review)
- **The Bog Bug** moves behind any unit it can, not only a melee one.
- **Sigils and runes are the same thing**, called Sigils, with the rune stone for a picture, and counted in one place since 2 January 2027 (`docs/darkstalkers/PLAN.md`).
- **Every monster can appear at higher levels than the one it first appears on.**
- **Fast Acting Venom** ticks only after basic attacks. **Entropy Beams** fire 10 times. A lone creature to tame or a Mimic keeps the buff of an Ace.
- **The emblems of the Turtle, the Whiteolope, the Bat Bard and the Weasel are for pets only**: a hero gets nothing of them.
- **Sigil Dust** of 10 × the zone is fine.
- **Honey is a buff like any other**: the Banner of the Fallen Hero takes it off, with all else that raised the stats.
- **Merchant 2** is in the medium pity timer.

## The guide of the night of 30 December 2026: what the owner answered
- **The Paralisk** is the purple lizard with yellow spikes. Raydin is the Paralisk now, and Centipoison the Blightmaw, everywhere.
- **Changed on 31 December 2026, see above.** The winged ram skull was a placeholder emblem of the **Darkstalkers, who are our heroes**. Theirs is the tree on the title, and a banner always behind your own army.
- **The home screen**: the five stand as in the friend's picture (`originals/home-lineup.png`), with Remielle in the place of the rabbit: Remielle, Renekton, Marinska, Garou, Shiva. **Only how they stand is from it** (31 December: "I just wanted the lineup poses to mirror it"), so the background stays the swamp. They always stand in these places, and a number says who sets out when.
- **Pets level up in Little Guys only**: 50 EXP a level, heroes 100. The Squad Battler and its pets stay exactly as they are. Whoever is tamed joins the farm at level 1.
- **Made-up items and emblems**: yes, and every one of them is listed for the friend in `GAPS.md`.
- **End Times**: 2% more of every stat whenever anybody falls, on either side (the friend, 31 December). What is ours in it: `GAPS.md`.
- **It went online on 31 December 2026**, when the owner asked for it.
- **The tier list does not matter now** ("you're wasting time with that"). It shows whoever has a mark, and says how many are newer.
- **The tier list does not list the "tame" pets** (the owner, 31 December, later). They stay in the unit guide's data and keep their marks; the list only leaves them off.

**Mine, and not confirmed.** How something is played or looks:
- **All numbers of the new units**, and how often everything comes: in `GAPS.md`, for the friend.
- **Weak creatures are a level higher from level 3 on**, and once there are no easy fights left the others are medium two times in three.
- **One chest when an omen is on it**, whatever was rolled. **No champion comes right before the last zone.**
- **EXP from cards and from the Temple goes to the pets too**, and only to whoever is still up.
- **Who takes the blows of whoever is wrapped up**: it stands on the other side, and what is meant for the Blightmaw lands on it, also from its own friends, the hero too. That follows from his words.
- **Nobody can wrap up one of the four bosses**, and nobody can blow or swap away who stands in two squares.
- **The rolls for the Sphinx's Mind go up to what the meter holds.** His are 2d2000 for a meter of any size. For Will a press up to a second after the end is right as well, and the hourglass goes on to a full minute (the owner).
- **Whoever you walk away from costs nothing**, neither the wild ones nor the poachers who guard a cage.
- **Vex speaks when you press Fight**, after you have set up. She says that she holds off the rest of its brood, and those that stand there stay.
- **The Temple**: his gate and fire bearers from the farm map stand there. Four cards, and then the wheel.
- **CRIT!, DODGE! and SQUISH!** are in large letters on a burst. A unit nobody can see (Concealment) is see-through.
- **The poachers sit round their tent** until it comes to a fight, and then walk to where they fight from.
- **On an upright phone** the way at the top only shows the nine stops round where you are.

**Two mistakes that were in it before**, found on the way: a unit that was **turned to stone never looked like it here**, and neither did a frozen one, because the swamp's own style lay over it. And small ones that somebody calls up said "Decoy".

## The guide of 30 December 2026: what the owner said about it
- **Do not change the farm pets, or any pet of the Squad Battler.** So the friend's new numbers for Poison, Toxic and Burn are only in the Redux, though his guide wants them in pet battles too.
- **The Beast Tamer** is the man with the bare chest and the dark beard (`Kong1.png`). The one with the grey beard waits for a unit of his own.
- **A free battle is on the home screen** (the owner, the same day): your team against enemies you choose, and nothing of it counts. What is mine in it: `NOTES.md`.
- **Canon fishing is an option of the main menu** and has nothing to do with cycles, so you can fish as often as you like.
- **The Bog Bat and the Bog Bully are Healers**, as written, though none of their moves heal.
- **Ram's Blessing** is for the whole team, the hero too.
- **Renekton's mine** is his own picture (`Crocagator7.png`), in the whirlpool of the fishing hole. "Find a nice way to have them play together" is mine: the whirlpool opens and the mine comes up out of it, it turns as long as the mine is there, and when that goes off it is thrown wide and runs down the hole.
- **The Entropy Elemental** keeps the height he was first built with, and is 1.4 times as wide as his picture (the owner: "keep the height the same but scale the elemental so its wider"; the number is mine). Each of his beams comes out of another eye.

**Mine, from the same day:**
- **Stats of all new creatures**, fitted to the friend's tiers with `tools/power.mjs`. The Mimic and the Entropy Elemental never fight beside others of their size, so they were fitted in their own fights: the Mimic is beaten 90, 80 and 73% of the time on levels 1 to 3, the Elemental about 6 times in 10 in a medium and 5 in 10 in a hard fight, before his basic attack was doubled (`NOTES.md`): 46 and 36% since.
- **Who is in a team** is drawn anew for every fight (`src/Redux/data/teams.js`), by the friend's rules. How often each kind comes is mine: 7 swamp, 3 poachers, and on level 4 one of the four bosses 1 time in 11. A pet counts as bulky when it is a Tank, or has 520 Health and fights up close.
- **How often Viralphages come**, and the numbers of the pity timers (`PITY` in `src/Redux/data/finds.js`). Fishing comes about every ninth Explore.
- **A Viralphage comes out where its host fell**, with its own health, and fights on. None live in poachers or their pets. The enemy side has only lost when it is gone too.
- **An Explore can come twice on a level** now that there is one pool.
- **The Mimic and whoever can be tamed** let you set up first. The Mimic only comes with its event, because it needs all nine squares.
- **A champion** comes in the next fight zone, not in a fight of an event. **Changed on 1 January 2027, see above:** two of them waited for two fights.
- **Doubling Season** is a coin flip for each stack. EXP is neither doubled nor lost, there or in a Disaster.
- **Goose Goons** stay until they fall, and there are never six.
- **An Abnormality** has the teams and the treasure of level 4.
- **A sign does not change zone 6** when Phaethon or Cherry has decided about it.
- **An orb nobody has use for** fades. Shiva takes no blue ones.

## What the owner decided (29 December 2026)
- **All five heroes** can go since 30 December 2026, at **their Swamp level**: 5, and 4 for Marinska. What each does, and what of that is mine: `HEROES.md`. Until then only Shiva and Garou could.
- **The five are Marinska, Garou, Renekton, Shiva and Remielle**, in that order. Remielle takes the place of Virgil (30 December 2026).
- **You choose who goes, and in which order** (30 December 2026): press a hero to leave them at home. How you change who sets out first: the title screen, at the top. Before, everybody went, in a random order. Mine: at least one has to go; whoever stays at home has no army, so all pets are there for the others; nothing else comes of staying at home; and what you chose stays for the next cycles. Going back to that page leaves the armies as they were, as long as the same heroes go.
- **All 11 farm pets** of the Squad Battler can join, at their levels there. Some can stay at home.
- **A pet that falls, or gets lost in the woods,** is gone for that run and back in the next cycle.
- **Shiva's two comebacks count once each per run.** She stays red until the run ends.
- **Fight, Explore and Treasure are equally likely** in every zone.
- **"Lost" can be rolled in zones 2 and 3, not in zone 1.** It takes you back one zone, and that zone is rolled anew.
- **Bog Bug's special, Toxic Snot Spout** (the owner): "As always, shift before attacking, then attack a 2x2 square, dealing moderate dmg to enemies within and inflicting poison stacks. Then, on three random unoccupied friendly spaces, place a small poison puddle. If the bog bug shifts into them, automatically proc swamp sipper and gain a stack. If an ally shifts into them, the puddle is removed and nothing happens."
- **The Sap Sipper fights as a Bog Bug** in other colours for now. **Taking Sigil Dust is always safe**: since the third guide a Mech Mage sits beside one pile in four, with an emblem.
- **Pictures**: the three new fish take the place of the Bramble Balloonfish, the S. Bramble Balloonfish and the Bramble Terror, in any order. The big purple sac is the Toxic Cluster. Healthy Herb and Pricklethorn get any plant picture for now, "we'll replace later".
- **It is a page of its own.** The Swamp that is online stays as it is, apart from the fishing and the merchant.
- **Changed on 31 December 2026, see above.** Every hero got one random pet, and it was their Ace (30 December 2026, instead of two ordinary ones). It has the buff of an Ace in the Squad Battler: 15% more Health and Attack. All others you share out yourself. Mine: the Ace stays with its hero and cannot be left at home, because the owner called the old ones "fixed"; the grid is theirs to stand anywhere in.
- **Lovey and Dovey always go together**: whoever gets one of them has the other too. Mine: only the one that was drawn is the Ace, and they are put next to each other.
- **An army has a largest size**, "smartly figured out so if each pet was assigned no team would be 2 bigger than the smallest team": all pets that can go, shared out evenly over the heroes that go, rounded up, and the hero. That is 4 with five or four heroes, and 5 with fewer, as five is the most a fight has room for. The armies still have to be within 1 of each other (the friend). A Wandering Buddy can be one more.
- **Changed on 31 December 2026, see above.** Whoever is defeated sat the next cycle out together with the Ace they had, and with both when that is Lovey or Dovey. That takes the place of the random pets the friend's guide keeps out of play. Mine: when everybody fell nobody sits out, and Aces do not either; "Goes after all" brings the Ace back too; and with Angela, who saves the hero, the Ace can go as well.
- **No special home squares** in these fights. Health, debuffs and special charge go along to the next fight, and **so do buffs and shields** since the balance notes (`NOTES.md`). Only what a thing gives for one fight does not.
- **Damage and healing over time go by full health** (the balance notes, and the guide of 30 December): Poison 1%, Toxic 2%, Burn 3%, Ingrain 15%.
- **Enemies are at the level of the zone**, 2, 3 or 4 of them, and one is an Ace a level higher. Since the third guide the weakest ones are a level higher from level 3 on, and an easy fight with a tamer has 3.
- **Sprinkles** sets off a puddle she hatches in, and that is the end of her. If a fight is won while she is still an egg, she goes on with 1 health.
- **All heroes defend as Shadow**. What they attack with stays their own.
- Angela makes a Rest heal 30% instead of 20%. Skip Ahead still stops at a Rest on the way. Phaethon has the picture of the Cat Prince.
- **Treasure**: all rolls of a level in one pool, without the poison and toxic ones. Since 30 December a card has two of them, or nothing if the first is nothing (the friend).
- **What a won fight gives**: 1 EXP for each level of the fight, for the hero and for every pet that is still up (the third guide), and whatever they leave behind.

## The owner's notes on fishing and the merchant (the same day)
Both are in the Swamp that is online too.
> The animation for catching the fish is very janky. The bubbles play at hyper speed. I'll attach an image. Just have this image come up, have some bubbles rise from it, then have the fish pop out
>
> After the fish and fisherman roll off, there is a strange lag where it blimps the rolls out, shows them again, then resets to next cast. This is kinda janky. Please fix it if you can.
>
> If a fish is caught without suffering a break, the fish is considered perfected. Please have a fishing log somewhere keeping track of which fish have been caught and which have been perfected. Only roll the gender of perfected fish, as they are added to the farm. For each NEW fish caught, one of the 5 rods perm gets a +1d4 bonus. Have the wheel select the rod randomly, then have the wheel cycle thru 1,2,3,4 for the buff. If a fish has been perfected for the first time, display all 5 rods and prompt the player to select which gets the perm upgrade, then again roll 1d4.
>
> Right now, the player has caught: Goop guppy, toxic trout, poison puffer, and has perfected only the goop guppy, so mark those in the fishing databank so we don't double up on the stats
>
> For the merchant, I'll attach a new sprite. Let's always use him, but still roll to determine if hes a common/rare/super rare merchant in terms of the trade value markup he offers

- A new fish that is also perfect gives both upgrades (the owner). The rods stand at 13, 45, 66, 101 and 101, and the friend's sheet has those three catches in them already.
- Later the same evening: what a fish does stands right under it, casts are a third slower, and one flows into the next (`NOTES.md`).
- Mine: a caught fish that is not perfect goes in the haul without a sex. The log and the rods stay, also when the hero is defeated.

## Where it stands (31 December 2026)
Built: everything the third guide describes but for what is in `GAPS.md`. That is zones 1 to 12 with a boss in the last one, Vex and the three she hunts, the Temple with its four cards and the wheel, all creatures, events, treasure and drops, pets that learn and pets that are tamed, the Sphinx, the poachers' camp, the Bramblelure, and the page of upgrades.
**This version is online since 31 December 2026**, with the balance pass, after the owner's "make sure everything is pushed to the live site".

**Tried**: runs in the app, played by pressing what is on the page. One went from the home screen to the Temple and home again on the size of an upright phone, with a hero far above any normal level, and two on a wide screen as far as zones 8 and 12. None of them had an error. The new pages and events were looked at at 1280x800, 390x844 and 844x390, though not every event at all three, and a run stored by the version before goes on. Not tried on a real phone.
**How far a run comes**: heroes at their own level who always go on, played by the helper of the tests, get past zone 9 about 39 times in 100 and all the way to the end 6 times (330 runs, five heroes sent), or 55 and 10 times with two heroes sent. Whoever plays well will do better. Whether that is as hard as it should be is for the owner to say.

## Working on it
- Rules in `src/Redux/rules`, what there is to find and fight in `src/Redux/data`, pages in `src/Redux/ui`. Dev page: `/little-guys/#redux`. Everything is kept in the browser, under `swamp_redux_book_v1` and `swamp_redux_run_v1`. The canon game is beside them, under `swamp_redux_canon_...`, and in Supabase. The dev page has no canon save, unless `.env.local` has the code of the test save.
- It fights with the Squad Battler's engine and shows it on the Squad Battler's fight screen, and fishes with the Swamp's pages. A change to any of those reaches the beta too, once it is built again.
- **A free battle** is `src/Redux/rules/battle.js` and `ui/FreeBattle.jsx`, on the Squad Battler's `TeamBuilder.jsx` and `builder.js`: a change there reaches both. Tests: `battle.test.mjs`.
- **The tier list and the unit guide** are for all games since 2 January 2027, in `src/Units`. The marks in `data/tiers.js` are measured by `tools/tiers.mjs --save`, about ten minutes. They are from before the third guide, and the owner does not want them measured now, so `tiers.test.mjs` no longer asks for that. Then look at the words in `data/placements.js` again. After a change to where somebody belongs or what they do, `--seats [name]` comes first.
- Shiva and Garou are the same as on branch `proto/little-guys-units`, which has them as well, with Garou's new Gale and tornadoes and Shiva's higher stats (29 December 2026, 22:54), but for two things: there they still defend as Earth and Air, and here as Shadow, and here they have more Health, and Garou more of everything (`HEROES.md`). What they can do is written down there, in `docs/squad-battler-prototype/LITTLE-GUYS.md`. Whoever merges the two branches keeps one of each.
- Tests: `node --test src/Redux/tests/*.test.mjs`, about a minute. `events.test.mjs` has the friend's list of events of 2 January 2027, `void.test.mjs` the Void Level, and `stalkers.test.mjs` the night of 31 December. `guide30.test.mjs` has what is new since 30 December, `notes31.test.mjs` the friend's notes of 31 December, and `guide31.test.mjs` the third guide, with how its creatures look in a fight. `src/Redux/tools/runs.mjs` plays many runs (with `solo` only those who fight alone), and `bot.mjs` is who plays them. `power.mjs [fights] [name ...]` measures the creatures.
- What the creatures do in a fight is in `src/SquadBattler/rules/simulate.js` too, behind things that no pet has. **A pet must fight as before**: compare thousands of fights beat by beat before and after a change there.
- Pictures are made by `src/Redux/tools/art.py [name ...]` from `roll20-art.local/redux/originals`.
- **What the creatures of the third guide have of their own in a fight** is `src/SquadBattler/ui/Mire.jsx` and `mire.css`. The pages it brought are `Riddle.jsx`, `Temple.jsx`, `Visits.jsx` (Vex, and the bear and his honey), `Lineup.jsx`, `Taming.jsx` and `Upgrades.jsx`, with their style in `depths.css`.
- **To look at one moment** without playing up to it: `roll20-art.local/redux/tools/put.js` (any zone, a boss, the Temple, and `auto()`, who plays by pressing what is on the page) and `stage.jsx` (any beat of a fight, held still). They are not in git.
- **Before anything goes online**: `node src/Redux/tools/draws.mjs`, 20 seconds. It draws every card, bar, log and effect of many fights without a browser. The tests only know the rules, and never saw a page break.
- **The long test of the Squad Battler** (`src/SquadBattler/tests/rules.test.mjs`) runs out of memory on a computer with 8 GB when it is cut into many pieces. Keep every test that uses `fights()` or `eachBeat()` in one process, and put the others in two more: about a minute and a half.
  Its tier list test fails, and so do the season in `league.test.mjs` and one in `mvp.test.mjs`. The first two wait for the owner (`docs/squad-battler-prototype/NEXT.md`).

## Putting it online (only when the owner asks)
Live page: https://sbowen209.github.io/little-guys/redux/, the `redux/` folder of the `gh-pages` branch. It is a page of its own: no menu, no other game, and of the shared saves only the canon save of this game. The Squad Battler that is online does not have Shiva and Garou, and is not changed by this.
1. `npx vite build --config vite.redux.config.js` makes `dist/redux`. Try it with the server `redux-built` in `.claude/launch.json`.
2. The rest is as for the Swamp: `docs/swamp/PLAN.md`, "Live since 29 December 2026", with the folder `redux` instead of `swamp`. Never `npm run deploy`.

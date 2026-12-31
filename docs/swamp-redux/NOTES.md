# Notes from playing the beta

The owner's notes, word for word, the newest first. What came of each is under it.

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

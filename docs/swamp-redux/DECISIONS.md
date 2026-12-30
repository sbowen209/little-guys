# Swamp Redux: decisions

A beta of the big overhaul: a hero leads an army of farm pets along a path of 12 zones, and fights go as in the Squad Battler. For the owner and their friend to test and change.
`GUIDE.md` is the friend's guide, word for word, since 30 December 2026 his second version. This file goes first where they differ. What is missing in his guide is in `GAPS.md`. What the owner says after playing is in `NOTES.md`. **"Mine" means Claude's reading or number, and nobody has confirmed it.**

The owner's rule: **make up no mechanics. Ask before the design stage.**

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
- **Who is in a team** is drawn anew for every fight (`src/Redux/data/teams.js`), by the friend's rules. How often each kind comes is mine: 7 swamp, 3 poachers, 2 Entropy Elemental, that one only from level 3 on. A pet counts as bulky when it is a Tank, or has 520 Health and fights up close.
- **How often Viralphages come**, and the numbers of the pity timers (`PITY` in `src/Redux/data/finds.js`). Fishing comes about every ninth Explore.
- **A Viralphage comes out where its host fell**, with its own health, and fights on. None live in poachers or their pets. The enemy side has only lost when it is gone too.
- **An Explore can come twice on a level** now that there is one pool.
- **The Mimic and whoever can be tamed** let you set up first. The Mimic only comes with its event, because it needs all nine squares.
- **A champion** comes in the next fight zone, not in a fight of an event. Two of them wait for two fights.
- **Doubling Season** is a coin flip for each stack. EXP is neither doubled nor lost, there or in a Disaster.
- **Goose Goons** stay until they fall, and there are never six.
- **An Abnormality** has the teams of level 3 at level 4, and the treasure of level 4.
- **A sign does not change zone 6** when Phaethon or Cherry has decided about it.
- **An orb nobody has use for** fades. Shiva takes no blue ones.

## What the owner decided (29 December 2026)
- **All five heroes** can go since 30 December 2026, at **their Swamp level**: 5, and 4 for Marinska. What each does, and what of that is mine: `HEROES.md`. Until then only Shiva and Garou could.
- **The five are Marinska, Garou, Renekton, Shiva and Remielle**, in that order. Remielle takes the place of Virgil (30 December 2026).
- **You choose who goes, and in which order** (30 December 2026): on the title page, press a hero to leave them at home, and use the arrows or drag them to change who sets out first. Before, everybody went, in a random order. Mine: at least one has to go; whoever stays at home has no army, so all pets are there for the others; nothing else comes of staying at home; and what you chose stays for the next cycles. Going back to that page leaves the armies as they were, as long as the same heroes go.
- **All 11 farm pets** of the Squad Battler can join, at their levels there. Some can stay at home.
- **A pet that falls, or gets lost in the woods,** is gone for that run and back in the next cycle.
- **Shiva's two comebacks count once each per run.** She stays red until the run ends.
- **Fight, Explore and Treasure are equally likely** in every zone.
- **"Lost" can be rolled in zones 2 and 3, not in zone 1.** It takes you back one zone, and that zone is rolled anew.
- **Bog Bug's special, Toxic Snot Spout** (the owner): "As always, shift before attacking, then attack a 2x2 square, dealing moderate dmg to enemies within and inflicting poison stacks. Then, on three random unoccupied friendly spaces, place a small poison puddle. If the bog bug shifts into them, automatically proc swamp sipper and gain a stack. If an ally shifts into them, the puddle is removed and nothing happens."
- **The Sap Sipper fights as a Bog Bug** in other colours for now, and **taking Sigil Dust is always safe**: no Mech Mage yet.
- **Pictures**: the three new fish take the place of the Bramble Balloonfish, the S. Bramble Balloonfish and the Bramble Terror, in any order. The big purple sac is the Toxic Cluster. Healthy Herb and Pricklethorn get any plant picture for now, "we'll replace later".
- **It is a page of its own.** The Swamp that is online stays as it is, apart from the fishing and the merchant.
- **Every hero gets one random pet, and it is their Ace** (30 December 2026, instead of two ordinary ones). It has the buff of an Ace in the Squad Battler: 15% more Health and Attack. All others you share out yourself. Mine: the Ace stays with its hero and cannot be left at home, because the owner called the old ones "fixed"; the grid is theirs to stand anywhere in.
- **Lovey and Dovey always go together**: whoever gets one of them has the other too. Mine: only the one that was drawn is the Ace, and they are put next to each other.
- **An army has a largest size**, "smartly figured out so if each pet was assigned no team would be 2 bigger than the smallest team": all pets that can go, shared out evenly over the heroes that go, rounded up, and the hero. That is 4 with five or four heroes, and 5 with fewer, as five is the most a fight has room for. The armies still have to be within 1 of each other (the friend). A Wandering Buddy can be one more.
- **Whoever is defeated sits the next cycle out together with the Ace they had**, and with both when that is Lovey or Dovey. That takes the place of the random pets the friend's guide keeps out of play. Mine: when everybody fell nobody sits out, and Aces do not either; "Goes after all" brings the Ace back too; and with Angela, who saves the hero, the Ace can go as well.
- **No special home squares** in these fights. Health, debuffs and special charge go along to the next fight, and **so do buffs and shields** since the balance notes (`NOTES.md`). Only what a thing gives for one fight does not.
- **Damage and healing over time go by full health** (the balance notes, and the guide of 30 December): Poison 1%, Toxic 2%, Burn 3%, Ingrain 15%.
- **Enemies are at the level of the zone**, 2, 3 or 4 of them, and one is an Ace a level higher.
- **Sprinkles** sets off a puddle she hatches in, and that is the end of her. If a fight is won while she is still an egg, she goes on with 1 health.
- **All heroes defend as Shadow**. What they attack with stays their own.
- Angela makes a Rest heal 30% instead of 20%. Skip Ahead still stops at a Rest on the way. Phaethon has the picture of the Cat Prince.
- **Treasure**: all rolls of a level in one pool, without the poison and toxic ones. Since 30 December a card has two of them, or nothing if the first is nothing (the friend).
- **Not answered yet**: what a won fight gives. Built meanwhile: 1 EXP for each level of the fight, for the hero, and nothing else (as suggested to the owner).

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

## Where it stands (30 December 2026)
Built: the camp, the armies, the biome screen, zones 1 to 9 with all three Rests, all fights, plants, events, treasure, the merchant, fishing in a run and from the main menu, taming, emblems, champions, free battles, and the end of a run and of a cycle. After zone 9 the beta ends and everything goes home.
Not built: what is in `GAPS.md`. This version is online since the same evening ("Put it live").

**Mine, and not confirmed**: every stat of the swamp creatures (`src/Redux/data/creatures.js`), the numbers under "Only in the Redux" in `src/SquadBattler/rules/tuning.js`, and what a won fight gives.

**Tried**: whole cycles that played themselves, in the app and in the tests. Every kind of zone and every ending was looked at at 844x390, 390x844 and 1280x800. Not tried on a real phone.

## Working on it
- Rules in `src/Redux/rules`, what there is to find and fight in `src/Redux/data`, pages in `src/Redux/ui`. Dev page: `/little-guys/#redux`. Everything is kept in the browser, under `swamp_redux_book_v1` and `swamp_redux_run_v1`.
- It fights with the Squad Battler's engine and shows it on the Squad Battler's fight screen, and fishes with the Swamp's pages. A change to any of those reaches the beta too, once it is built again.
- **A free battle** is `src/Redux/rules/battle.js` and `ui/FreeBattle.jsx`, on the Squad Battler's `TeamBuilder.jsx` and `builder.js`: a change there reaches both. Tests: `battle.test.mjs`.
- **The tier list and the unit guide** of the home screen are `src/Redux/ui/Tiers.jsx`. The marks in `data/tiers.js` are measured by `tools/tiers.mjs --save`, about ten minutes, and `tiers.test.mjs` fails when anybody on it or the rules of a fight have changed since. Then look at the words in `data/placements.js` again. After a change to where somebody belongs or what they do, `--seats [name]` comes first.
- Shiva and Garou are the same as on branch `proto/little-guys-units`, which has them as well, with Garou's new Gale and tornadoes and Shiva's higher stats (29 December 2026, 22:54), but for two things: there they still defend as Earth and Air, and here as Shadow, and here they have more Health, and Garou more of everything (`HEROES.md`). What they can do is written down there, in `docs/squad-battler-prototype/LITTLE-GUYS.md`. Whoever merges the two branches keeps one of each.
- Tests: `node --test src/Redux/tests/*.test.mjs`, a quarter of a minute. `guide30.test.mjs` has what is new since 30 December. `src/Redux/tools/runs.mjs` plays many runs (with `solo` only those who fight alone), and `bot.mjs` is who plays them. `power.mjs [fights] [name ...]` measures the creatures.
- What the creatures do in a fight is in `src/SquadBattler/rules/simulate.js` too, behind things that no pet has. **A pet must fight as before**: compare thousands of fights beat by beat before and after a change there.
- Pictures are made by `src/Redux/tools/art.py [name ...]` from `roll20-art.local/redux/originals`.
- **Before anything goes online**: `node src/Redux/tools/draws.mjs`, 20 seconds. It draws every card, bar, log and effect of many fights without a browser. The tests only know the rules, and never saw a page break.
- **The long test of the Squad Battler** (`src/SquadBattler/tests/rules.test.mjs`) runs out of memory on a computer with 8 GB when it is cut into many pieces. Keep every test that uses `fights()` or `eachBeat()` in one process, and put the others in two more: about a minute and a half.
  Its tier list test fails, and so do the season in `league.test.mjs` and one in `mvp.test.mjs`. The first two wait for the owner (`docs/squad-battler-prototype/NEXT.md`).

## Putting it online (only when the owner asks)
Live page: https://sbowen209.github.io/little-guys/redux/, the `redux/` folder of the `gh-pages` branch. It is a page of its own: no menu, no other game, no shared save. The Squad Battler that is online does not have Shiva and Garou, and is not changed by this.
1. `npx vite build --config vite.redux.config.js` makes `dist/redux`. Try it with the server `redux-built` in `.claude/launch.json`.
2. The rest is as for the Swamp: `docs/swamp/PLAN.md`, "Live since 29 December 2026", with the folder `redux` instead of `swamp`. Never `npm run deploy`.

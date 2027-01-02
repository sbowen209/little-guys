# Squad Battler: decisions so far

What the owner has decided, up to 2026-12-28. `PROMPT.md` is the original brief; this file wins where they differ,
and `NEXT.md` wins over both. Mark a choice of your own as not confirmed when you add it here.

## Design
- Every pet has exactly 2 passives. The six legendaries (Squash, Sprinkles, Hellberus, Mad Puss, Cupig, Foxy) have 3, one of them marked legendary.
- Every unit is one simple card: Role, Defensive affinity, Health, Attack (type), Melee, ranged or hybrid, Physical defence, Affinity defence, Special, Passives. No moves that change with position.
- Only Pet Battler pets, enemies included. Stay close to the Pet Battler's roles and its special at 100 charge.
- Dice are welcome (the owner, 2026-12-25). Damage and Special charge are rolled, with advantage and disadvantage as in the friend's notes. An earlier version of this file said "No dice", which the owner never asked for.
- Fights should last 10 to 12 rounds on average (the owner, 2026-12-25), mostly through health and damage.
- Leave the playback speed as it is (the owner, 2026-12-25): fights start at 1x, where one now takes about 2 minutes 40 on average, up from 1 minute 28.
- A friend of the owner wrote notes for the unit types, the keywords and 16 of the wild pets. The owner asked for them to be built on 2026-12-25. They are in the game as "Konga's pets" (`data/enemies.js`, `data/passives.js`), and where the notes and the older lines here differ, the notes win. A second version of the notes came on 2026-12-26: see "The second notes".
- Types: a good type adds 20% to an affinity attack and 10% to a physical one, and a bad type takes off as much. In the game they are always called "Super effective" and "Resisted", for both kinds of attack (the owner, 2026-12-25). Physical attacks have a type too: the one the pet defends with, except Cerberus (Fire) and Mad Cat (Earth).
- Tanks cover who stands next to them: when an enemy could pick either, the tank takes over half of its neighbour's chance (75 to 25 next to one ally).
- The tier list and the unit guide are for all games since 2 January 2027, in `src/Units` (`docs/darkstalkers/PLAN.md`).
- There is a rules page in the game (`ui/RulesScreen.jsx`). Its numbers and keywords come from the data, so only its explanations need changing when a rule does.
- Roles should feel like their names: tanks feel like tanks, supports support. Fights should be fairly long, not bursty.
- The engine (`rules/simulate.js`) never names a pet. Passives and specials are data with generic hooks.
- Pet descriptions are plain and factual, one or two sentences. No jokes, metaphors or cheeky lines.

- Single fights are against the lords' own teams, at their league levels and with their Ace. You click one in a row you can scroll, and fight it with any five of your pets.

## Pets
- Sprinkles is the Birthday Phoenix (id `birthday_phoenix`). Squash is a Sasquash, and was called Fruit Punch until 2026-12-27 (id `fruit_punch`). Hellberus is a variant of Cerberus, owned only by Lord Graves. It is from Conga, bred there from a Cerberus and a Hellhound from Eldrazi (the owner, 2026-12-25; the owner left open which Conga pet, and Cerberus is not confirmed).
- Hellberus has everything Cerberus has, slightly better Health, Attack and defences, and Soul Toll (12% a knockout since the big patch). If it is too strong, weaken Soul Toll, not its stats.
- The farm pets' abilities are now the friend's: see "The fourth notes". What this file says elsewhere about Fruit Punch (Punch Drunk, Spiked, Ground Pound) and about the old Fluffy, Fuzzy, Syrup and Sprinkles is history.
- The Surprise Party gives every pet on both sides, Sprinkles too, one random buff and one random debuff as the fight starts (the owner, 2026-12-27). It used to send everyone to a random cell. See "Bigger bubbles, a new Surprise Party and a new turn order".
- **Lovey is blue, the husband (he) and the Tank. Dovey is pink, the wife (she) and the Healer.** The notes mix up the names now and then ("Lovely", "Dovely"), so check who is meant. Apart they are D tier, side by side C.
- Levels: the farm pets are level 1, Fluffy and Fuzzy level 2. Wherever a team's level is shown, it is the average of its pets, with one decimal.
- Regions are in `data/regions.js`. Necrodoodle in Eldrazi is not confirmed.

- **Peanut and Celery are the owner's own designs** (2026-12-25), and so are the words for their stats. They replace First Impression, Overcharge, Static Charge, Wristblades, Open Wounds, Sever and Sliced.
  - Peanut (Supergrass, attacks and defends as Air, B+): basic attacks hit a whole column with a Stun Counter each and share the damage, 10% more for each one past the first. **Storm Warning**: every round lightning strikes two random cells of its own grid; an ally gains 1 Energized, Peanut also 1 Strength, 1 Block and a little health. **T-Storm**: for three rounds a random enemy is struck, and one more cell for less, with 1 Paralyze and 1 Stun Counter. Cast again before it is over, it strikes all 8 other cells. That is rare, about one of its fights in 14, and should stay so.
  - Celery (Supergrass, the Sea of Thieves, attacks and defends as Water): **Slice and Dice**: a random mark, then Slice wounds health and shield alike, leaves Bleed and becomes Dice, and Dice strips buffs, leaves a Mortal Wound and becomes Slice. **Sharpen**: each blade 50% a round; one gives 50% more damage to its mark, which it goes for first; both give two attacks on the same target; neither gives a fit and 1 Weaken. **X-Saber** hits the X of the board, or, with nobody there, Celery throws a fit: no more special charge, and 50% more damage dealt and taken for the rest of the fight.
- Weasel Wheeler adds Shunt with every third basic attack (the owner, 2026-12-25), as long as it is not too strong.

### The fourth notes, asked for by the owner on 2026-12-27
`Types1.txt` once more, with new abilities for Squash, Fuzzy, Fluffy, Syrup and Sprinkles. The other pets in it are as they were. The owner sent six pictures.
- **Squash** is the new name of Fruit Punch, and an Attacker now. **Fight Never Ends**: everyone knocked out on either side gets one last turn at once. **Peeved Off**: more damage for each debuff on it. **Super Simian**: when the first ally falls every
  stat goes up, and it turns into the golden picture the owner sent. **Big Pawnch** sends its target flying back along its row, and stuns whoever is in the way. **It does that when the punch knocks the target out too** (the owner, 2026-12-27), and the target has its last turn where it lands. Decoys stay put, as before (not confirmed). The owner wants Squash strong: about 9.5 then, and 9.2 or 9.3 since the big balance sweep.
- **Fuzzy** and **Fluffy** (B+) both have **Ruthless**: more damage the less health is left, and they pick the hurt more often. Fuzzy's **Leader** Marks one enemy, who takes 10% more from everyone, and **Rending Fangs** lowers both defences for good.
  Fluffy's **Flames of Hades** burns half the time and fills its charge when a burn knocks someone out, and **Dragged to Hades** takes an enemy off the board until the end of the round.
- **Syrup** (B+) is no legendary any more. It poisons whoever it hits and whoever hits it, and not its own team. Toxic Terrain is its special now.
- **Sprinkles** (A) gives its Cake to whoever it heals, comes back once after it is knocked out, and its beam does damage and gives shields now.
- **Mad Puss** is the new name of Caracalamity (id `madcap`). It loses one life each time, and comes back with a ninth of its health.
- **Cupig**, a variant of Cream Hog with wings and hearts, and **Foxy**, a pink variant of Hunting Fox. The owner named both. Whatever team has Cupig is called **Cream Supreme**, and it is not to be the lord with the pigs.
- **Disaster Duck** was Malady Mallard and **Weasler** was Weasel Wheeler. New pictures for both, and for Hunting Fox.
- **Chupacabra's special is hybrid**: it can pick anyone.
- **Variants are not in the main tier list**, only on their own tab. Ranks are counted without them. The tier list can be filtered by role too, together with those tabs; both kinds of Attacker count as one there, and so do both kinds of Tank.
- **Everyone in the league goes by one name**, and only four or five of the ten are lords. Magnus Graves is **Lord Arshfec** now. The code and this file still say "lords" for all ten, and "Graves" for him (his id); the screen does not.

Not confirmed:
- **What Cupig and Foxy can do.** Each does what the plain one does, and has a legendary passive on top. Cupig's was Overflowing Heart, and is Too Cute to Hurt now: see "Cupig's new passive". **Outfoxed**: an enemy whose attack goes astray hits one of its own friends, for half damage. Targets are 7.5 and 7.2.
- **A last turn** is a whole turn: a stun can cost it, and passives for being knocked out wait until it is over. Goose Goons get one too, decoys do not. **It can win the fight**: when both squads have nobody left but last turns, whoever felled the last one wins and stays up with 1 health.
- **Someone in Perdition** keeps its cell, and nothing reaches it. The last one of a squad on the board cannot be sent there, and burns where it stands. If all the others fall first, it is back at once.
- **Sprinkles** only comes back if someone of its squad is still in the fight when the round ends. Until then there is an egg.
- **What Sprinkles hands out** is only keywords from the notes, and Poison and Zaptap. No Stun: that would decide too much. Cursed, Rend and Damp come only from pets that are not in play, so the rules page leaves them out.
- **Torn** is what Rending Fangs leaves. It is not a debuff: Scruffy is not immune, and Peeved Off does not count it.
- **Numbers**: Ruthless up to 50% more, Super Simian 12% on every stat, Rending Fangs 20% off both defences, Birthday Beam 20 to 160 power or a shield of 20 to 180. With "very high" Attack from the notes Squash was at 13, so its Attack is 141.
- **Squash comes from "parts unknown"**: the notes say "???".
- **Who is a lord**: the strongest five, which are Lady Hollow, Lord Cinder, Lady Fang, Lord Storme and Lord Arshfec. Crumb, Applewhite, Bristle, Trotter and Weathervane have no title.

**Balance.** Every pet was measured again and is within 0.3 of its target. Those that did not change moved by 1 to 6% on Health, Attack and defences, because everyone fights in a different field now. **Ironback Badger** went from B- to C-, all of it out of Steel Curtain's damage (22 power and 3 for every Block, it was 32
and 4) and 2 to 8% off its stats. It still covers its neighbours completely, so The Sett works as it did. Fights last 11.5 rounds on average.

**Their looks** follow the rules under Look. `ui/farm.css` has everything that moves. The big moments last a little longer than others (`LONG` in `timing.js`): Super Simian 2.1 seconds, Rainbow Reincarnation 1.7. A fight with everyone in the mix takes about 3 minutes 15 at 1x, and it was 2 minutes 45.
With Squash in it the last turns add more.

### Home Field Advantage, asked for by the owner on 2026-12-27
Three of the nine squares on your side are special in every fight, two good and one bad. Only your side has them, and they are there to make placing pets more of a choice (the owner, who gave +15% damage as an example).
- The squares are data in `data/ground.js`, and `rules/home.js` draws them. A square works like one more passive of whoever stands on it, with the same hooks, so the engine knows nothing about them. Fights without squares are exactly as they were, so the tier list and the lords' season still hold.

Not confirmed:
- **The eight squares**, a good and a bad one of four sorts: High Ground and Soft Sand (15% more or less damage), Hay Bales and Open Ground (15% less or more damage taken), Clover and Brambles (2% of full health a round), Spring and Dry Well (8 special charge a round).
  The three of a fight are always of three different sorts. Under a random pet a good one is worth 2 to 3 more wins in 100 fights, and a bad one 2 to 5 fewer.
- **A square counts for who stands on it at that moment.** A pet that is moved leaves it behind. Decoys and minions gain nothing.
- **In the league** every game has its own three, seen before you place anyone. **Single fights** have them too, always the same against the same team. A match that was already open gets them for the games still to play.
- Nobody is put on a bad square by Fill, Suggest or the draw.
- **The lords are a little easier**: in games against the first six, someone who tries a few layouts first won about 44% instead of 40%, give or take 3. No lord was changed, and the shares under "How hard they are" are from before.

### The match MVP, asked for by the owner on 2026-12-27
At the end of every league match its most valuable pet is named, with what it did, its points and the two pets behind it. It is kept in the Codex, which also counts the awards of your own pets. `rules/mvp.js` works it out from the recording of each game, so it changes nothing about fights.
- Everything a pet does is counted as damage: a turn it cost the enemy is worth what an average turn does. An average pet gets 100 points for a game. `tests/mvp.mjs` measures how well that fits: points go with a pet's power at 0.87, where 1 would be perfect.

Not confirmed:
- **It can be from either side.** The side that won the match gets 15 points each, and 83% of MVPs are from it. When none of the first three is yours, your own best pet is shown too.
- **The weights** (`MVP`): healing and shields count half, damage taken 1.2, a knockout 2.5 average actions. They were chosen so that points follow power, and so that healers and tanks win it sometimes: 5% and 7% of matches, against 63% for the two kinds of attacker.
- **A pet that played twice** gets its better game and a tenth of the other. In matches of three games the MVP played twice 86% of the time.
- Matches saved before this have no MVP.

## Balance
- **The words in the notes are a guide, not numbers** (the owner and the friend, 2026-12-26): "way too strict with the numbers", "you don't have to make things so uniform". Two pets that both say "medium"
  should not have the same stat, only stats that are somewhat close, and nobody's two defences should be equal. Play with every number, in stats, moves and passives, a chance the notes give included, until the pet feels right and is as strong as its
  tier. Balance and how strong a pet is meant to feel come first. A test checks that the stats do not drift together again.
- `power` in `data/stats.js` is the target: how strong a pet is when everyone is level 1. Only gaps matter; one point is about 4% more wins. The owner is happy with this order, so keep the targets. The pets of the notes have targets from the tiers in the notes instead (A 7.9, B+ 6.6, B 5.8, B- 5.3, C+ 4.8, C 4.5, C- 4.2, D+ 3.6, D 3). Changed by the owner on 2026-12-27: see "The smart tier list". On 2026-12-25: Scruffy, Milk Truck, Celery and Fish Sticks up; Hellberus, Cerberus, Fruit Punch and Mega Chicken down; and Sprinkles does a fifth less damage.
- Tier cut-offs: S from 9, A from 7, B from 5, C from 4, D below.
- A level is worth about the same to every pet (within 20%), except Squash and Sprinkles, who should "really scale nicely with levels" (the owner, 2026-12-27): they gain about half as much again. It was 15 to 25% more. Level 1 is the reference: levels never move the tier list.
- Teams of weak pets are close to the farm pets' at an average level of about 3 (2.5 to 2.8 since the big patch, and about 2 since the big balance sweep, because the teams are better made). The bottom four lords are close matches.
- The farm pets are stronger than wild ones at equal level. Lords become hard through higher levels.
- Every lord's Aces are a level above what they would otherwise be.
- The jump in difficulty at Lady Hollow stays: a careful player beat the lord before her 57% of the time, and her 24%, when the owner said so.
- A lord's record is their season: every lord against every other lord twice, 18 matches each, worked out by simulation (`data/standings.js`). The league is ranked by it. Your own matches are not in it. It is not the same as how hard a lord is for you.
- Balancing the pets matters more than balancing the lords for now (the owner, 2026-12-25). The new pets first went straight into the lords' old teams. The teams were then made anew: see "The lords' new teams".
- **Until the owner says otherwise, do not redo the lords' season or other league-wide measuring** (2026-12-25; done once more for the big patch, when the owner asked for new teams): no `lords.mjs`, with or without `--season`, and no league retuning. After a change to a pet, the test that says the season is out of date will fail. Leave it failing, and say so.
- Lords climb steadily in difficulty. The top lord should beat Virgil fairly easily at his current levels.
- Stagnation starts after round 10 (the owner, 2026-12-25). Fights average about 10.5 rounds with it. **It does no damage of its own** (the owner, 2026-12-27): it only weakens healing and shields and makes hits stronger. It used to take 5% more health from everyone each round. Without that, random teams at level 1 take 11.7 rounds on average and 26 at the longest, and two squads of healers and tanks about 24, up to 31.
- The Ace is +15% Health and Attack (not confirmed). In the tiebreaker only the Ace is drawn.

### Honey Buddy Bear, the lords' new teams and the big balance sweep, asked for by the owner on 2026-12-27
What the owner asked for, in one go: one more farm pet, a team builder that is easier to use, all the lords' teams made again, and "a very big balance update that makes units feel a lot better while keeping them in the power levels we want".

**Honey Buddy Bear** is the eleventh farm pet (`Typesnewest.txt`): a Support from Supergrass, tier C, attacks as Spirit and defends as Earth.
- **Honeycoat**: its basic attack leaves a Honey Coat, one at most, and a 25% chance of 1 Poison. The next ally who hits that enemy with a basic attack licks it off: some health, 1 Energized, and 2% on every stat for the rest of the fight. **Snack Time**: one turn in three it eats instead of attacking, for the same.
  **Honey Time** gives every enemy a coat, and it has a snack. **The banner spells honey another way every time** (the owner: like Winnie the Pooh).
- With eleven farm pets, a league match leaves one of them on the bench.
- Not confirmed: the bear itself cannot lick its own honey, an attack that hits several coats licks all of them, a taunt keeps it from snacking, and the names **Honey Coat** and **Sweet Tooth** (the 2%).

**The team builder** (`ui/TeamBuilder.jsx`, `ui/LordEditor.jsx`) felt "really counterintuitive". Now all three teams stand next to each other with the list of pets right below them. A click puts a pet where one like it belongs, and it can be dragged from there. Every change counts at once and Undo takes it back, so there is no Save. The row of banners goes from lord to lord.
Under each team it says when a Tank covers nobody or somebody frail stands in the open (`adviceFor` in `rules/builder.js`). The free build has the same one.

**The lords' teams** follow what the owner said:
- **Everyone is a Lord or a Lady.** The screens say "lords" now, and no longer "rivals".
- **The second team is built round the lord's variant.** The tiebreaker has the variant and the Ace of the first team, "the best of both worlds".
- **Every banner shows the lord's variant**, in a colour it stands out on. Lord Storme has Cockatrice.
- **Themes, but well-made teams too**: Tanks where they cover somebody, the frail ones protected, and a layout that looks nice. Every team is the same on both sides of the middle row, and pets that belong together face each other. Tests check all of that.
- The owner will edit them. **Whoever edited the old teams is asked on the league page** whether to keep theirs; otherwise they move to "My teams" (`EDITION` in `data/lords.js`).

Not confirmed: every theme and name; **Lord Fallow**, who was Trotter (his hogs are with Lord Cinder); **Punchadillo Creed is the variant without a lord**; that "a lord" can be a Lady; and that three teams have no Tank: The House of Cats, The Hog Roast (every hog there is) and the champion's tiebreaker.

**The balance sweep.** Nothing about the tiers changed, but for **Squash, who is to be "around a 9.2 or a 9.3"**. The owner: "a lot of tanks do like no damage", "you can up the damage on these and maybe make them less tanky", and "I think you were too literal following my friend's notes".
- **Tanks deal a third to twice as much damage and are less tough**: Scruffy 319 a fight (it was 200), Clay Pigeon 267 (134), Quillbacabra 299 (225), Ironback Badger 396 (228) and Lovey 359 (242). Attack went up for all of them, and three got the rest from what they do: Scruffy's howl gives it 2 Strength (and its Block is a d3, not a d4), Clay Pigeon hits back up to 150% harder instead of 100%, and Quillbacabra throws back a whole basic attack instead of half. Protector softens by 15%, it was 25%.
- **Nobody waits half a fight for their special any more**: the slowest chargers (Cream Hog, Cupig, Punchadillo, Lovey, Dovey) and what they do were moved so that it comes more often. Healers, Hunting Fox and Foxy have enough Attack to matter.
- **Honey Trap was worth seven points of power by itself** and is much milder: Sticky is 5% for each stack, up to 3, and an ally gains a Block 15% of the time, if it has none. It is still a debuff that stacks and that you can see. The Honey Badger was at 15.6 before that.
- **Lovey and Dovey** are a D apart and a C together again: his bomb does more damage but opens up only half of whoever it hits, and what they do for each other is a little less.
- **How strong everyone turned out** is on the tier list: every pet is within 0.4 of its target, and none is in another tier than it should be. Squash is at 9.4 (it was 9.1 in the measurement before, with 0.7% less). The variants: Hellberus 9.1, Cupig and Man Boar Pig 8.3, Mad Puss and Honey Badger 8.2, Punchadillo Creed and Ice Mane 8.0, Cavacabra 7.6, Foxy 7.4, Darkwing Duck 7.3.
- **Fights last 10.9 rounds on average**, between random teams at level 1.
- "Fill empty places" takes the strongest pets first, or Squash would always be the one left out.
- What a level adds to each pet (`growth`) was measured again, because Tanks with real Attack gain more from one.
- **How hard the lords are**, as the share of matches won with random farm squads that stand where they do best, give or take 3: Crumb 54%, Applewhite 40%, Fallow 42%, Bristle 36%, Weathervane 33%, Hollow 16%, Cinder 15%, Fang 5%, Storme 4%, Arshfec 0%. The jump is at Lady Hollow, as before. This was a quick test, not `lords.mjs`. Their average levels are lower than they were (1.5 to 3.4), because the teams are so much better made.
- The season was played again, so nothing about it is out of date.
- **A fight could stop with an error**, once in about 13,000: when Man Boar Pig threw its last friend at the last enemy on its own last turn, and both went down. Whoever took that turn has won. This was in the live version too. The tier list and the season were measured just before that fix, which changes no other fight, so only their fingerprints were renewed.
- Fights run about three times as fast in the tools (`listOf` in `data/passives.js`, `bestCells` in `tests/seating.mjs`), with the same results.

### Bees for Honey, asked for by the owner on 2026-12-28
- **Honey's special does a little damage**, that grows in a straight line with the honey it has eaten itself (its own Sweet Tooth). A small buff, with no simulations and no balance patch.
- **Honey never hits anyone itself** (the owner): the enemy is covered in honey, and then bees come for it. The screen shows that in this order, with a short wait in between, for its basic attack too.
- **The tier list waits for the next big balance check** (the owner). Until then `data/measured.js` and `data/placements.js` are from before the bees, and the test that says the tier list is out of date fails on purpose, like the one for the lords' season.

Not confirmed:
- **4 power for every Sweet Tooth**, to every enemy with a Honey Coat (`bees` in `data/pets.js`). At 4 of them that is as much as Syrup's Toxic Terrain. With none, no bees come. It was not measured.
- **The bees are not an attack**: no Block, dodge or Zaptap works on them, and they give the enemies no special charge and break no stone. The damage counts as Honey's. Its basic attack still counts as an attack, as before: only how it looks and its text have changed.
- The bees have a beat of their own after the special, "Here Come the Bees". A fight takes about a second longer for each special, and half a second for each basic attack of Honey's (`waitOf` in `ui/timing.js`).

### A balance check, better tier list texts and a stealth buff for the farm, asked for by the owner on 2026-12-28
Live since 2026-12-28 (the owner). The two secrets, Honey's passive and Sprinkles' favourites, are nowhere in the game's own pages: not on a card, in the rules or on the tier list. They are in the code and in these notes, which anyone can read on GitHub, and the owner is fine with that.
- **Cerberus and Gore Boar are slightly weaker, and Cockatrice is stronger** (the owner). Honey's race is **Buddy Bear**.
- **The tier list says why.** Every pet has four short parts (`data/placements.js`): why it is in its tier, what is good, what is bad, and how to use it, or for a pet of Konga how to beat it. The card shows its place in every number too.
- **The farm pets fit each other better, as a stealth buff**: small changes to their own numbers, so that they relate to each other better, with no big changes and each pet's core as it was. Not something the tier list shows.
- **The owner does not want secret synergies.** Passives that only work between farm pets were built the same day and taken out again.
- **Sprinkles knows what every farm pet likes**, and that is the only secret one: 2 or 3 buffs that do it the most good, and 2 or 3 debuffs it minds the least. **Only its Surprise Party** picks from those, for a farm pet on its own side. Its heals, its special and its comeback give any buff, as before (the owner, later the same day, to tone it down).
  **The tier list is measured without that** (the owner): there it hands out anything, as before (`treats: false` in `simulate`).
  **So are the Umbra timelines**, the share of wins on the result screen and in the Codex (`rules/odds.js`; the owner, later the same day). The fights themselves do count it. Fights saved in the Codex before that keep the number they were saved with.
- **Honey has a stealth passive** against the Honey Badger and any other honey. When an ally has an enemy's honey on it, Honey goes to the nearest one at the start of its turn, trading places if it must, eats all of it, and gets a buff for each bit. "We don't want to make it anything crazy."

Not confirmed:
- **Which favourites** (`treats` in `data/pets.js`): measured in 150,000 fights of farm squads against the lords' teams. Shunt is by far the worst debuff for everyone, then Paralyze and Blind, and Lifebloom is the least useful buff. Anyone who is not a farm pet, and every enemy, still gets any of them.
- **Honey's passive is called Sticky Paws.** It is for Sticky and for the Honey Coat of another Honey, 1% on every stat for each bit (`PAWS` in `rules/tuning.js`), before its usual turn. It shows as Sweet Tooth. Worth 3 to 6 games in 100 against the two teams with the Honey Badger. It is one of a pet's `secrets`: they go off like passives, and no card, page or rule mentions them.
- **How the farm pets' numbers were fitted to each other**: 280,000 fights showed what a little more of each of a pet's five numbers is worth in a squad of farm pets against the lords, and what it is worth in the tier list's mixed teams. Then every pet moved a few percent, most of them 1 to 7, from what only the tier list values to what its friends need, and its power stayed the same.
  - Most pets of the lords hit physically, so nearly everyone has a little more physical defence and less affinity defence.
  - Everyone leans into its own job: Squash (7% more Health) and Lovey (4%) take more hits in front, Fluffy hits harder from behind them (4%) and is a little frailer, Peanut (9%) and Celery (8%) get to their specials sooner, and Syrup hits harder (6%).
  - Against the first nine lords' teams, with no Ace and no special squares, an average farm squad wins about 2 games in 100 more, and every pet gains.
- **What the favourites are worth is a lot more**: with them for everything it hands out, squads with Sprinkles won 43 in 100 of the same games instead of 31. The debuffs were most of that (39 with only those, 35 with only the buffs), because nobody on its own side gets Shunt, Blind or Paralyze any more. With the favourites only at the party it was not measured again: the owner is happy with it.
- **New targets**: Cerberus 7.3 (7.9), Gore Boar 5.3 (5.8), Cockatrice 8.4 (7.9). Cerberus has 2% less Attack and Gore Boar 3%. Cockatrice's special turns each enemy to stone 36% of the time (30%). Hellberus and Man Boar Pig stay where they were.
- **Small nudges of 1 to 3%** for whoever had drifted a little below their target: Watthog, Gnollbacabra, Disaster Duck, Ironback Badger, Mad Cat, Terror Terrier, Hellberus, Mad Puss, Honey Badger, Cavacabra and Foxy. Every pet is within 0.3 of its target now, and Squash and Hellberus are the only two in S.
- **What a level adds was measured again.** Three were off, and have a new `growth`: Honey Badger and Quillbacabra gained too much, and Sprinkles, who is meant to scale well, too little.
- **A bug in the live version too**: a snack that a Mortal Wound turned into a knockout still gave Honey some health, so a fallen pet had health on screen. Fixed (`raise` in `simulate.js`).
- **The lords' season is still out of date**, as before, and its test fails on purpose.

### Bigger bubbles, a new Surprise Party and a new turn order, asked for by the owner on 2026-12-27
No big balance patch. What the owner asked for:
- **Loving Bubble shields for 40**, it was 8. The owner: "something like shield for 80. Well, maybe not that much, but it should be higher than 8."
- **Protecting Husband and Protecting Wife** shield for **25%** of the damage (the owner), they had 5%, and for 30% side by side (8%).
- **Surprise Party** gives everyone on both sides a random buff and a random debuff, "again, excluding the ones that are unreasonable". They come from the same two lists as everything else Sprinkles hands out (`RANDOM_BUFFS` and `RANDOM_DEBUFFS`), so no Stun.
- **Sweet Tooth is one of the buffs Sprinkles can hand out**, with everything it does: 2% on every stat for the rest of the fight, each time.
- **Honey Buddy Bear is called Honey.** The id is still `honey_buddy_bear`, and its race is Buddy Bear since 2026-12-28.
- **Poison does 4 a stack (3) and Burn 12 (9)**: "slightly increase the dot damage". Bleed stays at 4.
- **Man Boar Pig's throw**: the ally it throws takes **half the damage of the blow**, whatever its own defences. It was a hit of its own with 45 power, which did far less.
- **Ice Mane's legendary passive is First Frost** now, in place of Deep Freeze: its whole team goes, then the whole enemy team, every round. "You could balance that however the hell you need to balance that."

Not confirmed:
- **Both Lovey and Dovey have the 25%.** The owner said "wife protecting husband", and the two passives have always had the same numbers.
- **What paid for the shields**, to keep the two a D apart and a C together: with a shield of 50 and nothing else changed Dovey was at 4.4 and the two together at 6.3, a B. So Loving Wife heals Lovey for the same amount wherever he stands, no longer twice as much side by side. Dovey has about 7% less
  Health, Attack and defences, and Lovey about 1.5% less.
- **There is one party a fight**, however many Sprinkles there are, and Goose Goons get nothing. The MVP count gives nobody points for a turn that the party cost Sprinkles' own team.
- Sprinkles did not need any other change. Where she stands matters now, so she has a seat in `tests/seats.js`.
- **What paid for Poison and Burn**, so that everyone stays in the owner's tiers: poison alone was half of Syrup's damage already, and with 4 a stack Syrup went from B to A (7.5). It has 8% less of every stat now. Fluffy and Emboar lost 1 to 4%.
- **The throw**: "half" is half of the number on the screen, also when that is more than the enemy had left. When it throws an enemy at another one both are still hit alike. It has 5% more Health and 17% more Attack for it, or it would be a B.
- **First Frost**: the name. It lasts as long as Ice Mane stands on the board, and from the very next turn after it falls the teams take turns again. With one on each side nothing changes. Kill Command does not get ahead of it, and is the first of its own team then. Whoever is Slowed still goes last, on both sides.
  Ice Mane was at 9.1 with it, so it has 2% less Health and 6% less Attack. A sign under the round says whose team goes first.
- **Nothing gives Frozen any more.** It is `retired`, only for recorded fights.
- **How strong everyone turned out** is on the tier list: every pet is within 0.3 of its target, and none is in another tier than it was. Sprinkles 7.7, Ice Mane 7.9, Man Boar Pig 8.1, Syrup 5.7, Lovey and Dovey 2.8 apart and 4.9 together. What a level adds to each pet (`growth`) was not measured again.
- **The lords' season is out of date**, and its test fails on purpose: Emboar, Man Boar Pig and Ice Mane are in lords' teams. The owner has not asked for it to be played again (see Balance).

### Six new variants and editable teams, asked for by the owner on 2026-12-27
Every lord is to have a variant that their team is built around. The owner sent six pictures, and **works out the teams in the game**, so the league's teams can be edited there.
- **Punchadillo Creed**, **Honey Badger**, **Man Boar Pig**, **Darkwing Duck**, **Cavacabra** (the pale, blind Chupacabra from a cave, with broken chains) and an ice lion the owner left us to name.
- **Every variant is tier A, and Hellberus alone is S. Darkwing Duck is the lowest of the variants**, and still an A. They are, since the big balance sweep. What this section says about drafts, Honey Trap's numbers and how strong they are is from before it.
- **Honey Badger**: its legendary passive is **Honey Trap**, much like the Rainbow Road. Enemies who cross it get a debuff to their attack, and allies who cross it gain Block "or something like that". Its curtain gets a honeycomb look, and its special may be slightly stronger.
- **Darkwing Duck**: **two attacks every turn, each on a random enemy out of those that can be targeted. It ignores taunts.** Its special **attacks every enemy once**, and no longer has the three hits of the plain one (the owner's second word on it).
- **Punchadillo Creed**: **Lights Out**. When it attacks an enemy that is stunned, it does massively more damage, and knocks it back if there is room.
- **Cavacabra**: a passive about being blind. It does not pick targets the usual way. It attacks **one random square of the enemy's nine, for massive damage**. It rolls a d10 first, and **on a 1 it hits an ally next to it instead**, if there is one.
- **Man Boar Pig throws pets** (the owner: "this is hell of extra", and "we're going to want to think about this a little bit"). It is **its special**, in place of Bone Lance (the owner). On its other turns it attacks as usual. Built on the same day:
  1. If it is not in the front line, it moves up to the front, next to an ally.
  2. It grabs that ally and throws it at a random enemy: **massive damage to the enemy, some damage to the ally**. The ally bounces back to its own side.
  3. **With no allies left**, it goes to the front if it can, locks eyes with the closest enemy, walks over to it, grabs it and throws it at another enemy. **Both take a ton of damage.**
  4. **With one enemy left**, it throws that one into the ground.
  - **A weak ally can be knocked out by being thrown** (the owner).
  - Not confirmed: with a full front it trades places with the ally in front of it, it takes the healthiest ally beside it, or the nearest one with nobody beside it, and the numbers: 200 power for the enemy and 45 for the ally, 150 for both when it throws an enemy, 220 into the ground. Its name, **Fastball Special**, too.
- **How the throw should look** (the owner wants to see it come up to the front, pick someone up, throw them, and have them bounce). One beat of the fight for each part, so each can be read at 1x (`THROWN` and `flightOf` in `ui/poses.js`, and the end of `newcomers.css`):
  1. *Walks up*: Man Boar Pig moves to the front cell, with hoof tracks behind it, as others do when they change cells.
  2. *Grabs*: it reaches over, and the one it grabs is lifted above its head, wriggles, and leaves its shadow on the sand. Against an enemy, both turn to each other first and a line flashes between their eyes, and then it runs across.
  3. *Throws*: the thrown one spins through the air in a high arc, with its shadow running along below it, and lands on the target with the biggest burst in the game. Its health bar stays behind in its own cell, so nothing covers the others.
  4. *Bounces back*: off the target, one hop on the sand between the squads, and a landing in its own cell with a puff of dust. An enemy that was thrown bounces back to its own cell too. Into the ground is a slam where it stands, with cracks and a shake.
- **Ice Mane**: **Deep Freeze** (the owner chose it out of three). Hitting an enemy that is Slowed already freezes it, and it loses its next turn.
- **One lord has Cockatrice as the Ace instead of a variant.** With ten variants, that leaves one variant without a lord.

What is built (live since 2026-12-27):
- **All six are in the game as a `draft`** (`data/enemies.js`): any team can have them, but they are not on the tier list and nothing is measured with them. Until their own abilities are in, they fight like the pet they come from, with its stats. The screen marks them New.
- **Honey Trap**: honey lies between the squads as long as the Honey Badger stands. An enemy who crosses it for a melee attack gains 1 **Sticky**: all its attacks are 10% weaker for each, up to 5, for the rest of the fight. An ally who does gains 1 Block, up to 3. **It has to be a debuff that stacks and that you can see on the pet** (the owner, 2026-12-27). It was Weaken at first, which the same attack used up before anyone saw it, and Block without an end, up to 26. **Honeycomb Curtain** has 32 power and 5 for every Block (Steel Curtain has 28 and 4).
- **Editing the league** (`ui/LordEditor.jsx`, from "Edit teams" on the league page): name, colour, words, the three teams, levels and the Ace. A match that is open goes on against the teams it began with. "Original teams" takes an edit back.
- **Free build**, a page of its own (`FreeBuild.jsx`): any pets on both sides at any level, the same one more than once, with teams to save and load. It counts for no record.
- **Edits stay on the device** (`useWorkshop.js`), because the shared save holds only 4096 bytes. "Copy teams" gives them as text, for another device or to put into `data/lords.js` for everyone.

Built after that, and live since the same day:
- **Darkwing Duck**: **Let's Get Dangerous**, two attacks a turn, each on any enemy at random, and no taunt sticks to it. Its special is **Terror That Flaps**, one attack on every enemy with 40 power.
- **Cavacabra**: **Blind as a Bat**. The d10 is shown in the fight. On a 1 it hits an ally next to it for its usual damage, and otherwise one of the nine enemy cells for three times that, or nobody if the cell is empty. It cannot be made Blind, and a distraction or a taunt does not change where it swings. Its special, Single Out, still knows who it goes for.
- **Punchadillo Creed**: **Lights Out**, three times the damage to whoever is stunned, with its special too, and they fly back along their row as far as there is room. Nobody behind them is hurt by that.
- **Ice Mane** (Deep Freeze was replaced the same day, by First Frost): Frozen is a status of its own, and not a stun: who cannot be stunned can be frozen, and nothing clears it before the turn it costs. It uses up every Slow on the enemy, or Ice Mane would hold one enemy in ice for the whole fight. It has teeth and crystals of ice instead of lightning, and its special is **Glacial Fang**.
- **A first look at how strong they are**, level 1 in random teams, on the scale of the tier list (an A is 7 to 9). The balance pass has to bring them there: Honey Badger about 13.7 (wins 84%), Darkwing Duck 10.6, Cavacabra 6.8, Punchadillo Creed 5.6, because Lights Out only comes about once a fight.

Not confirmed: those names, the numbers, that Punchadillo Creed goes for a stunned enemy first, the name **Ice Mane** (after Thunder Mane and Solar Mane, and it sounds like Iceman), that it comes from Thunder Mane, the numbers of Honey Trap and Honeycomb Curtain, levels up to 10, and that farm pets can be in a lord's team too.
- **No balance pass until all of this is in** (the owner). Squash is at 10.3 instead of 9.5 since Big Pawnch knocks back whoever it knocks out: leave that for the same pass.

### Cupig's new passive, asked for by the owner on 2026-12-27
- **Too Cute to Hurt** (legendary) takes the place of Overflowing Heart. An enemy whose attack has a single target picks Cupig twice as often as anyone else it could pick, and that attack does **50% less damage** to it (the owner's number). Attacks on an area do neither.
- **Caring Heart, Big Softy and Cream Puff** are as Cream Hog has them. It draws attacks away from its team, so it stands in front.
- Its target is 8.5, next to Mad Puss: the owner wanted it "really, really good".

Not confirmed:
- **No Tank covers Cupig** from an attack it draws, or the Tank would take half of that away again. Whoever goes for someone in particular, like Mad Cat for the backline, still does, and only then does Cupig draw it among those.
- **An attack with a single target** is one whose shape is a single cell. The bites of Cerberus, Gore Boar's and Watthog's jumping lightning are not. A blow that Big Softy takes for an ally is not halved either.
- **Its healing came down to Cream Hog's**, a little below it (44 for a heal, it was 62), because with the old one it was at 11. It has 624 Health, a little more than Cream Hog.
- A softened blow lands in a pink cushion with hearts instead of the mark that attack usually leaves.

### The league made anew, asked for by the owner on 2026-12-27
A quick first guess, and **nothing about it is balanced yet** (the owner: "very quickly", no testing). It follows what the owner said about the teams before it:
- **Strong themes, and doubles only where the owner likes them**: Crumb and Lady Hollow stay as they were, Bristle has the three badgers, and the champion his two Cerberus. Every other team is five different pets.
- **Every Kongan pet is in some team**, and the four newest are in 18 places in the ten stables. The lower lords have the pets of tier C and D.
- **The hogs are with Lord Cinder now**, one of each. **Each variant is with one higher lord, as the Ace**: Mad Puss Lady Hollow, Foxy Lady Fang, Cupig Lord Storme, Hellberus Lord Arshfec.
- **Lord Arshfec's tiebreaker** is Hellberus, both Cerberus, Royal Grouse and Cockatrice, as "something that's really annoying".

Not confirmed: every theme and name, who has what, and the levels, which are guesses next to what each lord had. Trotter and Bristle traded places, because Trotter has weaker pets without the hogs. The season is a quick one, with 150 fights for each game instead of 1,200 (`lords.mjs --season 150`).

### The four new pets, asked for by the owner on 2026-12-27
`TypesNewer.txt`, with two new keywords. The owner sent the four pictures. The pets are **Jackalope** (Stunner, D+), **Clay Pigeon** (Tank, D), **Cockatrice** (Stunner, A) and **Stellar Peacock** (Healer, C-).
- **Taunt**: on its next turn a pet has to make a basic attack on whoever taunted it, in reach or not, and cannot use its special. **Petrify**: no turns and no special charge until an attack hits it, for double damage. Burn, Poison and Bleed do not break the stone.
- Clay Pigeon's special is called **Useless Rock** (the owner), not Clay Birdy.
- The owner wanted them fitted in quickly, **without a big round of balancing**. So only they and the Badger were fitted to their tiers, and nobody else was changed.
- **Ironback Badger is a B- now, 5.3** (the owner), up from C-: Steel Curtain has 28 power and 4 for every Block (22 and 3), and 3% more Health and defences.

Not confirmed:
- **What differs from the notes, because with those they were far too strong** (Cockatrice won 89% of its fights): only the target of Stone Breath gains a Stun Counter, not everyone in the square; Gaze of Cockdusa petrifies 30% of the time instead of 50%;
  Target Practice takes off 75% of the damage instead of 90%; and the Peacock's aura is 15%, its road heals 17 each way, and Bright heals 9.
- **Lightning Reflexes** keeps off everything that comes with an attack on an area, not only the damage. An attack that jumps from pet to pet, like Watthog's, is not one on an area.
- **A Taunt** is used up by that turn, also when the turn is lost. Without the taunter it does nothing.
- **Petrify can be cleansed**, unlike a stun. A petrified pet does not dodge. Thunder Mane cannot be petrified by Stun Counters, but the Gaze works on it.
- **Accelerate** is not a buff: nothing takes it off, and it goes on adding up. Every one of its attacks picks a target anew.
- **The road** is crossed by melee attacks only, specials too. The Weaken lands before the blow, so it already counts for that one. It outlasts the Peacock.
- **The Useless Rock has a picture we drew ourselves**, as a placeholder.
- What a level adds to them (`growth`) is 1 for all four, and has not been measured.

Their looks are in `ui/newcomers.css`, by the rules under Look. A petrified pet turns to grey stone where it stands, and the road is painted on the sand between the squads.

### The smart tier list, asked for by the owner on 2026-12-27
The owner wants the tier list to be smart in how it computes, and no support "randomly on an island". Everything about it is new, and everyone was balanced again with it.
- **Every pet stands where it does best** (`tests/seating.mjs`). Nobody wrote down where that is: it is learned from 115,000 fights in all kinds of layouts (`learn.mjs`, saved in `tests/seats.js`). A team then takes the best of its 15,120 ways to stand, without a look at the enemy.
  Before, melee pets stood in front, everyone else behind, and the row was random. That was hardly better than any cell at all: it won 51% against that. The new seating wins 58% against the old one, as much as a player who
  tries 16 layouts in practice fights against the very team it is about to meet, and against that player it wins half.
- What it learned: Tanks belong in the open, and Quillbacabra most of all. Fish Sticks, Celery, Disaster Duck, Weasler and Royal Grouse belong behind somebody, the melee ones too, since a pet attacks as well from any cell. Lovey stands next to Dovey.
- **No Healer or Support is ever on an island**, open to melee attacks with nobody next to it. That costs no wins, so it is a rule.
- **Targets the owner changed**: Celery down to the top of C (4.9), Syrup and Peanut a little weaker, in the middle (5.7 and 5.6), Fluffy and Fuzzy very high in B (6.8). Mad Cat and Terror Terrier went from 4.8 to 4.7, so that Celery is above them.
- The owner: things in the friend's notes can be moved around, they do not have to be followed perfectly, above all to get the balance right.

Not confirmed:
- **Some healers and supports still stand in front, next to somebody**: Dovey, Mosstiff, Cream Hog, Syrup and Hunting Fox, because their team wins more that way. They are up for 8 to 10 rounds of 11. Always hiding them behind someone would cost 2 wins in 100. Weasler and Royal Grouse stay covered.
- **Only teams that somebody would pick**: one Healer, two Supports and two Tanks at most, and two pets that fight, one of them an Attacker. That is 9 in 10 random teams. The friend's notes say "every possible team comp", but the odd ones only held Tanks and Healers down, by up to 0.7.
- **Sprinkles and the variants are guests.** Each is measured in fights of its own, and nobody else's result counts there. She was in 3 of 10 fights and undid everyone's placing, and the variants pushed the others down though they are on a list of their own.
  She moves nobody any more, but still is one: a team has one Healer at most, so the other healers would only ever meet her as an enemy. With her in the field Mosstiff and Cream Hog looked half a point weaker than they are.
- **Lovey and Dovey** apart are only measured in teams without the other one.
- **Who had been misjudged**, before anything was changed: Fish Sticks 6.4 (it was 4.1), Quillbacabra 6.3 (4.4), Mad Puss 9.8 (8.7) and Fluffy 7.5 (6.3) were far better than they seemed, and Cerberus 6.8 (8.1), Punchadillo 3.3 (4.5), Ironback Badger 3.1 (4.0), Chupacabra 3.4 (4.4), Terror Terrier 3.8 (4.7) and Fuzzy 5.9 (6.8) worse.
- **What changed to put them right**: mostly 1 to 9% on Health, Attack and defences. Rivalry gives 30% (was 25%), Rending Fangs has 128 power (118), Quills are 3 to 7 a hit (4 to 8) and 40 from a trap (46), and Loving Husband takes 13% off side by side (16%).
- What a level adds to each pet (`growth`) was not measured again. Do that with the new pets.

### The lords' teams with more personality, asked for by the owner on 2026-12-27
**The owner does not like these teams either, and wants most of them remade**: too many doubles, and the wrong pets with the wrong lords. What to do is in `NEXT.md`.

The owner did not like the teams of the big patch: not enough personality. **These replace them. Levels come later** (the owner).
- **A lord can have the same pet several times.** Your own squads cannot. With several of the Ace's kind, the Ace is the one furthest in front, and then nearest the middle (`aceCellOf` in `rules/formation.js`).
- Asked for by the owner: a team of nothing but pigs (Trotter), two of each lion (Weathervane), three badgers (Bristle), and for the champion one team with two Cerberus and another with Hellberus and no Cerberus. The first lords have the most pets of tier C and D. A test checks all of this.

Not confirmed:
- **Every other team**, each round one idea. Crumb: three ducks, and three Scruffies. Applewhite: three Mosstiffs in an overgrown orchard, and the thieves who came for the apples. Bristle: two foxes hidden among his badgers, and three Punchadillos. Trotter: scavengers next to his pigs.
  Weathervane: a team that lets nobody move next to her lions. Hollow: Caracalamity and four Mad Cats, and foxfire with two boars in the dark. Cinder: all fire, and Bleeds that never stop. Fang: four Baltos who all go first, and five different hounds.
  Storme: three Watthogs with two Thunder Manes, and all birds, whose Goose Goons fill the board. Graves: Hellberus with pets that make knockouts come fast, and the two Cerberus with a Badger between them.
- **Bristle and Trotter traded places**, because the pigs are all tier B. The champion's tiebreaker team has Hellberus and both Cerberus.
- **Levels are not tuned.** Every lord only has the average level they had before. In a quick look with farm pets placed at random, The Cuddle Pile and The Sett were far too easy (won 89% and 82%), and The House of Cats (5%) and The Pack (2%) much harder than the teams around them.
- **The records in the league are from the old teams**, and so is the order of the ladder. The test that says the season is out of date fails, and should until the levels are done and the season is played again.
- Since teams share their work out more evenly, 83% of MVPs are from the side that won, and it was 90%.

### The big patch and the new league, asked for by the owner on 2026-12-26
The lords' teams described here were replaced on 2026-12-27: see above.

The focus is on two groups for now, and everything below was built on 2026-12-27.
- **Farm pets** is the name for what used to be Virgil's pets, and **Kongan pets** for the pets of Konga. The region is spelled Konga everywhere, as in the friend's notes (it was Conga here and there).
- **Five pets are hidden**, because they are not in the notes: Dragon Turtle, Milk Truck, Necrodoodle and the two wild Hellhounds. They are `shelved` in `data/enemies.js`: only in the unit guide, under "In the works", in no lord's team, and
  not measured. Take `shelved` off to bring one back. **Hellberus stays** (the owner).
- **Madcap got a better name and a small buff** (the owner asked for both; the name Caracalamity is ours, the owner has seen it and not said no). The id is still `madcap`. It comes back from every knockout with 1 Strength, and its target went from 7.9 to 8.5.
- **Every pet was balanced again**, with the friend's notes as a guideline and not as rules. First each got stats that fit the words in the notes next to everyone else's: Gnollbacabra now really has high Attack, the Badger more health than Balto's
  "high", and Hunting Fox the lowest Attack of all. Then moves and passives were tuned until each pet was as strong as its tier, so what a pet does carries more of its strength than before.
- **Tiers**: the Kongan pets, Fish Sticks (C-), and Lovey and Dovey (D apart, C together) follow the notes. Peanut is B+: B on its first card, and the owner raised it on 2026-12-25. **Nobody has given Celery a tier.** It is at 5.3, a B-, up from 5.0. Not confirmed.
- **Two counters were far too hard, and are softer now.** Thunder Mane won 13 in 100 fights more than it should against teams with Peanut, and Solar Mane as many against Fluffy; now it is about 10 and 7. Thunder-Charged gives each of its three only if Thunder Mane has none of it, and
  Lightning-Fang does more by itself and less for every Stun Counter. Heat Shield takes off half the Burns of its allies instead of all, and gives Strength only if Solar Mane has none.
- **The lords have only Kongan pets**, the first ones mostly those from the bottom of the tier list, and it climbs from there. One lord has Caracalamity, and the best team has Hellberus (the owner).

Not confirmed:
- **Who has what**: Caracalamity is Lady Hollow's, who is from Konga now and keeps cats. Cerberus and Royal Grouse start with the seventh lord. All 21 Kongan pets in play are in somebody's stable.
- **How hard they are**, as the share a careful player wins, give or take 5: Crumb 62%, Applewhite 51%, Trotter 49%, Bristle 51%, Weathervane 43%, Hollow 19%, Cinder 16%, Fang 5%, Storme 1%, Graves 1%. The jump is still at Lady Hollow.
  This was a shorter test than `lords.mjs`, with the same kind of player. Levels are lower than before for most, because the new teams work together better: 2.4 to 2.8 for the first six, then 3.2, 3.3, 3.7 and 4.3.
- **Cinder does better than Storme in the season**, though he is easier for you. His Bleed and Quills team beats most other lords. As before, the season is not how hard a lord is for you.
- **The season was played again**, since the teams are new. That lifts the hold of 2026-12-25 on `lords.mjs` for this patch only.
- What a level adds to each pet (`growth`) was measured again too, because the stats changed.

### The stun nerf, asked for by the owner on 2026-12-30
"nerf to stun in both little guys and pet battler. units canot gain stun counters until end of turn AFTER they missed due to stun"
- **Built in the engine both games share** (`recovers` in `rules/simulate.js`), so it counts here and in the Redux. The original Pet Battler (`src/Pets`) was left alone.
- A unit that loses its turn to a stun gains no Stun Counters until its next turn is over. "Immune" comes up over it when one does not stick.
- Not confirmed: it gains none while it is still waiting to lose that turn either. Before, those were cleared with the turn, but a third one set off what goes with a stun once more, and could turn it to stone.
- Not confirmed: what stuns at once, without counters, still does (Big Pawnch, Sonic Swan Song, Tussle), and a lost turn to stone, Paralyze or Shunt gives no such rest.
- What it did, in 4,500 random fights with the old rules and the new: turns lost to a stun went from 4.3 to 3.9 a fight, and those right after another one from 0.20 to 0.05. Fights last as long as before. Peanut and Jackalope win about 2.5 points less, Punchadillo 1.4, and nobody else moved by more than 1.5. No stats were changed, and the tier list was not measured again.

### The balance patch, asked for by the owner on 2026-12-26
- **Distracted** (changed again since: see the third notes): half the basic attacks of a Distracted pet go for a random other cell than the one it meant to, in reach or not. Before, they always went for an empty one. The bar and the log say "Goes astray", and the hit itself looks like any other.
  - Not confirmed: all eight other enemy cells are as likely, and an empty one is a miss, also for an attack that hits a shape. A shape lands around the new cell as it would around any target, so it can still touch the pet it was meant for. It never hits the attacker's own side. With both blades sharp, Celery's second blow goes for the pet it first meant to hit.
- **Stun**: a turn lost to a stun clears the stun and every Stun Counter. A stun no longer piles up, so its badge has no number. A pet can still be stunned anew before its next turn. (Since 30 December 2026 not by Stun Counters: see "The stun nerf".)
- **Cerberus and Hellberus**: Twin Heads only bites the unit beside the target when nobody stands in front of that one. Basic attacks only (the owner): Twin Fang and Hellfangs still hit the whole column.
- **Celery** looks at the enemy now: its picture faces left, and the card said right (`faces` in `data/pets.js`). The Pet Battler was left alone.
- What it did, in 3,000 random fights with the old rules and the new: turns lost to a stun right after another one went from 0.44 to 0.16 a fight, and turns lost to stuns from 4.7 to 4.4. Misses went from 1.5 to 0.8 a fight, with 0.6 hits on someone else. Cerberus and Hellberus bite two in 48% of their basic attacks, down from 59%. Fights still last 10.4 rounds.
- What it did to the pets, in wins: **Hunting Fox 40% to 33%**, by far the weakest then (fixed with the third notes). Fish Sticks, Terror Terrier, Peanut, Punchadillo and Thunder Lion lost 1 to 2 points, and Cerberus about half a point. No stats were changed.

### The third notes, asked for by the owner on 2026-12-26
`Types1.txt`, with one new keyword, three new pets, and new abilities for Lovey and Dovey. The other pets in it are as they were.
- **Blind**: the next basic attack misses, and nothing that comes with a basic attack happens: no Heal Charge, no Flame Geyser.
- **Ironback Badger** (tank), **Solar Mane** (B) and **Royal Grouse** (A) with its two **Goose Goons**. The owner sent pictures for all of them, and a new one for Chupacabra.
- **Lovey and Dovey**: Lovey attacks with affinity now, and Dovey is a Healer. Each one's special sets off the other's when they stand side by side, for free. It does not call back, or it would never end.
- **Their new pictures should be very large**, as much of the space as possible without looking odd next to the others (the owner). They are as tall as their cell has room for, and their tails hang behind their own health bars (`sink` in `data/cards.js`). The heart between them is drawn in front of them.
- **Every pet got a stat line of its own**, and every Healer heals for an amount of its own (`hearts`): Mosstiff 82, Sprinkles 78, Cream Hog 70, Dovey 36.
- **Hunting Fox and Distracted: a middle ground** (the owner: the last patch "killed it"). Still half the attacks of a Distracted pet go astray, but half of those now hit an empty cell for sure, and only the rest can hit someone else (`DISTRACTED_EMPTY`). It also has more health,
  defence and special charge. It went from 1.4 to about 4.3, which is C, as in the notes.
- Thunder Mane's Lightning-Fang does more by itself and less for every Stun Counter, because it beat teams with Peanut far too often.

Not confirmed:
- **The Badger's second passive is called Hold the Line.** The notes call both that and its special Steel Curtain. Its tier is empty in the notes, and it is at 5.4, a B like Cream Hog. The owner wanted it down at C-, about 4.2 (2026-12-27), and since the fourth notes it is.
- **Numbers that differ from the notes**, because with those the pets were far too strong (Royal Grouse 12.7, Solar Mane 10.2, the pair 9.9): Sun Spot blinds half the time instead of always, and Loving Husband takes 15% off, or 25% side by side, instead of 25% and 50%.
  Lovey and Dovey have a low Special charge, because each special counts for two when they stand together. Goose Goons have less Attack than "medium", and Knighting adds 8% to every stat.
- **Minions** (`data/minions.js`) are not pets: heals that pick someone and Big Softy pass them by, knocking one out feeds nobody, and they cannot hold a fight alone. Their damage counts for Royal Grouse. The Goons' special has no name in the notes and is called Royal Service.
- **A stunned Lovey or Dovey** does not answer the other's special. **Surrendering** knocks out Royal Grouse and its Goons.
- **Heat Shield** gives 1 Strength each time an ally gains Burn, however many stacks it was.
- **Sprinkles** does not hand out Blind.
- **None of the three is in a lord's team yet**, like Cream Hog and Madcap.

### The second notes, asked for by the owner on 2026-12-26
The owner downloaded a second version of the friend's notes. The 16 pets in it are as they were. New are three keywords and three pets, and the owner
sent new pictures for Gore Boar, Mad Cat and the healing hog, and one of a slim Mad Cat.
- **Slow**: takes its turn after everyone who is not Slowed, on both sides. **Disoriented**: at the end of its turn it moves to a random free cell of its own
  grid. **Vulnerable**: 50% more damage from the next basic attack. Each uses up one stack.
- **Fish Sticks** (C-, the friend's words): a stunner that can hit anyone, with water affinity attacks. **Sonic Boom** gives 1 Disoriented with every basic attack. **Sonic Swan
  Song** stuns whoever knocks it out, with 1 Disoriented and 1 Vulnerable. **Sonar Wave** runs down its own row, after moving within its column to where it hits the
  most; more enemies mean more damage; and it gains 2 Block for each one it stuns. With nobody to hit it waits.
- **Thunder Mane** (B) is what Thunder Lion was: an Affinity Attacker now, not a Stunner. **Thunder-Charged**: cannot be stunned, and gains 1 Energized, 1 Strength and 1 Block when an ally
  is. **Electro-shock**: 1 Slow with every basic attack. **Lightning-Fang** takes every Stun Counter off its team and does more damage for each.
- **Cream Hog** (B-) is new: a healer with very high health. **Caring Heart**, **Big Softy** and **Cream Puff** are as in the notes.
- **The slim Mad Cat is a variant** (the owner): more frail than Mad Cat, with a legendary passive that lifts it to A.
- **Peanut, Punchadillo, Terror Terrier and Scruffy** gained 3 to 5% on their stats, and Fuzzy, Dovey, Syrup, Celery, Milk Truck and Gnollbacabra lost 1 to 7% on some of theirs. Thunder Mane hands out no more Stun Counters,
  which made every other stunner weaker, and this puts them back at their targets. Hunting Fox was left alone.

Not confirmed:
- **Madcap**, the name of the variant, and its passive **Nine Lives**: when it would be knocked out, by anything, it rolls a six-sided die, loses that many of its nine lives, leaps to a random free cell and gets back a ninth of
  its health for each life left. It gets away 1.4 times a fight on average. Without it, Madcap would be a D (1.8, and it is at 7.6 with it). It has 30% less health than Mad Cat, 22% lower defences and 4% more Attack.
- **Thunder Mane takes Thunder Lion's place**, id and picture: the notes describe a Balto bred for lightning, and that is what the picture shows. Cream Hog did not take Milk Truck's: the notes say "previously" where a pet replaces another one.
- **Cream Hog and Madcap are in no lord's team yet**, so you only see them in the unit guide, the rules and the tier list. The owner asked for the lords to be left alone.
- **Slow beats Kill Command**: a Slowed Balto goes last. A lost turn uses up Slow, but not Disoriented. Whoever knocks out Fish Sticks on its own turn moves at the end of that same turn.
- **On Thunder Mane Stun Counters go on adding up**, past three, until its special uses them.
- **Big Softy** works once a fight, for the first ally, and only against attacks. The ally keeps its health and shield, and whatever comes with the blow lands on Cream Hog too. Heal Charges and Cream Puff clear a kind of debuff with all its stacks.
- **Cream Hog** has low Attack and a very low Special charge. With more it was as strong as Fruit Punch: Big Softy alone is worth 1.6 points of power, and the special as much again. Big Softy goes off in 9 fights out of 10.
- **Sprinkles** does not hand out the three new keywords.
- The lords whose teams have Thunder Mane (Weathervane, Storme and Graves) are a little easier than the numbers below say. The lines about their teams were corrected, and no team or level changed.

### The lords' new teams, asked for by the owner on 2026-12-25
**These teams were replaced on 2026-12-27**: see "The big patch and the new league". The owner asked for teams whose pets work together, and for the top lord to have a Conga team with Hellberus as its Ace. The rest is not confirmed:
- **Every team has an idea**, said in the line above it in `data/lords.js`: for example stuns from several pets at once, Bleeds and Quills for pets that hit often, or a support that charges slow specials. Keep those lines true when a team changes.
- **Lord Graves is from Conga now**, so nine lords are, and only Lady Hollow is from Eldrazi. It has three wild pets left, so she keeps the two Hellhounds in both teams.
- **Levels**: six lords kept theirs. On 2026-12-26 the owner asked for the lords out of place to be fixed. Average levels went from 3.2 to 2.7 for Trotter, 2.6 to 2.2 for Weathervane, 3.2 to 3.5 for Hollow and 3.1 to 3.9 for Cinder. No team changed.
- **How hard they are now**, as the share a careful player wins, give or take 3 to 6: Crumb 54%, Applewhite 58%, Trotter 52%, Bristle 56%, Weathervane 50%, Hollow 21%, Cinder 16%, Fang 10%, Storme 3%, Graves 0%. The first five are close matches, the jump is at Lady Hollow again, and from there it climbs to Graves, who won all 240 matches.
- **The records in the league are from the old teams**, and so is the order of the league.

### Chosen while building the notes on 2026-12-25, not confirmed
- **Poison** wears off like Burn: every stack has a 1 in 3 chance to go after each round. It does 3 a stack, and 4 since 2026-12-27.
- **Supports** also still charge their allies when they act, by 5. The notes do not mention it.
- **Two Terror Terriers** do not hand Stun Counters back and forth: the second lets them drop.
- **A decoy** (Red Herring) covers others and can be hit, but takes no turns, and a squad with only decoys left has lost. Its picture is a painted wooden fish on a post, with the same eye as the ones in Hunting Fox's tail.
- **When the last Red Herring falls, the Distracted it gave at the start of rounds goes with it** (the owner, 2026-12-25, who saw pets miss long after it was gone). Whoever knocks one out still gains 1, and what Hunting Fox gives with its attacks and dodges stays. Other stacks are used up first. In the rules such stacks are `lent` (`takeBack` in `simulate.js`), and a pet that has none left shows "Focused". In 700 fights, misses after the last herring fell went from about 1,800 to about 1,170.
- **Fade is now Block**, the same thing. Advantage, Disadvantage, Powerful and Stunt are gone: Ground Pound gives Weaken, and random buffs and debuffs come from the new keywords. The old ones stay in `data/statuses.js` for recorded fights.
- **Hellberus** has Cerberus's new passives and special.
- Ids are still the old names (`famine_wolf` is Chupacabra, `bone_boar` Gore Boar, `felightning` Hunting Fox, `bellybummer` Weasel Wheeler, `wild_cat` Mad Cat, `mega_chicken` Malady Mallard). Their pictures are new: see Look.
- Dragon Turtle and Milk Truck are not in the notes. Three empty templates at their end may be meant for them.

### Chosen while building Peanut and Celery on 2026-12-25, not confirmed
- **Peanut's first passive** had no name, and is called Rolling Thunder.
- **The storm outlasts Peanut**: it strikes for its three rounds even if Peanut is knocked out. It lasts to the end of its third round, so there is a full round after the last strike to feed it. About one fight in 14 with Peanut sees a full storm. Its bolts are not attacks: no advantage, no Block, no dodge.
- **Peanut was far too strong with stats to match its words** (13, against 6.6), nearly all of it from Storm Warning and T-Storm. Attack and Special charge sit at the low end for it, and the bolts do little damage.
- **Slice and Dice**: hitting Slice adds 2 Bleed. Dice strips buffs before the blow lands, so a Block does not help. Heal Charges, Punch Drunk and a tantrum are not buffs. X-Saber marks everyone it hits too. A mark does not stack.
- **Mortal Wound** does 20 damage and turns away one whole heal, whatever its size, and it can knock out. Nothing happens when a heal would do nothing. Cleansing clears it before the heal, so Dovey and Milk Truck are the answer to it. It takes the place of Sliced among Sprinkles' random debuffs.
- **Both blades sharp** doubles basic attacks only, not X-Saber. If the first blow knocks its target out, the second goes for someone else.
- **A tantrum over X-Saber** is rare: about one fight in 50 with Celery, mostly late, when few enemies are left. After one, Celery takes no charge from anyone, and a fallen Support's charge goes to another ally.

### Chosen while bringing back the dice and making fights longer on 2026-12-25, not confirmed
- **Damage roll**: every hit rolls a d20 (`rules/dice.js`). A 10 is normal damage and every point is worth 4%, so 64% to 140%. With advantage you roll twice and keep the higher, which is 13% more on average, and with disadvantage the lower, 13% less. It was 15% flat. Only Attackers have either.
- **Special charge roll**: a die with as many sides as the pet's Special charge stat, every turn, as in the Pet Battler. Supports roll twice and keep the higher. That is half of the flat amount pets gained before, so specials did not double along with fights: a pet now fires 1.6 before it is knocked out, up from 1.15.
- **Siphon Shunt Spectacle** rolls Weasel Wheeler's charge die once, not twice: the notes give Supports two dice for "each turn". Every enemy loses that much.
- **What you see of the dice**: the bar at the bottom shows every roll for one or two targets, and the log shows them all. On the field a die shows only for advantage and disadvantage. "Ready" now means the next action is certain to be the special, and a pet's card gives the chance.
- **Fights last 10.5 rounds on average at level 1** (8 in 10 take 7 to 14, the longest 16) with Stagnation after round 10. It was 6.3 before. The reason is Health, a little over double for everyone. What piles up was slowed down to match: Punch Drunk is 6% a round (was 10%), Quills are 4 to 8 a hit (8 to 14) and 40 from a trap (70).
- **A level** adds 8% Health, 10% Attack and 10% to heals, shields, burns, poison and damage thrown back (Attack and the rest were 16%), times the pet's own `growth`. In longer fights the stronger side wins more often, so the old numbers made every lord harder. With these the lords are as hard as they were.
- **Sprinkles** no longer gets a free Heal Charge every round. A heal is 78 instead of 54 for every Healer (since the third notes each has its own), and Birthday Beam gives 5 buffs or 5 debuffs instead of 4.
- **Specials that got stronger**, to keep up with longer fights: Rend and Tear 150 (was 108), Doom Curse 66 (56), Toxic Spray 34 (24).

### Chosen for the owner on 2026-12-25, not confirmed
- **Fruit Punch**: its third passive is Rough and Tumble, 6% less damage for each different status on it, up to 30%. **Birthday Beam** can pick Sprinkles itself, and it is not a hit, so nothing that answers a hit goes off.
- **Soul Toll** gives 6% more damage for each knockout and no longer heals. **Hellfangs** is as strong as Twin Fangs and no longer burns. Its stats are Cerberus's plus about 1.5%, and `power.mjs --tune` keeps them so.
- **Wear Down** adds 1 Damp for every hit taken.
- **A level** does not raise defences or Special charge.
- **Single fights** show all 30 teams, deciders included. Results against the five old teams stay in the save. Those teams live on in `tests/teams.mjs`, for the tests and measuring tools.
- **In a fight** names sit inside the health bar, statuses have drawn icons (`ui/StatusIcon.jsx`), and Punch Drunk is said once at the top, not on every pet. No pet is drawn so tall that its head is behind another's bars; a test checks it.
- **Lords** are set by average level, so a harder lord with stronger pets can have a lower one.

## Look
- Match the original Pet Battler arena as a gladiator coliseum: midday sky, crowd, sandstone, warm sand. No green meadow.
- No arrows in the fight. Show who acts and who is hit with lit tiles and the action bar.
- Sprites are sleek, clean and crisp, close to the picture supplied. Not gritty, not cartoony.
- **New pet pictures** (the owner, 2026-12-25). The style to match is Balto, Emboar, Scruffy and Thunder Lion. What the owner said while choosing the fox, the weasel and the duck:
  - A pet is a beast, not a person: on all fours (or on duck legs), no human pose, hands or smirk.
  - Not just a well-drawn real animal either. It has one big feature that makes its outline, and its magic is part of its body: a mane of shadow, a tail that turns to fire.
  - Not busy. Balto's proportions, about as tall as it is wide, a few large quiet shapes, mostly plain fur, one magic feature in one place.
  - **The owner does not like the two new Hellhounds** (`BlueHellhound`, `BlackHellhound`). They are placeholders, better than the small flat pictures they replace. Do not copy their look, and do not redraw them unless asked.
- In a fight, pointing at a pet (or tapping it) shows its statuses and what each does, its special and its passives. Paused, it shows at once; while the fight runs, after a short rest on the pet.
- On the squad board nothing may move or change size while you point at pets.
- Keep the wording "This exact formation wins in X% of Umbra timelines" and "Save to the Codex".
- Phones: landscape is encouraged, upright still works, with your squad below and theirs above.
- **Effects** (the owner, 2026-12-25): Peanut and Celery set the style, and the owner loves them: thick dark outlines, flat bright colours, chunky comic shapes. A lot of nice, fun effects is welcome, as long as nothing clashes and a fight stays clear to follow. Do not overdesign. Statuses have to be clear and distinct at a glance.
  - One main picture at a time on any spot. Debris flies outwards. A shouted word stands over whoever shouts it, never over whoever is hit.
  - Numbers and health bars are always readable, and on top. An effect is over before the next one starts on the same spot.
  - You can tell which pet acted, on whom and what it did, without reading. No two pets look alike. The same thing is drawn the same way everywhere: one kind of fire, of lightning, of brick (`ui/shapes.js`).
  - Judge an effect in a crowded fight, five against five with statuses on everyone, on a desktop and on a phone.
  - **The pets come first** (the owner, 2026-12-25, after seeing the new pictures): effects and statuses must not get in the way of the art, and every pet has to be recognizable through it all. Move things, make them smaller. The owner called the drawn fist on Fruit Punch's basic attack "excessive and pointless", and it is gone.

### Chosen while finishing the looks of Conga's pets on 2026-12-25, not confirmed
- **What is large lies behind the pets** (`ui/Behind.jsx`): cracks, pillars of fire, bones, bristling quills, light, milk, rings of sound. So it can be big and hide nobody. What hits a pet is in front of it, with room to see through.
- **Who does what**: `ui/looks.js` is the list. A test checks that every move has a look and that no two Conga pets share one. Only Watthog's special is its basic attack again, longer.
- **Moving a pet leaves tracks** in the sand (paw prints for Mad Cat, drag marks for Terror Terrier, scuffs for Balto) instead of the curved arrows it had for a while, because of "no arrows". The word "Moved" is gone, since you see it move.
- **A lost turn shows why**: stars and "Stunned", sparks and "Paralyzed", a padlock and "Shunted". A blow at an empty cell says "Miss!".
- **Words with a number**: one line. With more to say, statuses become badges in a row. An old number goes as soon as the same pet gets a new one.
- **Badges** only take the room between two health bars. Upright they can stand in two columns.
- **Curse** is a small moon over the back, without the purple haze. **Strength and Weaken** are two chevrons beside the pet.
- **Watthog's lightning** has the colours of Peanut's, and lightning flickers twice instead of three times: no more than two flashes in a second anywhere new.
- **The name of a special takes two lines when it is long** (the owner saw them run off the screen of a phone, 2026-12-27). Siphon Shunt Spectacle and Knighting Ceremony did.
- Virgil's other pets, and the bites of Fuzzy and the Physical Hellhound, still have their old look.

### Making effects cover the pets less, approved by the owner on 2026-12-25
Only looks: the same seeds give the same fights, and they last as long as before.
- **A pet's face is in front and at the top**, on the side of the enemy. So nothing is worn there, and what is worn has one of a few places (`Worn.jsx`, `worn.css`), at one size for each:
  - behind the pet, showing on both sides of its feet: Burn, Poison, Lifebloom, Damp, Zaptap, Quill Trap;
  - on its flank, the back half of the body: Bleed, Mortal Wound, Rend, Paralyze, Quills, and Slice and Dice above those;
  - small, over its back: Stun, Distracted, the laughing mask, Curse. With no room under the health bar above, they sink a little instead of going behind it;
  - Block is a low wall at its feet, no higher than the paws: three bricks, then five, then the ends go up.
- **Badges** are a little smaller on a computer (28 instead of 32) and start higher, over the tail, where a pet leaves room. On a phone they are as large as they were.
- **The number stands on the pet's own health bar**, a fifth smaller, with its words on top of it. Over the head was tried: there it covers the health bar of whoever stands above.
- **What hits a pet is about a quarter smaller** and lies on the body, a little to the back. It is open in the middle or made of thin strokes.
- **No drawing of the attacker's own body**: it is right there, doing it. Besides Fruit Punch's fist, that took away Punchadillo's glove in its basic attack, Mad Cat's paw and Malady Mallard's beak. They have a burst, sparks, claw marks and pecks now. The gloves that rain down in Punchdown stay, since Punchadillo does not go there itself. The bites still have a mouth, smaller and with thinner gums, because the six kinds of mouth tell the nine biters apart. The owner was asked, and wants to keep them small.
- **Lightning, Peanut's spikes, the wave of Punch Drunk, Emboar's trail and Weasel Wheeler's whirlpool** are behind the pets or flat on the sand (`Behind.jsx`). Storm clouds hang higher and the rain is thinner.
- **On an upright phone** an attacker stops a little further from whoever it hits.
- How much was covered, measured on frozen pictures: the face of a pet that is hit went from 61% to 12% on a computer and from 77% to 26% on a phone. Statuses in a crowd covered 13 to 25% of the faces, and now 2 to 8%.
- Mount racing uses the stars and other parts of `fight.css`. They are as they were.

### An emblem for a pet's type, asked for by the owner on 2026-12-25
- Every pet has a round emblem at the near end of its bars, in the colour of its type: a flame, a drop, a gust, a mountain, a dark moon or a star (`TYPES` in `shapes.js`).
- **The special bar stays blue for everyone.** The owner saw it in the colour of the type too, and prefers the blue one.
- It shows the type a pet attacks with. Six pets defend as another one, such as Cerberus: Fire, and Earth against attacks. Their cards say so.
- Not confirmed: on a narrow bar, on a phone on its side, a long name gets smaller letters and an Ace goes without its crown, but keeps its gold rim and gold name. Before, the end of the health number was cut off there. The padlock of Shunt moved in a little, clear of the neighbour's emblem.

### Sizes that make sense next to each other, asked for by the owner on 2026-12-28
- **Every pet's `size` was set again, by what it is**: Peanut, the elephant, is the biggest, then Hellberus, Cerberus and the lions, and birds and badgers no longer look as heavy as those. Nothing so small or large that it is hard to read. The owner approved it from a mock-up. Looks only.
- **Lovey and Dovey stay as large as they were** (the owner), also next to Peanut.
- **The Cockatrice is as large as it can be** (the owner): 234 wide, so its wingtips can just touch a wide neighbour.
- Rows leave room for about 170 to 185 of height on a computer and 145 on a phone, so a pet only looks big if the others leave it that. Peanut's feet are behind its own bar (`sink`) for a little more.
- A picture can be 236 wide (`.sq-unit__art` in `fight.css`), it was 196. That limit made eleven pets smaller than their `size` said. Choose a `size` that stays under it.
- Not confirmed: Super Simian went from 1.3 to 1.18, to go with the smaller Squash. It was not in the mock-up.
- **Squash is the largest pet by far, and stands behind his own bar** (the owner, 2 January 2027: "just like I had you do with Peanut", "have his feet spill under his bar", "his head can go up and cover up to the top of the green bar"): `size` 1.8 and not 1.04, with a `sink` of 44, and Super Simian 1.88 and 48. His shins are behind his bar and his toes hang out under it. He `looms`: his hair ends at the top of the bar of whoever stands above him, and is in front of it, so it covers a part of the name or of the health there. That one bar is drawn among the pets (`tuckedBy` in `ui/poses.js`), and all others stay on top. In gold the light around him is behind that bar, or it would cover all of it. Looks only, and always in his own proportions: five mock-ups of other ways, one of them a broader Squash, were all turned down. The numbers are mine. Online since the same day ("Put it live", commit 55df2e3).

### How a new picture gets in
- A pet that turns into something else has a second picture under `forms` in its kit, by the status that does it. Only Squash has one.
- Hunting Fox, Weasler, Disaster Duck, Gore Boar, Mad Cat and the wild Hellhounds name a picture of their own with `art` and `faces` in `data/enemies.js`. The Pet Battler keeps the old files, so never overwrite those: save a new picture under a new name. Red Herring is only in the Squad Battler, so its file was replaced.
- **Fluffy, Fuzzy and Peanut have new pictures from the owner** (2026-12-28): `Fluffy.webp`, `Fuzzy.webp` and `Peanut.webp`, with `art` and `faces` in `data/pets.js`. All three face left; the old hellhounds faced right. The Pet Battler still has the old ones.
  Fuzzy's came in two halves that did not quite meet across the chest. A thin band of Fluffy's picture, the same drawing, in Fuzzy's colours covers that.
- They were made in ChatGPT from a sheet of the four style pets. It can give a truly transparent PNG of 1254 x 1254. Trim it, make the body fully solid (it comes a few percent see-through) and save it as `.webp`. Then run `small-art.mjs`.
- Gore Boar, Mad Cat, Madcap and Cream Hog came as cut-outs of up to 1568 wide. They are saved at 1254 at most. The cats and the boar are half as wide again as they are
  high, and a cell has room for about 200, so their `size` is about 0.8.
- There is a tiny round mark by Malady Mallard's tail. It came with the picture and may be ChatGPT's own, so it was left in.

## Testing
All from the repo root, with Node 22.12 or newer. The measuring tools use every core but one, so run those one at a time.

| Command | What it is for |
|---|---|
| `node --test src/SquadBattler/tests/*.test.mjs` | the rules. In PowerShell list the files or run it in Git Bash. `--test-name-pattern="Hades"` runs only some |
| `npx eslint src/SquadBattler` and `npm run build` | lint and build. The build finds broken CSS that lint does not |
| `node src/SquadBattler/tests/power.mjs` | power at level 1 against the targets. `--field` is everyone but the variants and Sprinkles, about a minute and a half, and `--guests` is those, or `--guests=foxy,cupig` only some. `--tune 4` suggests new stats, `--save` measures everyone for longer and rewrites `data/measured.js` |
| `node src/SquadBattler/tests/layouts.mjs crumb` | the best symmetric ways for a lord's three teams to stand, next to how they stand now |
| `node src/SquadBattler/tests/learn.mjs` | where every pet does best, and how good the seating is. `--save` learns it again and rewrites `tests/seats.js`, about 5 minutes |
| `node src/SquadBattler/tests/levels.mjs` | what a level is worth to every pet, and lords' teams against Virgil's at levels 1 to 6. About 8 minutes, or 1 with `--teams`. `--tune 4` suggests new growth, `--pets` leaves out the teams, and `--fights 1300` makes it quicker |
| `node src/SquadBattler/tests/lords.mjs` | how hard each lord is for you, about 9 minutes. `--season` plays the lords against each other and rewrites `data/standings.js` |
| `node src/SquadBattler/tests/mvp.mjs` | whether the MVP of a match deserves it. Half a minute. Run it after changing `MVP`, or a lot of pets |
| `node src/SquadBattler/tests/balance.mjs`, `roles.mjs` | five fixed teams and formations; whether roles feel right |
| `node src/SquadBattler/tools/small-art.mjs` | run after adding or changing a sprite, or a test fails |

The owner has put the lords' steps here on hold: see Balance. After any balance change: `power.mjs`, `levels.mjs`, then `lords.mjs`, then `power.mjs --save` and `lords.mjs --season` last, or a test says the tier list or the lords' season is out of date.
After a new pet, or when what a pet does has changed a lot: `learn.mjs --save` first, because everyone is seated by it.
When a pet's abilities change, also update its `about` line, `data/placements.js` and the card text.
In the browser, test at http://test.localhost:5173/little-guys/ so the owner's own saved matches at localhost are not touched.

## Publishing (only when the owner asks)
Live page: https://sbowen209.github.io/little-guys/squad-battler/#squad-battler, the `squad-battler/` folder of the `gh-pages` branch.
Build in Git Bash with `MSYS_NO_PATHCONV=1 npx vite build --base=/little-guys/squad-battler/`, check out `gh-pages`
with `core.autocrlf=false`, and replace only that folder. Never use `npm run deploy`: it replaces the whole site.
Do not finish fights on the live page, because they count in the shared save.

# Squad Battler: decisions so far

What the owner has decided, up to 2026-12-27. `PROMPT.md` is the original brief; this file wins where they differ,
and `NEXT.md` wins over both. Mark a choice of your own as not confirmed when you add it here.

## Design
- Every pet has exactly 2 passives. The five legendaries (Fruit Punch, Sprinkles, Syrup, Hellberus, Caracalamity) have 3, one of them marked legendary.
- Every unit is one simple card: Role, Defensive affinity, Health, Attack (type), Melee, ranged or hybrid, Physical defence, Affinity defence, Special, Passives. No moves that change with position.
- Only Pet Battler pets, enemies included. Stay close to the Pet Battler's roles and its special at 100 charge.
- Dice are welcome (the owner, 2026-12-25). Damage and Special charge are rolled, with advantage and disadvantage as in the friend's notes. An earlier version of this file said "No dice", which the owner never asked for.
- Fights should last 10 to 12 rounds on average (the owner, 2026-12-25), mostly through health and damage.
- Leave the playback speed as it is (the owner, 2026-12-25): fights start at 1x, where one now takes about 2 minutes 40 on average, up from 1 minute 28.
- A friend of the owner wrote notes for the unit types, the keywords and 16 of the wild pets. The owner asked for them to be built on 2026-12-25. They are in the game as "Konga's pets" (`data/enemies.js`, `data/passives.js`), and where the notes and the older lines here differ, the notes win. A second version of the notes came on 2026-12-26: see "The second notes".
- Types: a good type adds 20% to an affinity attack and 10% to a physical one, and a bad type takes off as much. In the game they are always called "Super effective" and "Resisted", for both kinds of attack (the owner, 2026-12-25). Physical attacks have a type too: the one the pet defends with, except Cerberus (Fire) and Mad Cat (Earth).
- Tanks cover who stands next to them: when an enemy could pick either, the tank takes over half of its neighbour's chance (75 to 25 next to one ally).
- There is a rules page in the game (`ui/RulesScreen.jsx`). Its numbers and keywords come from the data, so only its explanations need changing when a rule does.
- Roles should feel like their names: tanks feel like tanks, supports support. Fights should be fairly long, not bursty.
- The engine (`rules/simulate.js`) never names a pet. Passives and specials are data with generic hooks.
- Pet descriptions are plain and factual, one or two sentences. No jokes, metaphors or cheeky lines.

- Single fights are against the lords' own teams, at their league levels and with their Ace. You click one in a row you can scroll, and fight it with any five of your pets.

## Pets
- Sprinkles is the Birthday Phoenix (id `birthday_phoenix`). Fruit Punch is a Sasquash. Hellberus is a variant of Cerberus, owned only by Lord Graves. It is from Conga, bred there from a Cerberus and a Hellhound from Eldrazi (the owner, 2026-12-25; the owner left open which Conga pet, and Cerberus is not confirmed).
- Hellberus has everything Cerberus has, slightly better Health, Attack and defences, and Soul Toll (12% a knockout since the big patch). If it is too strong, weaken Soul Toll, not its stats.
- Sprinkles' special (Birthday Beam) does no damage. It picks one random standing pet from the whole arena: several random buffs for an ally, several random debuffs for an enemy. An earlier brief gave this to Fruit Punch by mistake: Fruit Punch keeps Ground Pound.
- Surprise! sends every pet on both sides to a random cell anywhere in its own 3x3 grid.
- Punch Drunk is Fruit Punch's legendary passive and affects Fruit Punch too.
- **Lovey is blue, the husband (he) and the Tank. Dovey is pink, the wife (she) and the Healer.** The notes mix up the names now and then ("Lovely", "Dovely"), so check who is meant. Apart they are D tier, side by side C.
- Levels: the farm pets are level 1, Fluffy and Fuzzy level 2. Wherever a team's level is shown, it is the average of its pets, with one decimal.
- Regions are in `data/regions.js`. Necrodoodle in Eldrazi is not confirmed.

- **Peanut and Celery are the owner's own designs** (2026-12-25), and so are the words for their stats. They replace First Impression, Overcharge, Static Charge, Wristblades, Open Wounds, Sever and Sliced.
  - Peanut (Supergrass, attacks and defends as Air, B+): basic attacks hit a whole column with a Stun Counter each and share the damage, 10% more for each one past the first. **Storm Warning**: every round lightning strikes two random cells of its own grid; an ally gains 1 Energized, Peanut also 1 Strength, 1 Block and a little health. **T-Storm**: for three rounds a random enemy is struck, and one more cell for less, with 1 Paralyze and 1 Stun Counter. Cast again before it is over, it strikes all 8 other cells. That is rare, about one of its fights in 14, and should stay so.
  - Celery (Supergrass, the Sea of Thieves, attacks and defends as Water): **Slice and Dice**: a random mark, then Slice wounds health and shield alike, leaves Bleed and becomes Dice, and Dice strips buffs, leaves a Mortal Wound and becomes Slice. **Sharpen**: each blade 50% a round; one gives 50% more damage to its mark, which it goes for first; both give two attacks on the same target; neither gives a fit and 1 Weaken. **X-Saber** hits the X of the board, or, with nobody there, Celery throws a fit: no more special charge, and 50% more damage dealt and taken for the rest of the fight.
- Weasel Wheeler adds Shunt with every third basic attack (the owner, 2026-12-25), as long as it is not too strong.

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
- **It can be from either side.** The side that won the match gets 15 points each, and 90% of MVPs are from it. When none of the first three is yours, your own best pet is shown too.
- **The weights** (`MVP`): healing and shields count half, damage taken 1.2, a knockout 2.5 average actions. They were chosen so that points follow power, and so that healers and tanks win it sometimes: 4% and 5% of matches, against 75% for the two kinds of attacker.
- **A pet that played twice** gets its better game and a tenth of the other. In matches of three games the MVP played twice 92% of the time.
- Matches saved before this have no MVP.

## Balance
- **The words in the notes are a guide, not numbers** (the owner and the friend, 2026-12-26): "way too strict with the numbers", "you don't have to make things so uniform". Two pets that both say "medium"
  should not have the same stat, only stats that are somewhat close, and nobody's two defences should be equal. Play with every number, in stats, moves and passives, a chance the notes give included, until the pet feels right and is as strong as its
  tier. Balance and how strong a pet is meant to feel come first. A test checks that the stats do not drift together again.
- `power` in `data/stats.js` is the target: how strong a pet is when everyone is level 1. Only gaps matter; one point is about 4% more wins. The owner is happy with this order, so keep the targets. The pets of the notes have targets from the tiers in the notes instead (A 7.9, B+ 6.6, B 5.8, B- 5.3, C+ 4.8, C 4.5, C- 4.2, D+ 3.6, D 3). Changed by the owner on 2026-12-25: Scruffy, Milk Truck, Celery and Fish Sticks up; Hellberus, Cerberus, Fruit Punch and Mega Chicken down; and Sprinkles does a fifth less damage.
- Tier cut-offs: S from 9, A from 7, B from 5, C from 4, D below.
- A level is worth about the same to every pet (within 20%), except Sprinkles and Fruit Punch, who gain 15 to 25% more. Level 1 is the reference: levels never move the tier list.
- Teams of weak pets are close to the farm pets' at an average level of about 3 (2.5 to 2.8 since the big patch). The bottom four lords are close matches.
- The farm pets are stronger than wild ones at equal level. Lords become hard through higher levels.
- Every lord's Aces but Crumb's are a level above what they would otherwise be.
- The jump in difficulty at Lady Hollow stays: a careful player beats the lord before her 57% of the time, and her 24%.
- A lord's record is their season: every lord against every other lord twice, 18 matches each, worked out by simulation (`data/standings.js`). The league is ranked by it. Your own matches are not in it. It is not the same as how hard a lord is for you.
- Balancing the pets matters more than balancing the lords for now (the owner, 2026-12-25). The new pets first went straight into the lords' old teams. The teams were then made anew: see "The lords' new teams".
- **Until the owner says otherwise, do not redo the lords' season or other league-wide measuring** (2026-12-25; done once more for the big patch, when the owner asked for new teams): no `lords.mjs`, with or without `--season`, and no league retuning. After a change to a pet, the test that says the season is out of date will fail. Leave it failing, and say so.
- Lords climb steadily in difficulty. The top lord should beat Virgil fairly easily at his current levels.
- Stagnation starts after round 10 (the owner, 2026-12-25). Fights average about 10.5 rounds with it. Its healing and shield loss were asked for; its extra damage and health drain are not confirmed.
- The Ace is +15% Health and Attack (not confirmed). In the tiebreaker only the Ace is drawn.

### The big patch and the new league, asked for by the owner on 2026-12-26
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

### The balance patch, asked for by the owner on 2026-12-26
- **Distracted** (changed again since: see the third notes): half the basic attacks of a Distracted pet go for a random other cell than the one it meant to, in reach or not. Before, they always went for an empty one. The bar and the log say "Goes astray", and the hit itself looks like any other.
  - Not confirmed: all eight other enemy cells are as likely, and an empty one is a miss, also for an attack that hits a shape. A shape lands around the new cell as it would around any target, so it can still touch the pet it was meant for. It never hits the attacker's own side. With both blades sharp, Celery's second blow goes for the pet it first meant to hit.
- **Stun**: a turn lost to a stun clears the stun and every Stun Counter. A stun no longer piles up, so its badge has no number. A pet can still be stunned anew before its next turn.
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
- **The Badger's second passive is called Hold the Line.** The notes call both that and its special Steel Curtain. Its tier is empty in the notes, and it is at 5.4, a B like Cream Hog. **The owner wants it down at C-, about 4.2** (2026-12-27): see `NEXT.md`.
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
- **Poison** wears off like Burn: every stack has a 1 in 3 chance to go after each round. It does 3 a stack.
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

### How a new picture gets in
- Hunting Fox, Weasel Wheeler, Malady Mallard, Gore Boar, Mad Cat and the wild Hellhounds name a picture of their own with `art` and `faces` in `data/enemies.js`. The Pet Battler keeps the old files, so never overwrite those: save a new picture under a new name. Red Herring is only in the Squad Battler, so its file was replaced.
- They were made in ChatGPT from a sheet of the four style pets. It can give a truly transparent PNG of 1254 x 1254. Trim it, make the body fully solid (it comes a few percent see-through) and save it as `.webp`. Then run `small-art.mjs`.
- Gore Boar, Mad Cat, Madcap and Cream Hog came as cut-outs of up to 1568 wide. They are saved at 1254 at most. The cats and the boar are half as wide again as they are
  high, and a cell has room for 196, so their `size` is about 0.8: a larger one would only push what they wear for their statuses up into the air.
- There is a tiny round mark by Malady Mallard's tail. It came with the picture and may be ChatGPT's own, so it was left in.

## Testing
All from the repo root, with Node 22.12 or newer. The measuring tools use every core but one, so run those one at a time.

| Command | What it is for |
|---|---|
| `node --test src/SquadBattler/tests/*.test.mjs` | the rules. In PowerShell list the files or run it in Git Bash |
| `npx eslint src/SquadBattler` and `npm run build` | lint and build. The build finds broken CSS that lint does not |
| `node src/SquadBattler/tests/power.mjs` | power at level 1 against the targets. About a minute, or 5 with `--save`. `--tune 6` suggests new stats, `--save` rewrites `data/measured.js` |
| `node src/SquadBattler/tests/levels.mjs` | what a level is worth to every pet, and lords' teams against Virgil's at levels 1 to 6. About 8 minutes, or 1 with `--teams`. `--tune 4` suggests new growth |
| `node src/SquadBattler/tests/lords.mjs` | how hard each lord is for you, about 9 minutes. `--season` plays the lords against each other and rewrites `data/standings.js` |
| `node src/SquadBattler/tests/mvp.mjs` | whether the MVP of a match deserves it. Half a minute. Run it after changing `MVP`, or a lot of pets |
| `node src/SquadBattler/tests/balance.mjs`, `roles.mjs` | five fixed teams and formations; whether roles feel right |
| `node src/SquadBattler/tools/small-art.mjs` | run after adding or changing a sprite, or a test fails |

The owner has put the lords' steps here on hold: see Balance. After any balance change: `power.mjs`, `levels.mjs`, then `lords.mjs`, then `power.mjs --save` and `lords.mjs --season` last, or a test says the tier list or the lords' season is out of date.
When a pet's abilities change, also update its `about` line, `data/placements.js` and the card text.
In the browser, test at http://test.localhost:5173/little-guys/ so the owner's own saved matches at localhost are not touched.

## Publishing (only when the owner asks)
Live page: https://sbowen209.github.io/little-guys/squad-battler/#squad-battler, the `squad-battler/` folder of the `gh-pages` branch.
Build in Git Bash with `MSYS_NO_PATHCONV=1 npx vite build --base=/little-guys/squad-battler/`, check out `gh-pages`
with `core.autocrlf=false`, and replace only that folder. Never use `npm run deploy`: it replaces the whole site.
Do not finish fights on the live page, because they count in the shared save.

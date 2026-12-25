# Squad Battler: decisions so far

What the owner has decided, up to 2026-12-25. `PROMPT.md` is the original brief; this file wins where they differ,
and `NEXT.md` wins over both. Mark a choice of your own as not confirmed when you add it here.

## Design
- Every pet has exactly 2 passives. The four legendaries (Fruit Punch, Sprinkles, Syrup, Hellberus) have 3, one of them marked legendary.
- Every unit is one simple card: Role, Defensive affinity, Health, Attack (type), Melee or ranged, Physical defence, Affinity defence, Special, Passives. No moves that change with position.
- Only Pet Battler pets, enemies included. Stay close to the Pet Battler's roles and its special at 100 charge. No dice.
- Tanks draw attacks: with a choice of targets, an enemy is 2 times as likely to pick a tank as anyone else.
- Roles should feel like their names: tanks feel like tanks, supports support. Fights should be fairly long, not bursty.
- The engine (`rules/simulate.js`) never names a pet. Passives and specials are data with generic hooks.
- Pet descriptions are plain and factual, one or two sentences. No jokes, metaphors or cheeky lines.

- Single fights are against the lords' own teams, at their league levels and with their Ace. You click one in a row you can scroll, and fight it with any five of your pets.

## Pets
- Sprinkles is the Birthday Phoenix (id `birthday_phoenix`). Fruit Punch is a Sasquash. Hellberus is a variant of Cerberus, owned only by Lord Graves.
- Hellberus has everything Cerberus has, slightly better Health, Attack and defences, and Soul Toll. If it is too strong, weaken Soul Toll, not its stats.
- Sprinkles' special (Birthday Beam) does no damage. It picks one random standing pet from the whole arena: several random buffs for an ally, several random debuffs for an enemy. An earlier brief gave this to Fruit Punch by mistake: Fruit Punch keeps Ground Pound.
- Surprise! sends every pet on both sides to a random cell anywhere in its own 3x3 grid.
- Punch Drunk is Fruit Punch's legendary passive and affects Fruit Punch too.
- Lovey is blue and Dovey is pink. They are much stronger side by side.
- Levels: Virgil's pets are level 1, Fluffy and Fuzzy level 2. Wherever a team's level is shown, it is the average of its pets, with one decimal.
- Regions are in `data/regions.js`. Necrodoodle in Eldrazi is not confirmed.

## Balance
- `power` in `data/stats.js` is the target: how strong a pet is when everyone is level 1. Only gaps matter; one point is about 4% more wins. The owner is happy with this order, so keep the targets. Changed by the owner on 2026-12-25: Scruffy, Milk Truck, Celery and Fish Sticks up; Hellberus, Cerberus, Fruit Punch and Mega Chicken down; and Sprinkles does a fifth less damage.
- Tier cut-offs: S from 9, A from 7, B from 5, C from 4, D below.
- A level is worth about the same to every pet (within 20%), except Sprinkles and Fruit Punch, who gain 15 to 25% more. Level 1 is the reference: levels never move the tier list.
- Teams of weak pets are close to Virgil's at an average level of about 3. The bottom four lords are close matches.
- Virgil's pets are stronger than wild ones at equal level. Lords become hard through higher levels.
- Every lord's Aces but Crumb's are a level above what they would otherwise be.
- The jump in difficulty at Lady Hollow stays: a careful player beats the lord before her 57% of the time, and her 24%.
- A lord's record is their season: every lord against every other lord twice, 18 matches each, worked out by simulation (`data/standings.js`). The league is ranked by it. Your own matches are not in it. It is not the same as how hard a lord is for you.
- Lords climb steadily in difficulty. The top lord should beat Virgil fairly easily at his current levels.
- Stagnation starts in round 9. Its healing and shield loss were asked for; its extra damage and health drain are not confirmed.
- The Ace is +15% Health and Attack (not confirmed). In the tiebreaker only the Ace is drawn.

### Chosen for the owner on 2026-12-25, not confirmed
- **Fruit Punch**: its third passive is Rough and Tumble, 6% less damage for each different status on it, up to 30%. **Birthday Beam** gives 4 buffs or 4 debuffs. It can pick Sprinkles itself, and it is not a hit, so nothing that answers a hit goes off.
- **Soul Toll** gives 4% more damage for each knockout and no longer heals. **Hellfangs** is as strong as Twin Fangs and no longer burns. Both had to go for Hellberus to stay near power 9 with Pack Leader. Its stats are Cerberus's plus about 1.5%, and `power.mjs --tune` keeps them so.
- **New passives**: Last Bloom heals the most hurt ally for 50, and what it does not need becomes a shield. Spooked gives the first enemy in its row 3 Disadvantage. Crunch is a 25% chance of 50% more damage. Scruffy takes 30% less damage below 40% health. Bone Harvest shields for 15, Parting Quills does 30, or 50 with Zaptap, and Wear Down adds 1 Damp for every hit taken.
- **First Light** is 50% more damage, not double, because Fresh Legs adds to the same first attack.
- **A level** adds 8% Health, 16% Attack and 16% to heals, shields, burns, poison and damage thrown back, times the pet's own `growth` in `data/stats.js`. Defences and Special charge do not grow.
- **Single fights** show all 30 teams, deciders included. Results against the five old teams stay in the save. Those teams live on in `tests/teams.mjs`, for the tests and measuring tools.
- **In a fight** names sit inside the health bar, statuses have drawn icons (`ui/StatusIcon.jsx`), and Punch Drunk is said once at the top, not on every pet. No pet is drawn so tall that its head is behind another's bars; a test checks it.
- **Lords** are set by average level, so a harder lord with stronger pets can have a lower one.

## Look
- Match the original Pet Battler arena as a gladiator coliseum: midday sky, crowd, sandstone, warm sand. No green meadow.
- No arrows in the fight. Show who acts and who is hit with lit tiles and the action bar.
- Sprites are sleek, clean and crisp, close to the picture supplied. Not gritty, not cartoony.
- In a fight, pointing at a pet (or tapping it) shows its statuses and what each does, its special and its passives. Paused, it shows at once; while the fight runs, after a short rest on the pet.
- On the squad board nothing may move or change size while you point at pets.
- Keep the wording "This exact formation wins in X% of Umbra timelines" and "Save to the Codex".
- Phones: landscape is encouraged, upright still works, with your squad below and theirs above.

## Testing
All from the repo root, with Node 22.12 or newer. The measuring tools use every core but one, so run those one at a time.

| Command | What it is for |
|---|---|
| `node --test src/SquadBattler/tests/*.test.mjs` | the rules. In PowerShell list the files or run it in Git Bash |
| `npx eslint src/SquadBattler` and `npm run build` | lint and build |
| `node src/SquadBattler/tests/power.mjs` | power at level 1 against the targets. `--tune 6` suggests new stats, `--save` rewrites `data/measured.js` |
| `node src/SquadBattler/tests/levels.mjs` | what a level is worth to every pet, and lords' teams against Virgil's at levels 1 to 6. About 2 minutes, or 20 seconds with `--teams`. `--tune 4` suggests new growth |
| `node src/SquadBattler/tests/lords.mjs` | how hard each lord is for you, about 90 seconds. `--season` plays the lords against each other and rewrites `data/standings.js` |
| `node src/SquadBattler/tests/balance.mjs`, `roles.mjs` | five fixed teams and formations; whether roles feel right |
| `node src/SquadBattler/tools/small-art.mjs` | run after adding or changing a sprite, or a test fails |

After any balance change: `power.mjs`, `levels.mjs`, then `lords.mjs`, then `power.mjs --save` and `lords.mjs --season` last, or a test says the tier list or the lords' season is out of date.
When a pet's abilities change, also update its `about` line, `data/placements.js` and the card text.
In the browser, test at http://test.localhost:5173/little-guys/ so the owner's own saved matches at localhost are not touched.

## Publishing (only when the owner asks)
Live page: https://sbowen209.github.io/little-guys/squad-battler/#squad-battler, the `squad-battler/` folder of the `gh-pages` branch.
Build in Git Bash with `MSYS_NO_PATHCONV=1 npx vite build --base=/little-guys/squad-battler/`, check out `gh-pages`
with `core.autocrlf=false`, and replace only that folder. Never use `npm run deploy`: it replaces the whole site.
Do not finish fights on the live page, because they count in the shared save.

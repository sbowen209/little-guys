# Squad Battler: decisions so far

What the owner has decided, up to 2026-12-25. `PROMPT.md` is the original brief; this file wins where they differ,
and `NEXT.md` wins over both. Mark a choice of your own as not confirmed when you add it here.

## Design
- Every unit is one simple card: Role, Defensive affinity, Health, Attack (type), Melee or ranged, Physical defence, Affinity defence, Special, Passives. No moves that change with position.
- Only Pet Battler pets, enemies included. Stay close to the Pet Battler's roles and its special at 100 charge. No dice.
- Roles should feel like their names: tanks feel like tanks, supports support. Fights should be fairly long, not bursty.
- The engine (`rules/simulate.js`) never names a pet. Passives and specials are data with generic hooks.
- Pet descriptions are plain and factual, one or two sentences. No jokes, metaphors or cheeky lines.

## Pets
- Sprinkles is the Birthday Phoenix (id `birthday_phoenix`). Fruit Punch is a Sasquash. Hellberus is a variant of Cerberus, owned only by Lord Graves.
- Punch Drunk is Fruit Punch's legendary passive and affects Fruit Punch too.
- Lovey is blue and Dovey is pink. They are much stronger side by side.
- Levels: Virgil's pets are level 1, Fluffy and Fuzzy level 2.
- Regions are in `data/regions.js`. Necrodoodle in Eldrazi is not confirmed.

## Balance
- `power` in `data/stats.js` is the target: how strong a pet is when everyone is level 1. Only gaps matter; one point is about 4% more wins. The owner is happy with this order, so keep the targets.
- Tier cut-offs: S from 9, A from 7, B from 5, C from 4, D below.
- Virgil's pets are stronger than wild ones at equal level. Lords become hard through higher levels.
- Lords climb steadily in difficulty. The top lord should beat Virgil fairly easily at his current levels.
- Stagnation starts in round 9. Its healing and shield loss were asked for; its extra damage and health drain are not confirmed.
- The Ace is +15% Health and Attack (not confirmed). In the tiebreaker only the Ace is drawn.

## Look
- Match the original Pet Battler arena as a gladiator coliseum: midday sky, crowd, sandstone, warm sand. No green meadow.
- No arrows in the fight. Show who acts and who is hit with lit tiles and the action bar.
- Sprites are sleek, clean and crisp, close to the picture supplied. Not gritty, not cartoony.
- Keep the wording "This exact formation wins in X% of Umbra timelines" and "Save to the Codex".
- Phones: landscape is encouraged, upright still works, with your squad below and theirs above.

## Testing
All from the repo root, with Node 22.12 or newer. The measuring tools use every core but one, so run those one at a time.

| Command | What it is for |
|---|---|
| `node --test src/SquadBattler/tests/*.test.mjs` | the rules. In PowerShell list the files or run it in Git Bash |
| `npx eslint src/SquadBattler` and `npm run build` | lint and build |
| `node src/SquadBattler/tests/power.mjs` | power at level 1 against the targets. `--tune 6` suggests new stats, `--save` rewrites `data/measured.js` |
| `node src/SquadBattler/tests/lords.mjs` | how hard each lord is, about 70 seconds |
| `node src/SquadBattler/tests/balance.mjs`, `roles.mjs` | single fight teams and formations; whether roles feel right |
| `node src/SquadBattler/tools/small-art.mjs` | run after adding or changing a sprite, or a test fails |

After any balance change: `power.mjs`, then `lords.mjs`, then `power.mjs --save` last, or a test says the tier list is out of date.
When a pet's abilities change, also update its `about` line, `data/placements.js` and the card text.
In the browser, test at http://test.localhost:5173/little-guys/ so the owner's own saved matches at localhost are not touched.

## Publishing (only when the owner asks)
Live page: https://sbowen209.github.io/little-guys/squad-battler/#squad-battler, the `squad-battler/` folder of the `gh-pages` branch.
Build in Git Bash with `MSYS_NO_PATHCONV=1 npx vite build --base=/little-guys/squad-battler/`, check out `gh-pages`
with `core.autocrlf=false`, and replace only that folder. Never use `npm run deploy`: it replaces the whole site.
Do not finish fights on the live page, because they count in the shared save.

# Mount Racing: decisions so far

The rules of a race are in `Racing.md` at the top of the repo.

## What the owner decided (2026-12-25)
- Bring racing up to the quality of the Squad Battler: the interface, the racing map, and the shared save in Supabase.
- "I like the core mechanic a lot." The rules, dice, abilities and outcomes stay as they are.
- Careful improvements, in steps.
- It takes the place of the old racing option in the menu. Live since 2026-12-25.

## Chosen for the owner on 2026-12-25, not confirmed

### The race
- **The Oval** is a country racecourse on a bright morning: grandstand, hills, the old statue of Reinhart between two fires, and Juri in a
  commentator's box. The old meadow, dirt track, red and white rails and statue all stay in some form.
- You see it from the stands. The first straight is now the near one, from left to right, and the finish is at its left end.
  On an upright phone the oval stands upright. A phone can also show it on its side in full screen, as the Squad Battler does.
- Yours is blue and always on the inside. The rival is red.
- Every roll says why it is what it is: both rolls when there are two, what an ability adds, and halving.
- Dazed is the name for a mount whose next roll is halved.
- The announcer's old lines are gone. They were written but never shown, and they were not plain. Juri cheers with the crowd.
- The order is countdown, first mover, turns, winner. There is no Start button on the race itself any more.

### Circuits
- All heats are planned on one page. Every rival had to be raced anyway, so the step of giving each rival to a heat is gone.
- The bookmaker's odds are the old ones. The page says they come from levels and records only.
- "This exact matchup wins in X% of Umbra timelines" shows after a heat, never before it, so it cannot help with a bet.
- Leave a heat halfway and it is the same race when you come back. Stopping a circuit costs nothing for heats not run, as before.
- Mounts are edited in the Stable, and only change when you save.

### The save
- Racing has a shared save of its own, `VITE_RACING_SAVE` in `.env.production`. Like the Squad Battler's, it is one save for everyone who
  opens the page, and its code is public. No database change was needed.
- Wins, losses and winnings from all devices are added up. A mount's level, numbers and abilities follow whoever changed them last.
  The first time a device joins, the mount with the higher level wins.
- The save holds the newest circuits that fit, about 12 to 15. Each device keeps all of its own.
- The device keeps the old storage names and form (`playerProfiles`, `raceHistory`), so the first version at the site's root keeps working
  with the same mounts. A copy of what was there is made once, under `racing_before_sharing_v1`.
- The first version put five invented circuits in an empty history. It no longer does. Those already on a device stay, marked Example, and are
  not counted or shared.

## Proposals: rules and balance, nothing changed
Measured with `rules/umbra.js` on 300 rivals for each mount.
- **Beefcake is underrated by the bookmaker.** It is level 1, so it gets 29%, but it wins about 55% of the time: a dollar bet on it pays back
  about $1.69 on average. Plum pays back $0.84 and Fudgedale $0.79. Odds that also look at Speed, Jump and Turning would fix it.
- **Throat Goat is weak.** At level 1 with no abilities it wins 22% of races against the others, who win 47 to 61%. Its Turning of 8 costs it more
  than its Speed of 24 gains.
- **Going first is worth 56%** between equal mounts, because the first to finish wins at once.
- Leaving a circuit after seeing a heat go badly costs nothing. Counting the bet as lost would close that.

## Bugs fixed on the way
- Two mounts with Jump 1 tied the opening roll forever, and the race never began. Now a coin is tossed.
- "Victory!" showed when the rival won too.
- Headstrong showed "Wipeout!" although it prevents one.
- Abilities, falls and lost spaces were written to a log that was never shown.
- At 2x and 4x, movement was sped up twice over (4 and 16 times), so mounts jerked.
- The round went up at the wrong moment when the rival went first.
- On a phone there was no way to leave a race, and on its side the bars covered the track.
- A heat only counted when you pressed the button after it, and stopping a circuit early dropped it from the history but not from the record.
- Winnings were kept with hidden cents, so a total could differ by a dollar from its rows.
- A mount's name kept its old level, as in "Plum (Lvl 5)" at level 6.
- Broken data in storage stopped the page from opening.
- The log opened out of sight, because pausing stopped it while it faded in. Fights in the Squad Battler had the same bug.

## Testing
All in Git Bash, from the repo root.

| Command | What it is for |
|---|---|
| `node --test src/Racing/tests/*.test.mjs` | everything below |
| `race.test.mjs` | 3,000 races against the first version's own code (`tests/original/`), with the same rolls |
| `save.test.mjs`, `circuit.test.mjs` | merging, lost connections, bad data, moving over from the old storage, odds and bets |
| `course.test.mjs`, `words.test.mjs` | the map on nine screens, and everything a race says |

Test at http://test.localhost:5173/little-guys/#racing so the owner's own mounts at localhost are not touched. Development has no shared
save. To try sharing, put the code of a test save in `.env.local` as `VITE_RACING_SAVE`; other addresses such as `phone.localhost:5173` act as other
devices.

## Publishing (only when the owner asks)
Racing is on the live site twice, and both are on the `gh-pages` branch:

| Page | Menu | Built from |
|---|---|---|
| https://sbowen209.github.io/little-guys/#racing | the main menu | `claude/racing-on-main`: `main` with only racing changed. `npx vite build`, then replace `index.html` and `assets/` at the root and nothing else |
| https://sbowen209.github.io/little-guys/squad-battler/#racing | the Squad Battler's copy of it | the branch with the Squad Battler. See `docs/squad-battler-prototype/DECISIONS.md` |

The main menu has no Squad Battler card, because the owner has not asked for one. Both pages share one save and one storage.
Until `claude/racing-on-main` is merged, building `main` brings the old racing back. Never use `npm run deploy`: it replaces the whole site.
Do not finish circuits on a live page when testing, because they count.

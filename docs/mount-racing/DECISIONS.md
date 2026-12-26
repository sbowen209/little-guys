# Mount Racing: decisions so far

The rules of a race are in `Racing.md` at the top of the repo.

## What the owner decided (2026-12-25)
- Bring racing up to the quality of the Squad Battler: the interface, the racing map, and the shared save in Supabase.
- "I like the core mechanic a lot." The rules, dice, abilities and outcomes stay as they are.
- Careful improvements, in steps.
- It takes the place of the old racing option in the menu. Live since 2026-12-25.
- Two chats built it at once. The owner asked for the best of both in one: see below.

## What the owner asked for on 2026-12-26
"The race is now a little too slow because of the dice rolling. I like the core idea, but can you find little ways to speed up time?" And: improve the
interface, fix bugs and optimize. The rules, dice and outcomes are still as they were. How it was done is not confirmed:
- **A race takes about 68 seconds at 1x on average, down from 112.** 1x, 2x and 4x are still there.
- One throw is one movement: the die shakes, lands and the mount is off, in one bubble.
- Turns overlap: the next mount takes its die while the last one is still coming in, or getting up.
- Time goes to what is new. The first time an ability, a fall or a lost space comes up there is time to read it, after that it is quick. The first two
  rounds are a little calmer. A throw that could win takes longer, whether it does or not.
- Nothing tells a roll before the dice land: not the bar, the track, the sparks of Super Charged or the colour of the number.
- The speed you choose is kept on the device (`racing_speed_v1`). At the finish, Skip, a click or a key goes on to the result, and Enter starts the next race.
- All times are in `ui/timing.js`, and what is on screen in each beat in `ui/scenes.js`. `scenes.test.mjs` holds the pace to 55 to 75 seconds.

## The best of two versions
This is the version from `claude/mount-racing-d993e1`, for its race screen, its map, the plan of a circuit on one page and its pages.
From `claude/mount-racing-1fbfeb` came: a record you type in is kept apart from races run, watching a race again, a colour for every number
and a picture for every ability, the dice themselves, space numbers on the track, the odds bar with quick bets and what you win or lose, live odds
for a quick race, the front mount's name under its feet when two are level, small pictures for phones, and shared code in `src/cloud` and
`useStage.js`. That branch is not needed any more. Its save in the database was never used by a published page.

## Chosen for the owner on 2026-12-25, not confirmed

### The race
- **The Oval** is a country racecourse on a bright morning: grandstand, hills, the old statue of Reinhart between two fires, and Juri in a
  commentator's box. The old meadow, dirt track, red and white rails and statue all stay in some form.
- You see it from the stands. The first straight is now the near one, from left to right, and the finish is at its left end.
  On an upright phone the oval stands upright. A phone can also show it on its side in full screen, as the Squad Battler does.
- Yours is blue and always on the inside. The rival is red.
- Every roll shows its dice, both when there are two, and says what an ability adds and when it is halved. Speed is blue, Jump green and Turning red
  everywhere.
- Side by side, the mount in front wears its name under its feet, so it never covers the other's face.
- Dazed is the name for a mount whose next roll is halved.
- The announcer's old lines are gone. They were written but never shown, and they were not plain. Juri cheers with the crowd.
- The order is countdown, first mover, turns, winner. There is no Start button on the race itself any more.

### Circuits
- All heats are planned on one page. Every rival had to be raced anyway, so the step of giving each rival to a heat is gone.
- The bookmaker's odds are the old ones. The page says they come from levels and records only.
- "This exact matchup wins in X% of Umbra timelines" shows after a heat, never before it, so it cannot help with a bet. A quick race shows it
  before the start, and it changes as you change the mounts.
- Each heat starts with a different mount.
- A race can be watched again after it, and from the history on the device that ran it. That counts nothing. It keeps the latest 40 circuits.
- Leave a heat halfway and it is the same race when you come back. Stopping a circuit costs nothing for heats not run, as before.
- Mounts are edited in the Stable, and only change when you save.

### The save
- Racing has a shared save of its own, `VITE_RACING_SAVE` in `.env.production`. Like the Squad Battler's, it is one save for everyone who
  opens the page, and its code is public. No database change was needed.
- What was raced on all devices is added up. A mount's level, numbers, abilities and the record you type in follow whoever changed them last. The
  first time a device joins, the mount with the higher level and the longer record win.
- The save holds the newest circuits that fit, about 12 to 15. Each device keeps all of its own.
- The device keeps the old storage names and form (`playerProfiles`, `raceHistory`), so an old copy of the game can still read them. A copy of what was there is made once, under `racing_before_sharing_v1`.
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

On 2026-12-26:
- The bar said "Moves 8" while the die was still rolling, and the track lit up the spaces.
- Skip while paused made a mount run its last move again at the finish. A new window size did so too, and let a paused mount run.
- Closing the log started a race that was paused before it was opened. Fights in the Squad Battler had the same bug.
- After a click on a speed button, Space pressed that button again and did not pause. Ctrl and a number changed the speed. Both were in fights too.
- Ctrl and a click on a tab opened it in a new tab and moved this page too. The Squad Battler's tabs and home page cards had the same bug.
- A name jumped over the other mount's face as its mount set off, and the winner's name was behind the banner.

## Keeping it light
- What moves all the time must not be inside the large drawing of the course, or the browser draws that part again for every frame. See `Live` in `Course.jsx`.
- Short movements that repeat are in `ui/loops.js`, not in CSS: React listens for the event a CSS animation sends after every cycle, so each one wakes the page.
- With both, a second of racing went from 132 to 88 milliseconds of work for the page, and from 43 to 5 layouts.

## Testing
All in Git Bash, from the repo root.

| Command | What it is for |
|---|---|
| `node --test src/Racing/tests/*.test.mjs` | everything below |
| `race.test.mjs` | 3,000 races against the first version's own code (`tests/original/`), with the same rolls |
| `save.test.mjs`, `circuit.test.mjs` | merging, lost connections, bad data, moving over from the old storage, odds and bets |
| `course.test.mjs`, `words.test.mjs` | the map on nine screens, and everything a race says |
| `scenes.test.mjs` | the pace, that turns overlap without a mount being put somewhere else, and that nothing tells a roll early |
| `node src/Racing/tools/small-art.mjs` | run after adding or changing a mount's picture, or `art.test.mjs` fails |

Test at http://test.localhost:5173/little-guys/#racing so the owner's own mounts at localhost are not touched. Development has no shared
save. To try sharing, put the code of a test save in `.env.local` as `VITE_RACING_SAVE`; other addresses such as `phone.localhost:5173` act as other
devices.

## Publishing (only when the owner asks)
Racing is on the live site twice, and both are on the `gh-pages` branch:

| Page | Menu | Built from |
|---|---|---|
| https://sbowen209.github.io/little-guys/#racing | the main menu | `claude/racing-on-main`: `main` with only racing changed. `npx vite build`, then replace `index.html` and `assets/` at the root, and add what is new in `images/` |
| https://sbowen209.github.io/little-guys/squad-battler/#racing | the Squad Battler's copy of it | the branch with the Squad Battler. See `docs/squad-battler-prototype/DECISIONS.md` |

The main menu has no Squad Battler card, because the owner has not asked for one. Both pages share one save and one storage.
Until `claude/racing-on-main` is merged, building `main` brings the old racing back. Never use `npm run deploy`: it replaces the whole site.
Do not finish circuits on a live page when testing, because they count.

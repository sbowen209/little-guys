# Mount racing

Two mounts race one lap of the Oval, 150 spaces, taking turns to roll a die. This file has the rules and where everything
is. `docs/mount-racing/DECISIONS.md` has what the owner decided and how to test.

## The rules
A mount has three dice: **Speed**, **Jump** and **Turning**. A Speed of 24 rolls 1 to 24.

1. The higher Jump goes first. Equal Jumps roll for it until one is higher.
2. On its turn a mount rolls Speed if it stands on a straight, or Turning if it stands in a turn, and moves that far.
3. **Turns** are spaces 50 to 74 and 125 to 149. Everyone stops on the first space of a turn, and the rest of the move is lost. A move can leave a turn freely.
4. **Jumps** are on spaces 25, 85 and 115 (10 or more clears them) and 100 (15 or more). Reaching one asks for a Jump roll. Cleared, the move goes on. Failed, the move ends there and the next roll is halved, rounded down but at least 1.
5. The first to reach space 150 wins.

**Advantage** is two dice, and the higher one counts. Bonuses are added to every die.

| Ability | What it does |
|---|---|
| Headstrong | The first failed jump ends the move as usual, but the next roll is not halved |
| Super Charged | After moving only 1 space, or a total of 1 on a jump, the next roll has Advantage |
| Corner Demon | Advantage on the first Turning roll of the race |
| Jumper | Advantage on the first Jump roll of the race |
| Resilient | +1 to every roll in a turn that starts 3 or more spaces behind |
| Strider | Each Speed roll adds +1 to the next one. Starts again after a failed jump or on reaching a turn |
| Strong Finisher | +2 to every Turning roll in the last turn |
| Tunneling | Clears the first jump of the race without rolling |
| Winged | Moves 1 or 2 spaces further after every jump it clears |
| Soar | Advantage on Speed rolls while level or in the lead |

## The Wagering Circuit
Up to three heats, each one of your mounts against one opponent. Opponents are drawn at random, and one of them is an ace of
level 5 or 6. The bookmaker rates each side `2 + 1.5 × level + share of races won`. Your chance is your rating's share of
both, and a win pays `wager ÷ chance × 0.9`, in whole dollars. Practice saves nothing.

## Where everything is
`src/Racing` is the game; `App.jsx` opens it for links that begin with `#racing`.

| Folder | What is in it |
|---|---|
| `rules/` | no React. `race.js` works out a whole race as a list of beats, `track.js` is the Oval, `circuit.js` the bets, `dice.js` seeded dice |
| `save/` | what is kept on the device and shared, how two copies become one, and what is carried over from the first version |
| `ui/` | the pages, and the race screen: `course.js` fits the course to the screen, `frames.js` turns beats into what is shown, `describe.js` has all the words |
| `tests/` | `original-engine.txt` is the engine from before. `same-rules.test.mjs` holds the rules against it |

The mounts, your three and the opponents are in `src/data/mounts.js`. The syncing in `src/cloud` is shared with the Squad
Battler, and so are the bars, cards, sheets and full screen of a fight (`src/SquadBattler/ui`).

What is kept on a device: `mount_racing_v1` (everything) and `mount_racing_cloud_v1` (what it last agreed on with the shared
save). The first version's `playerProfiles` and `raceHistory` are read, and never written or removed.

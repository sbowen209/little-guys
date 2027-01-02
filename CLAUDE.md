# Little Guys

**All games are on one page, called Dark Stalkers:** the front page and the bar are in `src/Front`, and every address is in `src/Front/routes.js`. The one tier list and the one unit guide are in `src/Units`. Every page has one home: put nothing in two menus. What it is growing into, what the owner decided and what comes next: `docs/darkstalkers/PLAN.md`. Read it first.

A Vite and React game. Current work is the **Squad Battler** (the auto battler), in `src/SquadBattler`
on branch `proto/squad-battler`. It is not merged into `main`.

- Before changing the Squad Battler, read `docs/squad-battler-prototype/DECISIONS.md`: what Virgil's owner has decided, and how to test and publish.
- The next piece of work is in `docs/squad-battler-prototype/NEXT.md`.
- Mount racing is in `src/Racing`. Before changing it, read `docs/mount-racing/DECISIONS.md` and `Racing.md`, its rules. It shares code with the Squad Battler: a change there can touch both.
- **The next piece of work is the Swamp: start with `START-HERE.md`.** Its look goes before the look described in `docs/swamp/PLAN.md`.
- The new Swamp (Adventure) is in `src/Adventure` on branch `feat/swamp`. Before changing it, read `docs/swamp/PLAN.md` and `docs/swamp/RULES.md`. It shares no code with the pets, the Squad Battler or racing: keep it that way.
- The beta of the new Swamp (Redux) is in `src/Redux` on branch `feat/swamp-redux`. Before changing it, read `docs/swamp-redux/DECISIONS.md`, and `HEROES.md` next to it for the five heroes, and `BALANCE.md` for how strong every creature is and why. Unlike the Swamp, it does use the pets and the Squad Battler's fights. Make up no mechanics: ask first.
- Leave the original Pet Battler (`src/Pets`) playing as it does now. The Squad Battler reuses its art and cards.
- Run with `npm run dev` and open http://localhost:5173/little-guys/ (the base path matters). On screen the Squad Battler is called Pet Battling, and the Redux is the Adventure.
- This repo is public. Never commit secret keys, passwords or personal details.

# Next

**Done and live since 2026-12-28: bees for Honey.** Its special does a little damage for each Sweet Tooth it has. See "Bees for Honey" in `DECISIONS.md`. What is left of it:
1. **Measure it at the next big balance check**, and bring the tier list up to date then, not before (the owner). Its test fails until then.

**Done and live since 2026-12-28: a balance check, new tier list texts, farm pets whose numbers fit each other better, Sprinkles' favourites for each of them, and Honey's stealth passive.** See "A balance check, better tier list texts and a stealth buff for the farm" in `DECISIONS.md`. What is left of it:
1. **The lords' season** (`lords.mjs --season`), when the owner says so. Its test fails until then.

**On another computer**: clone the repository, `git checkout proto/squad-battler`, `npm install` (Node 22.12 or newer), then `npm run dev` and open http://localhost:5173/little-guys/#squad-battler.
All work on the Squad Battler is on that branch and not on `main`. Edited lords' teams and teams from the free build are kept in the browser they were made in, not in here: "Copy teams" on the league page takes them along as text.

**Done and live since 2026-12-27: bigger shields for Lovey and Dovey, a new Surprise Party and Sweet Tooth for Sprinkles, the name Honey, stronger Poison and Burn, Man Boar Pig's throw, and First Frost for Ice Mane.** See "Bigger bubbles, a new Surprise Party and a new turn order" in `DECISIONS.md`. What is left of it:
1. **The lords' season** (`lords.mjs --season`), when the owner says so: three pets in lords' teams changed, and Ice Mane changes the turn order for its whole team.

**Done and live since 2026-12-27: Honey Buddy Bear, a team builder that is easier to use, new teams for every lord, and one big balance sweep with everyone in it.** See "Honey Buddy Bear, the lords' new teams and the big balance sweep" in `DECISIONS.md`. What is left of it:
1. **What the owner thinks of the teams.** The owner said they will edit many of them. "Copy teams" on the league page gives them as text, to put into `data/lords.js` so everyone gets them. After that: levels (`lords.mjs`) and the season (`lords.mjs --season`).
2. **Say yes or no to what is marked "not confirmed"** there: above all that Punchadillo Creed has no lord, and that three teams have no Tank.

**Next (the owner, 2026-12-27).** All four are done. What is left of each is under it:
1. **Done and live since 2026-12-27: the four new pets**, Jackalope, Clay Pigeon, Cockatrice and Stellar Peacock, and Ironback Badger as a B-. See "The four new pets" in `DECISIONS.md`. They were only fitted in roughly, as the owner asked.
   - The full round of balancing they waited for was part of the big balance sweep.
   - **A real picture for the Useless Rock**, if the owner has one.
2. **Done and live since 2026-12-27: the league's new teams.** They were replaced again the same day, see above.
3. **Done and live since 2026-12-27: the smart tier list**, and everyone balanced again with it, with the owner's new places for Celery, Syrup, Peanut, Fluffy and Fuzzy. See "The smart tier list" in `DECISIONS.md`. The owner wanted to hear about this first, before the rest.

4. **Done and live since 2026-12-27: Cupig's new passive**, Too Cute to Hurt. See "Cupig's new passive" in `DECISIONS.md`.

**Done and live since 2026-12-27: Big Pawnch knocks back whoever it knocks out, and Stagnation does no damage.**

**Done and live since 2026-12-27: the fourth notes, and the new teams of the league with it.** New abilities and effects for Squash (once Fruit Punch), Fuzzy, Fluffy, Syrup and Sprinkles; the variants Cupig and Foxy; Mad Puss with a new Nine Lives; Disaster Duck and Weasler; a hybrid special for
Chupacabra; and variants out of the main tier list. What was decided and what is not confirmed is in `DECISIONS.md` under "The fourth notes".

**Done and live since 2026-12-27: Home Field Advantage, the match MVP, and special names that fit a phone.** What was decided and what is not confirmed is in `DECISIONS.md` under "Home Field Advantage" and "The match MVP".

**Done and live since 2026-12-27: the big patch and the new league.** Only farm pets (once Virgil's) and Kongan pets are in play, and five others wait in the unit guide under "In the works". Every pet
was balanced again, Madcap is Caracalamity, and all ten lords have new teams of Kongan pets. What was decided and what is not confirmed is in `DECISIONS.md` under "The big patch and the new league".

**All eleven farm pets have their new abilities.** Peanut and Celery are the owner's own (2026-12-25); Fish Sticks, Lovey and Dovey (2026-12-26) and the other five (2026-12-27) are from the friend's notes. Measure a change with `power.mjs`, and keep fights at 10 to 12 rounds on average. No big rebalance of the other pets, and
no testing of the lords, unless the owner asks.

**Done and live since 2026-12-26: the friend's third notes.** Blind; Ironback Badger, Solar Mane and Royal Grouse with its Goose Goons; new abilities and very large new pictures for Lovey and Dovey; a new
picture for Chupacabra; a middle ground for Distracted that brings Hunting Fox back; and stats that are no longer the same for every "medium". What was decided and what is not confirmed is in
`DECISIONS.md` under "The third notes".

**Done and live since 2026-12-26: the friend's second notes.** Slow, Disoriented and Vulnerable; new Fish Sticks; Thunder Mane, who was Thunder Lion; Cream Hog; new pictures for Gore Boar and
Mad Cat; and Madcap, the slim Mad Cat, a variant with a legendary passive. What was decided and what is not confirmed is in `DECISIONS.md` under "The second notes".

**Done and live since 2026-12-26: a balance patch to the mechanics.** Distracted, stuns, Cerberus's double bite, and Celery facing the enemy. What it does and
what it changed is in `DECISIONS.md` under "The balance patch".

The friend's notes (unit types, keywords and 16 reworked pets), the smaller type bonuses and the rules page were built on 2026-12-25,
and then the dice, longer fights, a rebalance of every pet, and the new Peanut and Celery. All of it went onto the live page the same day. Before that: passives, balance and levels; the look of the fights and
menus; single fights against the lords' teams; and reading any pet during a fight. `DECISIONS.md` has what was decided.

**Done and live since 2026-12-25: the looks of the 20 pets of Conga, and of the statuses.** Every basic attack, special and
passive has a picture of its own, all statuses have badges with a shape for their kind and most show on the pet, and counters such as Spiked
can be seen. No rule or number changed: the same seeds give the same fights as commit `632aa77`, and every pet kept its place in the tier list.
- `ui/looks.js` says what each move looks like. `Strikes.jsx` is what hits, `Behind.jsx` what lies on the sand behind the pets, `Moments.jsx` the
  passives, `Worn.jsx` what a pet wears for its statuses, `Badge.jsx` the badges, and `shapes.js` the shared shapes and colours.
- Fish Sticks, Lovey and Dovey have effects of their own too since 2026-12-26, and the other five farm pets since 2026-12-27 (`farm.css`).

**Done and live since 2026-12-25: effects and statuses cover the pets less.** Looks only, and the owner approved it. What moved and why is in `DECISIONS.md`, under
"Making effects cover the pets less". A new status or effect should follow the places listed there, and leave the face free.

**Done and live since 2026-12-25: an emblem on every pet's bars for the type it attacks with.** See the end of Look in `DECISIONS.md`.

Waiting for the owner:
- **What Cupig and Foxy can do.** The owner gave their names and pictures, and the rest is ours. Does Foxy get a lord?
- **The eight home squares and their numbers**, and whether the lords should get a little stronger to make up for them.
- **The five hidden pets**: Dragon Turtle, Milk Truck, Necrodoodle and the two wild Hellhounds. The friend's three empty templates may be for some of them.
- **Say yes or no to the choices marked "not confirmed"** in `DECISIONS.md`: above all what Cupig and Foxy can do, Hold the Line, the numbers that differ from the notes, and who has what in the league.
- **New pictures for the two wild Hellhounds.** The ones in the game are placeholders the owner does not like. Wait for the owner's idea before making more.

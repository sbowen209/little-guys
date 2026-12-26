# Next

**The owner is redesigning Virgil's ten pets.** Peanut and Celery are done (2026-12-25), and Fish Sticks, Lovey and Dovey (2026-12-26, from the friend's notes); the other five are still to come, one or two
at a time. Measure a change with `power.mjs`, and keep fights at 10 to 12 rounds on average. No big rebalance of the other pets, and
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
- Fish Sticks has effects of its own too since 2026-12-26. So have Lovey and Dovey. Virgil's other five pets still have their old ones. When the owner redesigns one, give it a look in the same way.

**Done and live since 2026-12-25: effects and statuses cover the pets less.** Looks only, and the owner approved it. What moved and why is in `DECISIONS.md`, under
"Making effects cover the pets less". A new status or effect should follow the places listed there, and leave the face free.

**Done and live since 2026-12-25: an emblem on every pet's bars for the type it attacks with.** See the end of Look in `DECISIONS.md`.

Waiting for the owner:
- **Which lords get Cream Hog, Madcap, Ironback Badger, Solar Mane and Royal Grouse.** No team has them yet, so you cannot meet them in a fight. A new pet in a team changes how hard its lord is.
- **Say yes or no to the choices marked "not confirmed"** in `DECISIONS.md`: above all Hold the Line, the numbers that differ from the third notes, and Madcap with its Nine Lives.
- **The lords' season has not been played again** since they got new teams and levels (2026-12-26), so one test about it fails and the league still shows the records of the old teams. When the owner says so: `lords.mjs --season`. How hard each lord is now is in `DECISIONS.md` under "The lords' new teams".
- **How hard the lords are now.** Every pet's numbers moved a little and Hunting Fox is good again, so lords with one may be harder than `DECISIONS.md` says. Not measured, since league-wide measuring is on hold.
- **New pictures for the two wild Hellhounds.** The ones in the game are placeholders the owner does not like. Wait for the owner's idea before making more.

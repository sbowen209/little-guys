# Next

**Done on 2026-12-27, not live yet: Home Field Advantage, the match MVP, and special names that fit a phone.** What was decided and what is not confirmed is in `DECISIONS.md` under "Home Field Advantage" and "The match MVP".

**Done and live since 2026-12-27: the big patch and the new league.** Only farm pets (once Virgil's) and Kongan pets are in play, and five others wait in the unit guide under "In the works". Every pet
was balanced again, Madcap is Caracalamity, and all ten lords have new teams of Kongan pets. What was decided and what is not confirmed is in `DECISIONS.md` under "The big patch and the new league".

**The owner is redesigning the ten farm pets.** Peanut and Celery are done (2026-12-25), and Fish Sticks, Lovey and Dovey (2026-12-26, from the friend's notes); the other five are still to come, one or two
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
- Fish Sticks has effects of its own too since 2026-12-26. So have Lovey and Dovey. The other five farm pets still have their old ones. When the owner redesigns one, give it a look in the same way.

**Done and live since 2026-12-25: effects and statuses cover the pets less.** Looks only, and the owner approved it. What moved and why is in `DECISIONS.md`, under
"Making effects cover the pets less". A new status or effect should follow the places listed there, and leave the face free.

**Done and live since 2026-12-25: an emblem on every pet's bars for the type it attacks with.** See the end of Look in `DECISIONS.md`.

**To do with the next balance patch: nerf Ironback Badger to C-, about 4.2** (the owner, 2026-12-27). It is at 5.4 now, and the owner finds that a lot too strong. The notes leave its tier empty. Not started: the owner wants no
full round of measuring just for this. Keep it very hard to hurt, and take the strength out of Steel Curtain's damage first, then out of how completely Hold the Line covers its neighbours. A first idea, not measured: power 24 and 3 for
every Block (now 32 and 4), and `draws` 1.5 (now 2). Six lords have it (Bristle, Weathervane, Hollow, Cinder, Storme and Graves), so check them after it, and the texts and the test that say its neighbours are never picked.

Waiting for the owner:
- **The eight home squares and their numbers**, and whether the lords should get a little stronger to make up for them.
- **A tier for Celery.** The friend's notes rank Fish Sticks, Lovey and Dovey, and Peanut has a tier too, but nobody has said where Celery belongs. It is at 5.3, a B-.
- **The five hidden pets**: Dragon Turtle, Milk Truck, Necrodoodle and the two wild Hellhounds. The friend's three empty templates may be for some of them.
- **Say yes or no to the choices marked "not confirmed"** in `DECISIONS.md`: above all Hold the Line, the numbers that differ from the third notes, the name Caracalamity with its Nine Lives, and who has what in the league.
- **New pictures for the two wild Hellhounds.** The ones in the game are placeholders the owner does not like. Wait for the owner's idea before making more.

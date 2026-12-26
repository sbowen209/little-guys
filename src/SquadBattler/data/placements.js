/**
 * @file data/placements.js
 * @description Why each pet sits where it does on the tier list: what lifts it, and what holds
 * it back. Plain words, one or two short sentences each. The numbers beside them on screen come
 * from measured.js, so keep exact figures out of here.
 */

export const PLACEMENTS = {
  /* ── The farm pets ──────────────────────────────────────────────── */
  fruit_punch: {
    up: 'Draws attacks, gains Attack from each one, and gets harder to hurt with every status on it. Punch Drunk makes everyone hit harder.',
    down: 'Punch Drunk makes Fruit Punch take more damage too, so it goes down faster the longer a fight lasts.',
  },
  birthday_phoenix: {
    up: 'Heals the team and gains two random buffs with every heal. Its special can cripple an enemy or make an ally very strong.',
    down: 'You never know who its special will pick, and Surprise! can leave your own team in any cell, soft pets in front included.',
  },
  fuzzy: {
    up: 'Hits much harder against enemies that are nearly healthy or nearly beaten, and its special halves defences.',
    down: 'Fights at the front without a tank\'s toughness. High physical defence slows it down.',
  },
  fluffy: {
    up: 'One of the highest damage dealers. Half its attacks burn, its burns do double damage, and its special burns a group.',
    down: 'Frail. Pets that clear burns, like Dovey, take away much of its damage.',
  },
  syrup: {
    up: 'Its poison hits every enemy every round and keeps adding up, so it deals a lot of damage without aiming at anyone.',
    down: 'It poisons its own team too, and Dovey and Cream Hog can clear the poison off their allies.',
  },
  peanut: {
    up: 'Builds stuns on a whole column at once, charges its team with lightning, and its storm goes on costing enemies turns for three rounds.',
    down: 'Low damage, shared out over everyone it hits, and its storm takes a while to charge.',
  },
  lovey: {
    up: 'Hard to bring down, and his special weakens a whole group of enemies, opens them up to the next attack and costs each of them a buff.',
    down: 'Deals little damage, and without Dovey both of his passives do nothing at all.',
  },
  dovey: {
    up: 'A healer that is hard to bring down, and her special shields two allies and clears every debuff off them.',
    down: 'Deals little damage, and half of what she does is for Lovey. Attackers roll with advantage against her.',
  },
  celery: {
    up: 'Some of the highest Attack there is, and no shield, buff or heal is safe from it. A sharp blade or two makes it hit far harder.',
    down: 'Very frail for a pet that fights in front, and one round in four its blades come out blunt.',
  },
  fish_sticks: {
    up: 'Its special hits a whole row, harder the more enemies are in it. Every attack sends someone out of formation, and whoever finishes it is stunned.',
    down: 'Fragile, and enemies who move can end up somewhere better. With only one enemy in every row its special is a single hit.',
  },

  /* ── Wild pets ──────────────────────────────────────────────────── */
  cerberus: {
    up: 'Can hit two enemies at once with some of the highest Attack there is, and moves along the frontline to where it hurts most.',
    down: 'Its defences are the lowest of any pet. Focused attacks, above all affinity ones, bring it down fast.',
  },
  hellberus: {
    up: 'Everything that makes Cerberus strong, with better stats, and it hits harder every time anyone in the arena is knocked out.',
    down: 'Its defences are very low, so it has to win fast. It rarely lives to use its special twice.',
  },
  ironback_badger: {
    up: 'Block upon Block makes it the hardest pet to hurt, and an ally next to it is never picked while the Badger can be.',
    down: 'Very little damage until its special, and affinity attacks, burns and Bleeds get past its defence.',
  },
  solar_mane: {
    up: 'Half its attacks on a group blind someone, which costs them a whole attack, and its special scorches everyone round the cell it lands on.',
    down: 'Its special picks a free cell at random, so it can hit one enemy, or nobody. Alone against one enemy it is a plain attacker.',
  },
  royal_grouse: {
    up: 'Two Goose Goons take hits and turns for its team, and Strength, Block and Knighting make every ally stronger all fight long.',
    down: 'It needs allies. Once the last of them is gone, its next special is to surrender.',
  },
  madcap: {
    up: 'Gets away from being knocked out once or twice a fight, comes back with Strength each time, and goes on tearing into the backline.',
    down: 'Very little health and defence, so its lives go fast. A bad roll or two leaves it with almost nothing to come back on.',
  },
  emboar: {
    up: 'No weak stats, and its flames reach anyone. Its special burns a whole row, and those burns stack.',
    down: 'Much of its damage is burns and luck. Pets that clear burns, like Dovey, blunt it.',
  },
  necrodoodle: {
    up: 'Its curses halve enemy damage, and its special curses a whole group while still hitting hard.',
    down: 'Low health and physical defence. It relies on allies to keep attackers away.',
  },
  thunder_lion: {
    up: 'Solid all round with a hard-hitting special, and nothing can stun it. Slowed enemies act last, so its team often gets to strike first.',
    down: 'It hits one enemy at a time, and against teams without stuns its first passive does nothing.',
  },
  watthog: {
    up: 'Its lightning reaches more enemies than its attacks do, and Paralyze costs them turns.',
    down: 'Its damage depends on luck, and most of the enemies here defend as Earth, which resists Air.',
  },
  dragon_turtle: {
    up: 'High health and physical defence, and everyone who hits it loses some of their own defences for the rest of the fight.',
    down: 'Low Attack and a slow special. Stuns and affinity damage get past its defence.',
  },
  hellhound_affinity: {
    up: 'High damage from the back row, with burns on single targets and groups.',
    down: 'Burns less often and less strongly than Fluffy, and Dovey clears its burns.',
  },
  hellhound_physical: {
    up: 'Bonus damage against enemies that are nearly healthy or nearly beaten, like Fuzzy.',
    down: 'Its bonuses are smaller than Fuzzy\'s, and high physical defence slows it down.',
  },
  balto: {
    up: 'Goes first every round, and its special is the hardest single hit there is. It can also pull a protected enemy into the open.',
    down: 'Its Block and Strength are soon used up. After that it is a plain attacker who hits one enemy at a time.',
  },
  felightning: {
    up: 'Its decoy distracts every enemy every round, so half their basic attacks go astray, and most of those hit nobody.',
    down: 'The lowest Attack of any pet, and little health. An attack that hits an area clears its decoy for free.',
  },
  mosstiff: {
    up: 'Heals more than any other pet, keeps itself up while doing it, and helps an ally once more when it falls.',
    down: 'Low damage, and Attackers roll with advantage against it. The ally that takes its cell can end up in a bad place.',
  },
  mega_chicken: {
    up: 'Some of the highest Attack there is, on anyone it likes, and Bleeds that never wear off.',
    down: 'The lowest health of any pet. It rarely gets to use its special more than once.',
  },
  terror_terrier: {
    up: 'Keeps at one enemy until it is stunned, cannot be stunned by counters itself, and drags enemies out of formation.',
    down: 'Low special charge, and it is only as good as the turns it takes away.',
  },
  wild_cat: {
    up: 'Reaches the backline, where it rolls with advantage against healers and supports. Best against enemies close to their special.',
    down: 'It hits one enemy at a time, and a row with only a tank in it gives it nothing soft to jump on.',
  },
  bellybummer: {
    up: 'Halves the attacks of the strongest enemy all fight long, and its Shunts and its special keep the others from theirs.',
    down: 'Very frail, and enemies who win with basic attacks hardly notice its Shunts.',
  },
  scruffy: {
    up: 'No debuff works on it, it softens area attacks for everyone they hit, and its special gives the whole team Block.',
    down: 'Does almost no damage, charges slowly, and affinity attacks go right through it.',
  },
  bone_boar: {
    up: 'Hits two enemies deep, goes past shields, and leaves Bleeds that never wear off. The longer a fight, the more they hurt.',
    down: 'It has no way to protect itself, and pets that clear debuffs undo its Bleeds.',
  },
  gnollbacabra: {
    up: 'High Attack, and every attack weakens two enemies. Its special halves the damage of the strongest one for good.',
    down: 'Low health and defences, so it is one of the first to fall. Its special does no damage.',
  },
  cream_hog: {
    up: 'Hard to bring down, heals and cleanses its team, and once a fight it saves an ally from a blow that would have knocked it out.',
    down: 'It does very little damage and charges very slowly. The blow it takes for an ally can be its own last.',
  },
  milk_truck: {
    up: 'Takes more damage than any other pet before it falls, heals itself every round, and charges faster when attacked.',
    down: 'Almost no damage, and its special is slow unless enemies attack it. It delays a loss more often than it earns a win.',
  },
  quillbacabra: {
    up: 'Its Quills make every later attack on an enemy hurt more, whoever lands it. It is at its best in a team that attacks a lot.',
    down: 'Low health for a tank. It draws attacks it cannot take for long.',
  },
  famine_wolf: {
    up: 'A quarter of its attacks do double damage, and every knockout makes it stronger for the rest of the fight.',
    down: 'Squishy for the front, and a bad run of luck leaves it with ordinary damage.',
  },
  punchadillo: {
    up: 'Its special gives every enemy Stun Counters, and a stun spreads more to those next to the target.',
    down: 'Charges slowly, and without its special a stun takes three attacks on the same enemy.',
  },
};

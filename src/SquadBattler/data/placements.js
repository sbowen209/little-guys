/**
 * @file data/placements.js
 * @description Why each pet sits where it does on the tier list: what lifts it, and what holds
 * it back. Plain words, one or two short sentences each. The numbers beside them on screen come
 * from measured.js, so keep exact figures out of here.
 */

export const PLACEMENTS = {
  /* ── Virgil's pets ──────────────────────────────────────────────── */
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
    down: 'It poisons its own team too, and Dovey and Milk Truck can clear the poison off their allies.',
  },
  peanut: {
    up: 'Stuns each enemy the first time it targets them, and every stun charges its special faster. It is sturdy enough to reach most of them.',
    down: 'Below average damage, and only the first hit on each enemy is a sure stun.',
  },
  lovey: {
    up: 'Draws attacks, soaks up a lot of damage and shields the allies next to it.',
    down: 'Deals almost no damage. Without Dovey beside it, it misses the bond that makes them both strong.',
  },
  dovey: {
    up: 'Lasts longer than almost any pet, and heals, shields and clears debuffs around it. Very good against burns and poison.',
    down: 'Deals little damage, and its low physical defence lets physical attackers through.',
  },
  celery: {
    up: 'Every cut makes later hits from the whole team hurt more, and repeated cuts bleed.',
    down: 'Very frail for a pet that fights in front. It is often knocked out before its cuts pay off.',
  },
  fish_sticks: {
    up: 'Hits up to twice as hard when it is nearly knocked out, stuns a whole row, and stuns whoever finishes it.',
    down: 'So fragile that it rarely gets more than a hit or two at its strongest.',
  },

  /* ── Wild pets ──────────────────────────────────────────────────── */
  cerberus: {
    up: 'Takes far less damage while an ally stands next to it, and hits two enemies at once.',
    down: 'Its defences are low. When its neighbours fall, it soon follows.',
  },
  hellberus: {
    up: 'Everything that makes Cerberus strong, with better stats, and it hits harder every time anyone in the arena is knocked out.',
    down: 'Its defences are low. Knock out the allies next to it and it loses its protection, though each one adds to its damage.',
  },
  emboar: {
    up: 'Among the highest damage of any pet. It burns everyone who hits it, so attacking it always costs something.',
    down: 'Low health, and much of its damage is burns. Pets that clear them, like Dovey, blunt it.',
  },
  necrodoodle: {
    up: 'Its curses halve enemy damage, and its special curses a whole group while still hitting hard.',
    down: 'Low health and physical defence. It relies on allies to keep attackers away.',
  },
  thunder_lion: {
    up: 'Builds stuns quickly, and its special hits every enemy at once and adds a Stun Counter to each.',
    down: 'Its special spreads damage thinly over the whole squad, so healers can undo a lot of it.',
  },
  watthog: {
    up: 'Each attack jumps to a second enemy, and being hit charges its special faster.',
    down: 'Loses much of its damage when enemies stand apart, and it has low health.',
  },
  dragon_turtle: {
    up: 'Huge health and physical defence, and everyone who hits it loses some of their own defences for the rest of the fight.',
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
    up: 'Its first attack does more than twice its usual damage, which can cripple an enemy straight away. Its special hits a whole row.',
    down: 'After that first attack it is an ordinary attacker. A tank can absorb the opening hit, and an early stun spoils it.',
  },
  felightning: {
    up: 'Gives its allies twice as much charge as other Supports, so the whole team uses its specials sooner.',
    down: 'Weak attacks and low health. It is only as good as the specials it charges.',
  },
  mosstiff: {
    up: 'Heals more than any other pet, which wins long fights, and heals an ally once more when it is knocked out.',
    down: 'Deals almost no damage, and big hits outpace its healing.',
  },
  mega_chicken: {
    up: 'Its special bleeds a whole column, and it halves the defences of whoever knocks it out.',
    down: 'Low health for the front line, so it often falls before the bleeding adds up.',
  },
  terror_terrier: {
    up: 'Often halves the next hit against it. Enemies it stuns also lose health and charge.',
    down: 'Low Attack, and it needs several hits to build up a stun.',
  },
  wild_cat: {
    up: 'High Attack, with bonuses against enemies close to their special and for every enemy already down.',
    down: 'Hits one enemy at a time, and its bonuses arrive late in the fight.',
  },
  bellybummer: {
    up: 'Blocks one enemy\'s special for three rounds, weakens the first attacks of the enemy it faces, and steals charge.',
    down: 'The lowest health of any pet and little damage. What it does to enemies at the start wears off.',
  },
  scruffy: {
    up: 'No debuff works on it: burns, poison, stuns and curses are all ignored. It is hard to finish off when badly hurt.',
    down: 'Deals little damage, charges slowly, and only helps its team by drawing attacks.',
  },
  bone_boar: {
    up: 'Starts with a shield and adds to it with every attack. Its special hits two enemies deep, with extra damage to tanks.',
    down: 'Without a tank in front of it to break, it is an average attacker.',
  },
  gnollbacabra: {
    up: 'High Attack, and it can curse an enemy or lower its Attack for the rest of the fight.',
    down: 'Low defences, and it weakens one enemy at a time while the others keep fighting.',
  },
  milk_truck: {
    up: 'Takes more damage than any other pet before it falls, heals itself every round, and charges faster when attacked.',
    down: 'Almost no damage, and its special is slow unless enemies attack it. It delays a loss more often than it earns a win.',
  },
  quillbacabra: {
    up: 'Shields itself and the allies in its column, hurts everyone who hits it, and hurts whoever knocks it out even more.',
    down: 'Low damage, and its shields only reach allies standing in the same column.',
  },
  famine_wolf: {
    up: 'Always goes for the weakest enemy, sometimes hits much harder, and gains Attack with every knockout.',
    down: 'It rarely gets enough knockouts to grow strong, and it ignores more dangerous enemies.',
  },
  punchadillo: {
    up: 'When it stuns an enemy, those next to it get a Stun Counter too, and the next two hits on Punchadillo do half damage.',
    down: 'Too slow on its own: stuns take several hits to build, and its special charges slowly.',
  },
};

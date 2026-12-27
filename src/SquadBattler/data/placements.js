/**
 * @file data/placements.js
 * @description Why each pet sits where it does on the tier list: what lifts it, and what holds
 * it back. Plain words, one or two short sentences each. The numbers beside them on screen come
 * from measured.js, so keep exact figures out of here.
 */

export const PLACEMENTS = {
  /* ── The farm pets ──────────────────────────────────────────────── */
  fruit_punch: {
    up: 'The hardest puncher there is, and harder still with debuffs on it. When the first ally falls every one of its stats goes up.',
    down: 'The last turns it gives count for the enemy too, and it fights in front, where everyone can reach it.',
  },
  birthday_phoenix: {
    up: 'Heals its team and buffs whoever it heals, and it has to be knocked out twice. Each comeback hands out buffs and debuffs.',
    down: 'Nobody knows who its special will pick or how strong it will be, and its party hands the enemy buffs and your own team debuffs too.',
  },
  fuzzy: {
    up: 'Finishes off whoever is hurt, marks a target for the whole team, and its special tears down both defences for good.',
    down: 'Fights at the front without a tank\'s toughness, and against an enemy in full health it is a plain attacker.',
  },
  fluffy: {
    up: 'Finishes off the hurt from the back row, burns them, and takes an enemy off the board for the rest of a round.',
    down: 'Not very sturdy, and its special goes for anyone at random, also for someone who has already had a turn.',
  },
  syrup: {
    up: 'Its poison piles up on everyone it hits and everyone who hits it, and its special comes often and reaches the whole squad.',
    down: 'Very little damage of its own, and pets that clear debuffs, like Dovey and Cream Hog, undo its work.',
  },
  peanut: {
    up: 'Builds stuns on a whole column at once, charges its team with lightning, and its storm goes on costing enemies turns for three rounds.',
    down: 'Low damage, shared out over everyone it hits, and its storm takes a while to charge.',
  },
  honey_buddy_bear: {
    up: 'Its honey feeds whoever hits next, and everyone who tastes it is a little stronger for the rest of the fight. Its special covers the whole enemy squad in it.',
    down: 'It needs allies who attack: nobody else can use the honey. One turn in three it eats instead of helping.',
  },
  lovey: {
    up: 'Hard to bring down, and his special weakens a whole group of enemies, costs each of them a buff, and opens some of them up to the next attack.',
    down: 'Without Dovey both of his passives do nothing at all, and affinity attacks get past his defence.',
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
    down: 'Affinity attacks, burns and Bleeds get past its defence, and it needs a few rounds of Blocks before its special hits hard.',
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
    up: 'Gets away from being knocked out up to eight times, with Strength each time, and goes on tearing into the backline.',
    down: 'Very little health, and even less after its first escape. Burns, Bleeds and attacks on an area take its lives quickly.',
  },
  cupig: {
    up: 'Draws attacks away from its whole team and takes only half of them, while it goes on healing and clearing debuffs.',
    down: 'Little damage and a slow special. Attacks on an area, Burn, Poison and Bleed hurt it like anyone else.',
  },
  foxy: {
    up: 'Every enemy its decoy distracts may hit a friend instead, so a strong squad does much of the work against itself.',
    down: 'Frail, with little Attack of its own. An enemy with nobody left beside it cannot be fooled.',
  },
  punchadillo_creed: {
    up: 'Everything Punchadillo does, and whoever is stunned takes three times the damage from it and flies to the back.',
    down: 'Somebody has to be stunned first. Against enemies who cannot be, it is a plain Punchadillo.',
  },
  honey_badger: {
    up: 'As hard to hurt as the Ironback Badger, and every enemy who comes over for a melee attack is weaker for the rest of the fight.',
    down: 'Ranged attackers never touch the honey, and affinity attacks, burns and Bleeds get past its defence.',
  },
  man_boar_pig: {
    up: 'What it throws is the hardest single hit there is, on anyone at all, and in between it tears through two enemies at once.',
    down: 'A friend takes half of what every throw does to the enemy, and a weak one can go down with it. It has no way to protect itself.',
  },
  ice_mane: {
    up: 'While it stands, all five of its team have had their turns before any enemy moves, so whoever they knock out or stun never gets to act.',
    down: 'The turn order goes with it when it falls, it fights up close, and it hits one enemy at a time.',
  },
  darkwing_duck: {
    up: 'Attacks twice every turn, on anyone at all, with Bleeds that never wear off. No Tank and no taunt can stop it.',
    down: 'Very little health, and it does not choose who it hits, so its damage is spread over the whole squad.',
  },
  cavacabra: {
    up: 'Three times the damage with every swing that lands, whoever stands in the way, and nothing can lead it astray.',
    down: 'About half its swings hit nobody, more as the enemy squad gets smaller, and now and then it hits a friend.',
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
    down: 'Much of its damage is burns, and pets that clear them, like Dovey, take that away.',
  },
  hellhound_physical: {
    up: 'Bonus damage against enemies that are nearly healthy or nearly beaten.',
    down: 'In between it is a plain attacker, and high physical defence slows it down.',
  },
  balto: {
    up: 'Goes first every round, and its special is one of the hardest hits there is. It can also pull a protected enemy into the open.',
    down: 'Its Block and Strength are soon used up. After that it is a plain attacker who hits one enemy at a time.',
  },
  felightning: {
    up: 'Its decoy distracts every enemy every round, so half their basic attacks go astray, and most of those hit nobody.',
    down: 'Little Attack and little health. An attack that hits an area clears its decoy for free.',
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
    down: 'Affinity attacks go right through it, and its special does no damage.',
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
    down: 'Little damage, and its special comes once or twice a fight. The blow it takes for an ally can be its own last.',
  },
  jackalope: {
    up: 'Attacks on an area never touch it, its first kick at anyone counts double towards a stun, and the longer it lives the more often it attacks.',
    down: 'Its defences are among the lowest there are, and it needs time: without a special or two it is an ordinary attacker.',
  },
  clay_pigeon: {
    up: 'Wastes the turn of one enemy every round, special and all, and there is hardly a way through its physical defence.',
    down: 'Affinity attacks from anyone it did not taunt go right through it, and its rock does nothing by itself.',
  },
  cockatrice: {
    up: 'Counts towards a stun on up to four enemies at once, and whoever turns to stone loses turns and then takes a double blow. It is sturdy too.',
    down: 'Against enemies who stand apart its breath hits only one or two, and any attack on a stone enemy sets it free again.',
  },
  stellar_peacock: {
    up: 'Everyone on its team gets to their special sooner, and small heals and cleanses come with every attack. At its best with melee pets, who heal on its road.',
    down: 'Frail for a healer, and its road does nothing for or against anyone who attacks from afar.',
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

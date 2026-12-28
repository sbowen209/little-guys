/**
 * @file data/placements.js
 * @description Why each pet sits where it does on the tier list, in plain words: one or two short sentences each.
 *
 *   why    what puts it in its tier, and what keeps it out of the next one
 *   good   what it does well, and how that works
 *   bad    what holds it back, and who takes advantage of it
 *   tip    how to use it, for a farm pet, and how to beat it, for a pet of Konga
 *
 * The numbers beside them on screen come from measured.js, so keep damage, wins and ranks out of here. Those of a passive or a
 * special may be here, and have to change with it. A shelved pet is not on the list, so it needs no `why` and no `tip`.
 */

export const PLACEMENTS = {
  /* ── The farm pets ──────────────────────────────────────────────── */
  fruit_punch: {
    why: 'Nobody else on the farm is this hard to bring down and hits this hard. It even gets better when a fight goes badly.',
    good: 'All its stats go up 12% when the first ally falls, and every debuff on it adds damage. Its special stuns whoever the target flies into.',
    bad: 'Block halves its big single hits, so the badgers and Royal Grouse hold it off. The last turns it gives are for the enemy too.',
    tip: 'Put it in front, with your frail attackers behind it. It likes a fast fight, next to Fuzzy, Syrup or Celery.',
  },
  birthday_phoenix: {
    why: 'It heals, makes whoever it heals stronger, and has to be knocked out twice. No other Healer brings all of that.',
    good: 'Every heal comes with two buffs. When it comes back, each ally gains a buff and each enemy a debuff.',
    bad: 'Much of it is luck: its special picks friend or foe at random, and its party hands your own team debuffs too.',
    tip: 'Let it stand in the open next to somebody: it can afford to fall once. Squash and Fluffy make the most of its buffs.',
  },
  fuzzy: {
    why: 'Good at everything an attacker needs, and its Mark helps the whole team. One enemy at a time is what keeps it out of A.',
    good: 'Does up to 50% more damage to the hurt, and its special takes 20% off both defences for the rest of the fight.',
    bad: 'Tanks blunt it: it rolls the lower of two dice against them. While everyone is unhurt it is a plain attacker.',
    tip: 'It hits as well from any cell, so let someone tougher stand in front. Squash hurts enemies for it to finish.',
  },
  fluffy: {
    why: 'It does more damage than any other farm pet, from the safest spot there is. Its low health keeps it out of A.',
    good: 'Fire is super effective on Earth, which half of Konga defends with. A burn that knocks someone out fills its special at once.',
    bad: 'It falls fast in the open. Solar Mane puts burns out, and Mad Cat and Mad Puss go for the back column, where it likes to be.',
    tip: 'Always behind somebody. Against the cats, move it up to the middle column.',
  },
  syrup: {
    why: 'Its poison adds up to an attacker\'s damage, on everyone at once. Its own hits are weak, so it needs time, and that makes it a B.',
    good: 'Its special comes sooner than anyone\'s and poisons the whole squad. Whoever hits it is poisoned too.',
    bad: 'Fire hurts it, above all from Cerberus and Solar Mane. Dovey, Cream Hog and the Peacock wash poison off, and Scruffy never has any.',
    tip: 'Keep it alive in a back corner and let others finish the job. It is your best answer to the foxes.',
  },
  peanut: {
    why: 'The turns it takes away are worth more than its damage, which is the lowest of all Stunners.',
    good: 'Every attack counts towards a stun on a whole column, and its storm costs enemies turns for three rounds, wherever they stand.',
    bad: 'Thunder Mane and Ice Mane cannot be stunned and grow stronger from it, and Terror Terrier hands the counters back.',
    tip: 'Pair it with Honey: one attack licks the honey off a whole column. A Spring square suits it better than anyone.',
  },
  lovey: {
    why: 'Both his passives are for Dovey, so without her he is a Tank with nothing extra. Next to her, both are worth far more.',
    good: 'He is hard to bring down, and his special weakens a whole group, takes a buff off each, and opens half of them up to the next hit.',
    bad: 'Affinity attacks get past his armour, lightning most of all, and few pets wait longer for their special.',
    tip: 'Right next to Dovey, in the front. If he has to go without her, send him against Mad Puss or Hellberus.',
  },
  dovey: {
    why: 'Her heals are the smallest of any Healer, because she heals Lovey as well every time. Without him that half is lost.',
    good: 'She is hard to bring down, and her special shields two allies and washes every debuff off them, even stone.',
    bad: 'Attackers roll the higher of two dice against her, and one good attacker does more than she can heal.',
    tip: 'Right next to Lovey: every special of theirs then sets off the other one too, and their attacks shield each other.',
  },
  celery: {
    why: 'Only Cerberus and Hellberus have more Attack, but few pets fall sooner. How far it gets depends on who stands in front of it.',
    good: 'It cuts through what keeps others alive: shields, buffs and heals. With both blades sharp it attacks twice.',
    bad: 'It falls fast in the open, Tanks blunt it, and one round in four both blades are blunt.',
    tip: 'Always behind somebody. Bring it against Healers and Supports, and not against armour.',
  },
  honey_buddy_bear: {
    why: 'By itself it does the least damage of all. What it is worth is what the others make of its honey.',
    good: 'Whoever licks its honey is healed, charged and 2% stronger for the rest of the fight. Its special covers every enemy at once.',
    bad: 'One turn in three it eats alone, and in a fast fight, as against the ducks, the honey never pays off.',
    tip: 'With Peanut, who licks a whole column at once. It is sturdy, so it can stand in the open.',
  },
  fish_sticks: {
    why: 'It hits hard for a Stunner and can reach anyone, but it often falls before it can use its special twice.',
    good: 'Its special hits a whole row, harder the more enemies are in it. Whoever knocks it out is stunned.',
    bad: 'Its defences are low, and enemies it moves can end up better off. Thunder Mane shrugs off its stuns and its water.',
    tip: 'Hide it in the middle of a row of three, where no basic melee or ranged attack can pick it.',
  },

  /* ── The pets of Konga ──────────────────────────────────────────── */
  cerberus: {
    why: 'It has the highest Attack of all plain pets, and often lands it on two enemies at once. Its defences keep it well short of S.',
    good: 'It bites two pets side by side, and moves along the front to a row where it does 30% more damage.',
    bad: 'Its defences are among the lowest there are and nothing protects it, so it loses to anyone who gets to it first.',
    tip: 'Don\'t let two pets stand one above the other with nobody in front of them. Squash trades well with it, and Syrup badly.',
  },
  hellberus: {
    why: 'The only S among the variants: all that Cerberus has, a little better, and more damage for everyone who falls.',
    good: 'Every knockout on either side adds 12% to its damage for good. After three of them nothing hits harder.',
    bad: 'It is as easy to hurt as Cerberus, and until someone falls it is hardly more than one.',
    tip: 'Bring it down while everyone still stands. Lovey and Gnollbacabra take the edge off its bites.',
  },
  ironback_badger: {
    why: 'Nobody guards better, and its special hits hard once it has Block to spend. The slow start keeps it in B.',
    good: 'It gains Block every round, and nobody next to it can be picked while the Badger can be.',
    bad: 'Affinity attacks, burns, poison and Bleeds get past its armour, and the first rounds it does little.',
    tip: 'Many small hits use up its Block, so bring Peanut, Honey or Syrup. Squash and Fuzzy waste their big hits on it.',
  },
  solar_mane: {
    why: 'A strong attacker that also costs the enemy attacks. Too much of it is luck for an A.',
    good: 'Half its attacks blind a neighbour of the target, who then misses. It never burns, and puts out half its allies\' burns.',
    bad: 'Its special lands on a free cell at random, and can miss everyone. Enemies who stand alone are never blinded.',
    tip: 'Stand your pets apart, and leave Fluffy at home: too many of its burns go out.',
  },
  royal_grouse: {
    why: 'The best Support there is: it brings two bodies of its own and makes every ally stronger all fight long.',
    good: 'Every attack hands out Strength and Block, and each special raises all stats of an ally for good.',
    bad: 'All of that needs allies. When none are left, its next special is to surrender.',
    tip: 'Peanut hits the Goose Goons along with the rest. Knock out its friends first, and it gives up by itself.',
  },
  madcap: {
    why: 'It has to be knocked out nine times, and gains Strength each time it gets away. Only its tiny health holds it back.',
    good: 'It goes for the back column from wherever it lands, with 25% more damage there.',
    bad: 'After an escape it has only a ninth of its health, so anything small costs it the next life.',
    tip: 'Burns, poison and attacks on an area take its lives quickly. Lovey and Peanut do well, and Fluffy badly.',
  },
  cupig: {
    why: 'It draws attacks off its whole team and takes only half of each, while it goes on healing.',
    good: 'A single attack picks it twice as often as anyone else, Tanks or not. Once a fight it takes the blow that would fell an ally.',
    bad: 'It does little damage, and attacks on an area, burns, poison and Bleeds hurt it in full.',
    tip: 'Use attacks that hit several at once. Celery and Fish Sticks do well against it.',
  },
  foxy: {
    why: 'It turns the enemy\'s own strength against them, and that makes it an A with hardly any Attack of its own.',
    good: 'An attack that goes astray hits one of the attacker\'s friends, and its decoy distracts every enemy, every round.',
    bad: 'It is frail, only basic attacks can go astray, and with one enemy left there is nobody to fool.',
    tip: 'Syrup is the answer, and Peanut after that: they hit several at once, and that clears the decoy too.',
  },
  punchadillo_creed: {
    why: 'Whoever is stunned takes three times the damage from it. That one punch makes an A out of a C.',
    good: 'It stuns by itself, spreads counters to the neighbours, and sends whoever it punishes flying to the back.',
    bad: 'It needs a stunned enemy first. Against those who cannot be stunned it is a plain Punchadillo.',
    tip: 'Stand your pets apart so that counters don\'t spread, and let Dovey wash them off. Fuzzy and Squash do poorly.',
  },
  honey_badger: {
    why: 'As hard to hurt as the Ironback Badger, and whoever comes close is weaker for the rest of the fight.',
    good: 'Every step through its honey makes a melee attacker 5% weaker, up to 15%. Its special hits harder for each Block it has.',
    bad: 'Ranged attackers never touch the honey, and affinity attacks, burns and poison get past its armour.',
    tip: 'Fluffy, Syrup and Honey stay out of the honey. Fuzzy and Squash have to walk through it.',
  },
  man_boar_pig: {
    why: 'Its throw is the hardest single hit there is, and it can land on anyone. Its own team pays for that.',
    good: 'Between throws it goes past shields, hits two enemies deep and leaves Bleeds.',
    bad: 'The ally it throws takes half of the damage too, and can go down with it. Nothing protects the boar itself.',
    tip: 'Get through the first throw, and it wears down its own side. Fish Sticks and Squash do best against it.',
  },
  ice_mane: {
    why: 'With five turns before your first one, its team often knocks someone out who has not done anything yet.',
    good: 'Its whole team goes first while it stands, whoever it hits goes last, and it cannot be stunned.',
    bad: 'It hits one enemy at a time, up close, and when it falls the turn order is gone.',
    tip: 'No stuns: they make it stronger, so leave Peanut out. Honey, Celery and Fuzzy do best.',
  },
  darkwing_duck: {
    why: 'Two attacks every turn, on anyone it likes, from a body that lasts about six turns. Just enough for an A.',
    good: 'No Tank and no taunt gets in its way, its Bleeds never wear off, and its special hits everyone.',
    bad: 'It has very little health and does not choose its targets, so its damage is spread over the whole squad.',
    tip: 'Reach it early. Dovey washes the Bleeds off, and Squash and Lovey hold up well. Honey and Peanut are too slow.',
  },
  cavacabra: {
    why: 'Three times the damage with every swing that lands, and about half of them do.',
    good: 'Nothing leads it astray and nobody is covered from it. Its special always finds the enemy who stands alone.',
    bad: 'The fewer enemies are left, the more often it misses, and one swing in ten can hit a friend next to it.',
    tip: 'Nobody can hide from it, so bring health: Lovey does well, and Fluffy and Syrup do not.',
  },
  emboar: {
    why: 'Nothing about it is weak and nothing stands out. Flames that reach anyone lift it above the plain attackers.',
    good: 'After every attack flames shoot up in one enemy cell, and its special burns a whole row.',
    bad: 'The flames often come up in an empty cell. Dovey washes burns off, and Solar Mane puts them out.',
    tip: 'Its special takes your fullest row. Celery, Fish Sticks, Lovey and Dovey resist its fire.',
  },
  necrodoodle: {
    good: 'Its curses halve enemy damage, and its special curses a whole group while still hitting hard.',
    bad: 'Low health and physical defence. It relies on allies to keep attackers away.',
  },
  thunder_lion: {
    why: 'A strong attacker without a weak side. It hits one enemy at a time, and that keeps it in B.',
    good: 'It cannot be stunned, and gains charge, Strength and Block when an ally is. Whoever it hits goes last.',
    bad: 'Against a team without stuns its first passive does nothing, and physical attacks get through to it.',
    tip: 'Leave Peanut and Fish Sticks at home. Honey, Sprinkles, Celery and Fuzzy do best against it.',
  },
  watthog: {
    why: 'Steady damage from the back that reaches more enemies than it aims at. How much is up to luck.',
    good: 'Its lightning can jump on and on, and from round 2 it strikes two cells every round, which can cost turns.',
    bad: 'Earth resists its lightning, and half of Konga defends with that. With bad luck it hits one enemy and no more.',
    tip: 'Syrup and Honey resist it. Fluffy reaches it in the back row.',
  },
  dragon_turtle: {
    good: 'High health and physical defence, and everyone who hits it loses some of their own defences for the rest of the fight.',
    bad: 'Low Attack and a slow special. Stuns and affinity damage get past its defence.',
  },
  hellhound_affinity: {
    good: 'High damage from the back row, with burns on single targets and groups.',
    bad: 'Much of its damage is burns, and pets that clear them, like Dovey, take that away.',
  },
  hellhound_physical: {
    good: 'Bonus damage against enemies that are nearly healthy or nearly beaten.',
    bad: 'In between it is a plain attacker, and high physical defence slows it down.',
  },
  balto: {
    why: 'The best body of all plain attackers, and always the first to act. Once its Block and Strength are gone it has no more tricks.',
    good: 'It goes first every round, and its special is a very hard hit that also pulls a covered enemy into the open.',
    bad: 'It hits one enemy at a time and does nothing for its team. The Badger holds it off well.',
    tip: 'Its special goes for someone with an ally behind them. Peanut does well: a stunned Balto is not first.',
  },
  felightning: {
    why: 'It hardly hurts anyone. All it is worth is in the attacks that miss because of it.',
    good: 'Its decoy distracts every enemy every round, and half of their basic attacks go for the wrong cell.',
    bad: 'It has little health, specials never go astray, and an attack on an area clears the decoy for free.',
    tip: 'Bring Syrup or Peanut. Sprinkles and Lovey do poorly.',
  },
  mosstiff: {
    why: 'It heals more than any other pet, but a fight has to be won as well, and it adds very little damage.',
    good: 'It gathers heals by itself, and when it falls, an ally takes its cell and is healed.',
    bad: 'Attackers roll the higher of two dice against it, and healing fades after round 10.',
    tip: 'Celery turns its heals into damage. Or knock out the attackers first: it cannot win alone.',
  },
  mega_chicken: {
    why: 'Very high Attack on the smallest body of all plain pets. It is gone after about six turns.',
    good: 'It reaches anyone, and its Bleeds stay for the rest of the fight, so even a short life does damage.',
    bad: 'It has nothing to protect itself with, and often falls before its special comes a second time.',
    tip: 'Race it with Squash. Honey and Peanut need more time than it leaves you.',
  },
  terror_terrier: {
    why: 'Tough and stubborn, but it takes away one turn at a time and does little damage.',
    good: 'It stays with one enemy until that one is stunned, and its special stuns at once and drags the enemy away.',
    bad: 'It waits long for its special, and against someone who cannot be stunned it has little to offer.',
    tip: 'Every Stun Counter you give it comes back to you, so leave Peanut out. Fluffy does best.',
  },
  wild_cat: {
    why: 'Strong against whoever hides at the back, and ordinary against everyone else.',
    good: 'It does 25% more damage to the back column, and more the closer its target is to a special.',
    bad: 'It hits one enemy at a time, and with nobody soft at the back it has nothing to jump on.',
    tip: 'Leave the back column empty, or put somebody sturdy there. Squash does very well against it.',
  },
  bellybummer: {
    why: 'It wins by taking things away from the enemy. How much that is depends on who it faces.',
    good: 'It halves the basic attacks of the strongest enemy all fight long, and keeps the others from their specials.',
    bad: 'It is very frail, and squads that live off basic attacks or poison hardly notice its Shunts.',
    tip: 'Its Handicap lands on your highest Attack, and Dovey can wash it off. Knock it out early.',
  },
  scruffy: {
    why: 'It makes its whole team harder to hurt, but adds little damage, and half of all attacks go right through it.',
    good: 'No debuff sticks to it, area attacks do 15% less to everyone hit along with it, and its special gives the team Block.',
    bad: 'Its affinity defence is among the lowest, and its special does no damage.',
    tip: 'Fluffy goes right through it. Poison, burns and stuns are wasted on it.',
  },
  bone_boar: {
    why: 'Two enemies with one attack and Bleeds that stay: the longer a fight, the more it has done. It has no defence but its health.',
    good: 'It goes past shields and also hits whoever stands behind its target, for half.',
    bad: 'Nothing protects it, and Dovey, Cream Hog and the Peacock wash its Bleeds off.',
    tip: 'Don\'t count on shields, and don\'t put somebody frail right behind your front. Squash trades well with it.',
  },
  gnollbacabra: {
    why: 'It makes a strong enemy weaker, but it is one of the easiest to hurt and does not keep that up for long.',
    good: 'Every attack weakens two enemies, and its special halves the damage of the strongest one for good. Nothing clears that.',
    bad: 'Its health and defences are very low, and its special does no damage.',
    tip: 'Knock it out before its first special. Fluffy does well against it, and Dovey badly.',
  },
  cream_hog: {
    why: 'It is very hard to bring down and saves one ally from a knockout. It does too little damage for more than a B.',
    good: 'Once a fight it takes the blow that would knock out an ally, and each of its heals washes off a debuff.',
    bad: 'Its special comes once or twice a fight, and the blow it takes for a friend can be its own last.',
    tip: 'It only steps in for attacks: burns, poison and Bleeds still knock its friends out. Squash and Fuzzy do well.',
  },
  jackalope: {
    why: 'One kick at a time is not much, and it takes a special or two before there are more.',
    good: 'Attacks on an area never touch it, its first kick counts double towards a stun, and each special adds an attack a turn.',
    bad: 'Its defences are among the lowest there are, and it starts slowly.',
    tip: 'Fluffy beats it better than anyone, then Fuzzy and Squash. Attacks on an area are wasted on it.',
  },
  clay_pigeon: {
    why: 'It wastes one enemy turn a round, but does little with its own, and affinity attacks bring it down fast.',
    good: 'Whoever it taunts has to attack it instead of using their special, and does 75% less damage to it.',
    bad: 'It has the lowest affinity defence of all, and its rock does nothing but stand in the way.',
    tip: 'Fluffy and Sprinkles go right through it. Celery and Fuzzy hardly scratch it.',
  },
  cockatrice: {
    why: 'Sturdy, with high damage on up to four enemies at once, and its stone costs them turns. Only Squash is stronger.',
    good: 'Its third Stun Counter turns an enemy to stone: no turns and no charge until an attack hits it, for double damage.',
    bad: 'Against enemies who stand apart its breath hits only one or two, and any attack on a stone enemy sets it free.',
    tip: 'Stand your pets apart, and bring Dovey, who washes the stone off.',
  },
  stellar_peacock: {
    why: 'It gets everyone to their special sooner, but it is frail for a Healer and heals only a little at a time.',
    good: 'All charge on its team is worth 15% more, and every attack heals an ally a little and washes off a debuff.',
    bad: 'The cats reach it at the back, and its road does nothing for or against anyone who attacks from afar.',
    tip: 'Knock it out early. Ranged pets, like Fluffy and Sprinkles, never have to cross its road.',
  },
  milk_truck: {
    good: 'Very high health, heals itself every round and gets its cleansing heal sooner when it is attacked.',
    bad: 'Very low Attack. Without an attacker beside it, it only delays the end.',
  },
  quillbacabra: {
    why: 'It has little health for a Tank. Its Quills make up for that: every later hit on that enemy hurts more.',
    good: 'It reaches anyone, its Quills never wear off, and half the time it hits a physical melee attacker back.',
    bad: 'It falls sooner than other Tanks, and ranged and affinity attackers are never hit back.',
    tip: 'Fluffy, Syrup and Fish Sticks hurt it for free. Celery and Fuzzy pay for every attack.',
  },
  famine_wolf: {
    why: 'Any of its attacks can do double damage, but it needs knockouts to grow, and others often get them first.',
    good: 'Each knockout gives it Attack and health, and its special always does double damage to an enemy standing alone.',
    bad: 'Until its first knockout it is a plain attacker, one enemy at a time, with nothing to protect it.',
    tip: 'Keep somebody next to your frail pets, or its special hits them twice as hard. Squash does well.',
  },
  punchadillo: {
    why: 'It stuns more than most, but there is little damage behind it.',
    good: 'Its stuns spread counters to the neighbours and give it Block, and its special gives counters to everyone.',
    bad: 'Affinity attacks get past its armour, and it does next to nothing to those who cannot be stunned.',
    tip: 'Stand your pets apart so that counters don\'t spread. Fluffy does best against it.',
  },
};

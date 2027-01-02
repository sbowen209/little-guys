/**
 * @file data/placements.js
 * @description Why everyone on the home screen's tier list is where they are, in plain words, as src/SquadBattler/data/placements.js does it for the pets.
 *
 *   why    what puts them in their tier, and what keeps them out of the next one
 *   good   what they do well, and how that works        bad    what holds them back, and who takes advantage of it
 *   tip    how to use a hero or a tame one, and how to beat whoever waits in the swamp        who    'she' or 'he', for a hero
 *
 * The numbers beside them on screen come from tiers.js, so damage, wins and ranks stay out of here. Those of a passive or a special may be here, and have to
 * change with it.
 */
const WILD = {
  /* ── The Little Guys ────────────────────────────────────────────── */
  garou: {
    who: 'he',
    why: 'His tornadoes hit a whole row and a whole column every round, on top of his own turn, and whoever they hit gains a Stun Counter. A full team of five has no answer to that.',
    good: 'Whole squads lose turns to him. His special throws everybody into other squares, so whoever hid behind a Tank may not be behind it any more.',
    bad: 'He is at his best against five. In a run you meet two to four enemies, so his tornadoes sweep a lot of empty squares, and there he is not the strongest hero.',
    tip: 'Save him for crowded fights. A Tank next to him takes some of the blows, and the longer he stands, the more turns they lose.',
  },
  shiva: {
    who: 'she',
    why: 'She uses a special every single turn and has to be knocked down three times. No pet does either.',
    good: 'She gets up at half health, and the second time in full health with every stat 25% higher. Pounce finds the weakest enemy wherever it hides.',
    bad: 'She rolls the lower of two dice against Tanks, and a Taunt or a Shunt costs her the special of that turn. Getting up takes her buffs away too.',
    tip: 'Put her in front and let her fall: she is strongest once she has been down twice. Give buffs to somebody else.',
  },
  renekton: {
    who: 'he',
    why: 'No debuff sticks to him, he starts every round with a Block, and he has the most health of the five. He wins by still standing.',
    good: 'His mines go off when he knocks somebody into one, and whoever stands next to that is hurt as well. His wave carries them to where they do the most.',
    bad: 'He has the least Attack of the five, so without his mines he is slow to finish anybody. Enemies who stand apart share no blast.',
    tip: 'In the front, with your frail ones right next to him: he takes over half of what is meant for them.',
  },
  remielle: {
    who: 'she',
    why: "Nobody has better defences, and Sorrow's Children stand by her: Cass and Nero, two ghosts who take hits, shield her a little with every blow and pull enemies over to her side.",
    good: 'She hits a whole group with every attack and knocks them into each other. Whoever the ghosts wrap up does nothing for a while and takes the blows that are meant for her.',
    bad: 'Below 100 health she comes down, and loses her rams and her special for the rest of the fight. Burn and Poison do not care about her defences, and specials always hit the ghosts.',
    tip: 'Leave two free squares next to her, or one of the ghosts has nowhere to stand. She is best against enemies who stand close together.',
  },
  marinska: {
    who: 'she',
    why: 'She hurts the whole enemy team before anybody has moved, and lives off the blood. She has no stuns, covers nobody and gets up from nothing, and that makes her the last of the five.',
    good: 'Blood Rain hits everybody for three more rounds, and half of what she does not need of the healing goes to her most hurt ally.',
    bad: 'She has the lowest physical defence of the five. Dodging only works in the backline, and hardly against specials.',
    tip: 'In the backline she dodges 5 in 6 basic melee attacks, and puddles do nothing to her. Put somebody sturdy in front.',
  },

  /* ── The swamp ──────────────────────────────────────────────────── */
  hydra: {
    why: 'It bites a whole column at a time and breathes over four squares at the end of every round, on top of its own turn. This is what it would be as one of five. Where you meet it, it has more health and hits far harder.',
    good: 'Everybody it reaches gains Toxic, and what misses leaves a puddle that it can drink for health later. It takes 6 Stun Counters to stop it.',
    bad: 'It fills two squares, so blows on a random square find it twice as often. Its special only goes for one target.',
    tip: 'Do not line up in one column. Step into the puddles before it drinks them, and keep somebody sturdy in front for its five bites.',
  },
  vile_wurm: {
    why: 'No pet has more health, and its Grubs keep taking blows that were meant for it. This is what it would be as one of five. Where you meet it, it has far more health and hits far harder.',
    good: 'New Grubs come every round, and each has one last shot at whoever kills it. Its lance goes down a whole row, and its special rains on everybody.',
    bad: 'Its own bite is weak, and it waits long for its special. When it slides to another row, it squashes its own Grubs.',
    tip: 'Hit whole rows and columns, so that Grubs fall in passing. Do not stand in one row, or the lance goes through all of you.',
  },
  corpse_garden: {
    why: 'Nothing sticks to it, nothing moves it, and it roots itself anew whenever a friend falls. This is what it would be as one of five. Where you meet it, one shot of it is a very hard one.',
    good: 'Rooted, it heals a good part of its health every round, and every shot weakens its target more. It takes half the damage of blows on an area.',
    bad: 'The roots need somebody to fall first. Its sprouts have 1 health, and in the way of its friends there is little room for them.',
    tip: 'Hit it alone and hard, not all of them at once. Leave its Corpse Flowers for last if you can: each that falls plants it again.',
  },
  paralisk: {
    why: 'Whoever touches it loses turns, and so does whoever it bites. Few can hold a whole team up like that, and it hits well on top of it.',
    good: 'A melee attack on it costs a Stun Counter and Toxic. It goes for whoever is Paralyzed already, and its special adds three more of that.',
    bad: 'It has to stand in front to bite, and shots from afar pay nothing for hitting it.',
    tip: 'Shoot it, or send somebody no debuff sticks to. Wash the Paralyze off early, because it adds up.',
  },
  blightmaw: {
    why: 'Hardly any physical attack gets through its shell, and it runs through a whole row or column every turn. It does not do much damage to any one of them.',
    good: 'Everybody it runs over loses some defence for good. It drags one of you over to its side, who then takes every blow that is meant for it.',
    bad: 'Its affinity defence is no better than that of others. The one it has dragged off is back when it takes its next turn.',
    tip: 'Use affinity attacks. While it has one of yours, hit somebody else.',
  },
  snapdragon: {
    why: 'Its venom works at once, and so does everything else that hurts you every round. It is frail, but it seldom falls for nothing.',
    good: 'Every bite sets off Toxic, Poison and Burn right away. When it falls, somebody is likely to gain 8 Toxic and feel them at once.',
    bad: 'It needs a turn or two before there is much to set off, and whoever washes debuffs off takes that away again.',
    tip: 'Bring it down early, while few of you are ill, and cleanse whoever its last spray has hit.',
  },
  mire_mantis: {
    why: 'It leaps over everybody and cuts down whoever stands at the back. It has the highest Attack in the swamp, and very little to protect itself with.',
    good: 'In the backline its bite does double damage 1 time in 3. After its special nothing can hit it for a turn.',
    bad: 'Against a team without a backline it is an ordinary Attacker, and it falls to nearly anything that finds it.',
    tip: 'Put somebody sturdy at the back of every row it can reach. Hit it before its special is full.',
  },
  willow_wasp: {
    why: 'It goes before everybody else and takes a friend along, so its team is always a step ahead. Its own health is low.',
    good: 'At half its health it flies to the backline, and dodges most of what comes. What it lays in somebody eats them, and hatches.',
    bad: 'Slow takes its head start away. Shots still find it in the backline.',
    tip: 'Do not cleanse its brood in the middle of a fight unless you have to: as many hatch as there were stacks. After the fight do, or three more wait for you in the next one.',
  },
  phage_contagion: {
    why: 'It looks after Viralphages, and among pets there are none. By itself it is a Healer that has nobody to heal.',
    good: 'Next to somebody who has a strain in them it heals that one with every attack, and teaches them what the other strains do.',
    bad: 'It hits softly, and what is left of it when it splits up has 1 health each.',
    tip: 'Knock out the ones it looks after, and it is no danger any more. A blow on an area clears its copies.',
  },
  entropy_elemental: {
    why: 'Its special goes off before anybody has moved: ten beams at once, and the first and the last always find somebody. This is what it would be as one of five. Where you meet it, it has more health and hits far harder.',
    good: 'As much health as the toughest pets, and it calls up Lesser Entropy Elementals that heal it and hurry it along.',
    bad: 'The eight beams in between land on random squares, empty ones too. It fills two squares, so blows on a random square find it twice as often.',
    tip: 'Be spread out and in full health before the first round. Knock out the small ones only when you can do it in passing, because each that falls speeds up its next special.',
  },
  mimic: {
    why: 'It goes first, bites hard, and nothing sticks to it. This is what it would be as one of five. Where you meet it, it is alone against all of you, with far more health and Attack.',
    good: 'Its first bite does double damage. When it strikes out of its pile of chests it does triple.',
    bad: 'It has one attack and no friends when you meet it. Found among its chests, it loses all of them.',
    tip: 'Do not bother with stuns and debuffs. When it hides, hit as many squares at once as you can: whoever touches the right chest ends the trick.',
  },
  bog_bully: {
    why: 'Few are harder to wear down, because it heals itself every round. Hardly any pet waits longer for its special though, and its clusters can burst before it throws them.',
    good: 'It heals itself every round. Every time it is hurt, a Toxic Cluster may grow beside it, which bursts over whoever hits it up close.',
    bad: 'It heals its friends only a little. With all squares around it taken, nothing can grow there.',
    tip: 'Hit it hard and seldom, rather than often and softly. Ranged attacks burst its clusters without a price.',
  },
  swamp_dragon: {
    why: 'A Stunner that does the damage of an Attacker. It is frail for somebody who has to stand in front.',
    good: 'Its Toxic adds up, and its special does more for every one of them. It sprays anybody who is stunned, whoever did it.',
    bad: 'It needs time: the first special meets little Toxic. Whoever washes debuffs off or cannot be stunned takes most of it away.',
    tip: 'Bring it down first. If you cannot, cleanse before its special is full.',
  },
  viralmander: {
    why: 'A real Tank, and biting it hurts. It does hardly any damage itself, and its puddle only works on those who move.',
    good: 'It covers its neighbours, and whoever hits it up close may end up with Toxic and Disoriented. Its special heals it for all the Toxic you carry.',
    bad: 'Ranged attackers never touch its boils. Against a team that stays where it is, the puddle does nothing.',
    tip: 'Leave it for last, or shoot it. Do not send anybody through the puddle.',
  },
  mire_man: {
    why: 'It hits hard, heals itself, and its stench keeps handing out Stun Counters. It waits longer for its special than any pet, and its defences are nothing special.',
    good: 'Its special picks anybody, wherever they stand, and no Tank can cover them. In the swamp its Poison does more than among the pets.',
    bad: 'While it is under with somebody it does not help its team either. Its stench goes round a random square, and may reach nobody.',
    tip: 'It gets better the longer a fight takes. Finish it while its special is still charging, or wash the Poison off before it feeds on that.',
  },
  bog_bat: {
    why: 'A Healer that hurts two squares at a time, and lives long because it is so hard to hit. Its heals are small.',
    good: 'In the backline it dodges 5 in 6 melee attacks. Its sneeze hits everybody, and harder for every Poison puddle on your side.',
    bad: 'Out of the air it falls quickly, and shots reach it well enough. Whatever knocks it out of the backline takes its wings.',
    tip: 'Send your ranged attackers. A step into a puddle hurts, but the puddle is gone then, and the sneeze is weaker.',
  },
  corpse_flower: {
    why: 'It lasts long for an Attacker, and takes root once a friend has fallen. Its own hits are nothing special.',
    good: 'Whoever bites it is weaker for it, and its special weakens everybody at once. Rooted, it heals a good part of its health every round.',
    bad: 'The roots need an ally to fall first. Move it off that square, and all of them are gone.',
    tip: 'Hit it before its friends, or push it out of its square once it has taken root.',
  },
  bramble_elemental: {
    why: 'Its thorns make every later hit on you a little worse. That takes a while, and it is not sturdy enough to see much of it.',
    good: 'Every attack leaves Quills in a whole group, and they do not wear off. When it falls it leaves two Toxic Clusters.',
    bad: 'Quills reward many small hits, and it only has one a turn. Its own fall washes them off whoever felled it.',
    tip: 'Fell it with somebody who is full of Quills, or stands next to those who are: all of them lose them.',
  },
  bog_bug: {
    why: 'A third of its turns go into sipping, its plain shots are nothing much, and it does not live long.',
    good: 'After a sip or two its next shot is a very big one, with a lot of Poison, and in the swamp Poison does more than among the pets.',
    bad: 'It is frail. It hides behind its friends by itself, but without any it is out in the open.',
    tip: 'Reach over its cover with a ranged or hybrid attack. When it has sipped, get rid of it before its next turn.',
  },
  lesser_entropy: {
    why: 'It exists for its Entropy Elemental. In a team of pets it is a small Healer that falls early.',
    good: 'Next to its big one it heals it, shields it, and gives it another turn with its special.',
    bad: 'Without that one most of its card does nothing.',
    tip: 'With the big one around, every one that falls heals and charges it. Take them out with hits that are meant for others.',
  },
  phage_apocalypse: {
    why: 'By itself it is feeble, like all Viralphages, and it has the least health of them. That whoever knocks it out loses a quarter of their health does not make up for it.',
    good: 'Until it has somebody to live in, its attacks reach your whole team and weaken it.',
    bad: 'It has less health than half a pet, and its special is a way into somebody else: then it is no fifth fighter any more.',
    tip: 'Let somebody with little health to lose knock it out: it takes a quarter of their full health, so never your hero.',
  },
  phage_pandemic: {
    why: 'By itself it is feeble. As one of five it is a place in the team that hardly fights.',
    good: 'In a host it is something else: that one is healed, has a quarter more health, and its blows spread to whoever stands next to the target.',
    bad: 'It has far less health than a pet, and nothing it does alone makes up for that.',
    tip: 'Knock it out before it finds somebody. If it has, stand apart.',
  },
  phage_scourge: {
    why: 'By itself it is feeble. As one of five it is a place in the team that hardly fights.',
    good: 'In a host it is something else: that one is healed, has a quarter more health, and goes for your weakest, whoever is in the way.',
    bad: 'It has far less health than a pet, and nothing it does alone makes up for that.',
    tip: 'Knock it out before it finds somebody. If it has, no Tank covers your weakest any more: heal or shield that one.',
  },
  phage_germ: {
    why: 'By itself it is feeble. A little Toxic for everybody is not enough for one place out of five.',
    good: 'In a host it is something else: that one is healed, has a quarter more health, and adds Toxic with every basic attack.',
    bad: 'It has far less health than a pet, and it falls sooner than the other strains.',
    tip: 'Knock it out before it finds somebody. Whoever washes off debuffs takes care of the rest.',
  },
  bramble: {
    why: 'It has 40 health and is not meant to be one of five. It comes on top of a team, in a Bramble Thicket.',
    good: 'Somebody has to hit it, and that is a turn they do not spend on its friends.',
    bad: 'Anything knocks it out.',
    tip: 'Hits on a whole row or group clear it away while they do something else.',
  },

  /* ── The poachers ───────────────────────────────────────────────── */
  poacher_bruiser: {
    why: 'He hits very hard and gets one more swing when he goes down. His defences are low, so that comes soon.',
    good: 'Being hit makes him stronger, and his whirlwind lands where it reaches the most of you.',
    bad: 'He falls early to anybody, and against Tanks he rolls the lower of two dice.',
    tip: 'Knock him out when few of you stand where he can reach them, because he always has one last turn.',
  },
  beast_tamer: {
    why: 'He makes everybody next to him better: all beasts on his side do 10% more damage, and his special gives one of them two attacks. His own damage keeps him out of B.',
    good: 'He picks any target, and each hit leaves a Bleed that does not wear off, and a Stun Counter.',
    bad: 'He needs beasts: with his friends gone he only attacks, and other humans gain nothing from him.',
    tip: 'Bring down the pet he commands, and he is only a man with a whip.',
  },
  sharpshooter: {
    why: 'She makes the whole team hit her target harder, and now and then she hits twice as hard herself. She has nothing to protect herself with.',
    good: 'Whoever she hits takes 10% more damage from everybody. Her special is two basic attacks at once.',
    bad: 'The big hits are luck, 1 in 4. Block halves a hit, and she only has the one.',
    tip: 'Put a Tank where a ranged attack reaches it, at the back of a row, and she wastes her arrows on it.',
  },
};

/** The tame ones do what their wild ones do, and cannot be stunned: so what is good and bad is the same, and the rest is for having it on your side. */
const tame = (wild, why, tip) => ({ ...WILD[wild], good: `It cannot be stunned. ${WILD[wild].good}`, why, tip });
export const PLACEMENTS = {
  ...WILD,
  tame_dragon: tame('swamp_dragon', 'A Swamp Dragon that never loses a turn to a stun, and one of the best you can tame.', 'Put it next to a second Stunner: it sprays everybody who is stunned, whoever did it.'),
  tame_flower: tame('corpse_flower', 'A Corpse Flower that cannot be stunned. It lasts long, and that makes it a good fifth one.', 'Let it stand behind somebody. When a friend falls it takes that place and roots there, so it is at its best when things go wrong.'),
  tame_mander: tame('viralmander', 'A Viralmander that cannot be stunned: a Tank that is always there, with little damage of its own.', 'In the front, next to your hero. Whoever knocks enemies around sends them through its puddle.'),
  sap_sipper: tame('bog_bug', 'A Bog Bug in other colours that cannot be stunned. It sits out a third of its turns, hits hard after that, and falls quickly.', 'Give it a friend to hide behind, and leave a square behind that one free.'),
  tame_mire: tame('mire_man', 'A Mire Man that cannot be stunned. It hits hard and heals itself, and waits long for its special.', 'Take it for long fights, next to somebody else who poisons.'),
};

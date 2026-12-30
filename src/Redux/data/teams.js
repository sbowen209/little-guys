/**
 * @file data/teams.js
 * @description Who you fight: ten easy, five medium and three hard teams for each level, as the friend asked. An easy one has 2 in it, a medium one 3 and a
 * hard one 4, everyone is at the level of the zone, and one of each team is its Ace, a level higher and with the Ace's extra Health and Attack (the friend,
 * 29 December 2026). Who is in them is ours: no Swamp Dragon on level 1 but in a hard fight, and the Ace is the one of the highest tier. A Bramble only comes with
 * a Bramble Thicket, on top of these.
 *
 *   team = { name, foes: [{ id, cell, level, ace }] }     cells as in src/SquadBattler/rules/grid.js: 7, 8 and 9 are the front
 */
const SHORT = { bug: 'bog_bug', flower: 'corpse_flower', elemental: 'bramble_elemental', mire: 'mire_man', mander: 'viralmander', dragon: 'swamp_dragon' };
/** How strong the plants of an event are: "should scale higher the higher the level" (the friend). They are no fight, so they are not at the level of the zone. */
export const PLANT_LEVEL = { 1: 2, 2: 5 };
/** Somebody on a level of the swamp, and the Ace of a team there. */
export const foeOn = (level, id, cell) => ({ id, cell, level });
export const aceOn = (level, id, cell) => ({ id, cell, level: level + 1, ace: true });

/** A `*` marks the Ace. */
const lines = (level, all) => Object.entries(all).map(([name, cells]) => ({ name, foes: Object.entries(cells).map(([cell, who]) => (who.endsWith('*') ? aceOn(level, SHORT[who.slice(0, -1)], Number(cell)) : foeOn(level, SHORT[who], Number(cell)))) }));
export const TEAMS = {
  1: {
    easy: lines(1, {
      'Bog Bugs': { 4: 'bug*', 6: 'bug' }, 'Corpse Flowers': { 8: 'flower*', 5: 'flower' }, 'Bug and Flower': { 8: 'flower*', 5: 'bug' }, 'Elemental and Bug': { 8: 'elemental*', 5: 'bug' },
      'Elemental and Flower': { 8: 'elemental*', 5: 'flower' }, 'Two Elementals': { 7: 'elemental*', 9: 'elemental' }, 'Mire Man and Bug': { 8: 'mire*', 5: 'bug' }, 'Mire Man and Flower': { 8: 'mire*', 5: 'flower' },
      'Viralmander and Bug': { 8: 'mander*', 5: 'bug' }, 'Viralmander and Flower': { 8: 'mander*', 5: 'flower' },
    }),
    medium: lines(1, {
      'Mire Man and Friends': { 8: 'mire*', 5: 'bug', 4: 'flower' }, 'Elementals and Bug': { 7: 'elemental*', 9: 'elemental', 5: 'bug' }, 'Viralmander and Bugs': { 8: 'mander*', 4: 'bug', 6: 'bug' },
      'The Undergrowth': { 8: 'elemental*', 5: 'flower', 4: 'bug' }, 'Mud and Thorns': { 8: 'mire*', 7: 'elemental', 5: 'flower' },
    }),
    hard: lines(1, {
      'The Dragon\'s Garden': { 8: 'dragon*', 5: 'bug', 4: 'flower', 6: 'flower' }, 'Boils and Thorns': { 8: 'mander*', 7: 'elemental', 9: 'elemental', 5: 'bug' }, 'Mud and Fangs': { 9: 'dragon*', 8: 'mire', 5: 'flower', 4: 'bug' },
    }),
  },
  2: {
    easy: lines(2, {
      'Mire Man and Bug': { 8: 'mire*', 5: 'bug' }, 'Viralmander and Flower': { 8: 'mander*', 5: 'flower' }, 'Dragon and Bug': { 8: 'dragon*', 5: 'bug' }, 'Dragon and Flower': { 8: 'dragon*', 5: 'flower' },
      'Two Elementals': { 7: 'elemental*', 9: 'elemental' }, 'Elemental and Flower': { 8: 'elemental*', 5: 'flower' }, 'Mud and Thorns': { 8: 'mire*', 9: 'elemental' }, 'Mud and Boils': { 8: 'mire*', 7: 'mander' },
      'Fangs and Thorns': { 7: 'dragon*', 9: 'elemental' }, 'Boils and Thorns': { 8: 'mander*', 7: 'elemental' },
    }),
    medium: lines(2, {
      'The Dragon\'s Garden': { 8: 'dragon*', 5: 'flower', 6: 'bug' }, 'Two Lizards': { 9: 'dragon*', 8: 'mander', 5: 'bug' }, 'Deep Mud': { 8: 'mire*', 7: 'mire', 5: 'flower' },
      'Thorns and Boils': { 8: 'mander*', 7: 'elemental', 5: 'flower' }, 'Mud and Fangs': { 9: 'dragon*', 8: 'mire', 5: 'flower' },
    }),
    hard: lines(2, {
      'The Brood': { 7: 'dragon*', 9: 'dragon', 8: 'mander', 5: 'flower' }, 'The Whole Swamp': { 9: 'dragon*', 8: 'mire', 7: 'elemental', 4: 'flower' }, 'Fangs, Boils and Thorns': { 7: 'dragon*', 8: 'mander', 9: 'elemental', 5: 'bug' },
    }),
  },
};
/** Of six fights, so many are easy, medium and hard (the friend). */
export const GRADES = [['easy', 3], ['medium', 2], ['hard', 1]];
export const GRADE_DIE = 6;
/** The rolls that are an easy fight. Anything above this is not. */
export const NOT_EASY = GRADES[0][1];
export const gradeOf = (value) => { let left = value; return GRADES.find(([, of]) => (left -= of) <= 0)[0]; };

/** Where a fight takes place, and what that brings: as many puddles or Brambles as the level (the friend). `back` is which of his backdrops. */
export const GROUNDS = {
  poison: { name: 'Poison Swamp', back: 'a', puddle: 'poison', says: 'Poison puddles on your side. Whoever moves into one takes damage and gains Poison.' },
  toxic: { name: 'Toxic Bog', back: 'c', puddle: 'toxic', says: 'Toxic puddles on your side. Whoever moves into one takes damage and gains Toxic.' },
  bramble: { name: 'Bramble Thicket', back: 'b', says: 'Brambles fight on their side.' },
};
export const GROUND_IDS = Object.keys(GROUNDS);
/** What a puddle there does, on a level. Ours: "moderate dmg" and "a random amount" of stacks. */
export const PUDDLES = { 1: { harm: 45, stacks: [1, 2, 3] }, 2: { harm: 65, stacks: [1, 2, 3] } };

/**
 * @file data/teams.js
 * @description Who you fight: ten easy, five medium and three hard teams for each level, as the friend asked. Who is in them is ours: the weaker tiers first,
 * and no Swamp Dragon on level 1 but in a hard fight. A Bramble only comes with a Bramble Thicket.
 *
 *   team = { name, foes: [{ id, cell, level }] }     cells as in src/SquadBattler/rules/grid.js: 7, 8 and 9 are the front
 */
const SHORT = { bug: 'bog_bug', flower: 'corpse_flower', elemental: 'bramble_elemental', mire: 'mire_man', mander: 'viralmander', dragon: 'swamp_dragon' };
/** What everyone's level is by how hard a fight is meant to be. Chosen with tools/runs.mjs. */
export const LEVELS = { 1: { easy: 2, medium: 3, hard: 4 }, 2: { easy: 4, medium: 5, hard: 5 } };
/** How strong the plants of an event are: "should scale higher the higher the level" (the friend). */
export const PLANT_LEVEL = { 1: 2, 2: 5 };
/** The level of a Sap Sipper, and of the Brambles in a thicket. */
export const LONER = { 1: 4, 2: 6 };

const lines = (level, grade, all) => Object.entries(all).map(([name, cells]) => ({ name, foes: Object.entries(cells).map(([cell, id]) => ({ id: SHORT[id], cell: Number(cell), level: LEVELS[level][grade] })) }));
export const TEAMS = {
  1: {
    easy: lines(1, 'easy', {
      'Bog Bugs': { 4: 'bug', 6: 'bug' }, 'Corpse Flowers': { 5: 'flower', 8: 'flower' }, 'Bug and Flower': { 5: 'bug', 8: 'flower' }, 'Lone Elemental': { 8: 'elemental' },
      'Elemental and Bug': { 8: 'elemental', 5: 'bug' }, 'A Swarm': { 4: 'bug', 5: 'bug', 6: 'bug' }, 'Flower Bed': { 7: 'flower', 9: 'flower', 5: 'flower' }, 'Lone Mire Man': { 8: 'mire' },
      'Lone Viralmander': { 8: 'mander' }, 'Elemental and Flower': { 8: 'elemental', 5: 'flower' },
    }),
    medium: lines(1, 'medium', {
      'Mire Man and Friends': { 8: 'mire', 5: 'bug', 4: 'flower' }, 'Two Elementals': { 7: 'elemental', 9: 'elemental', 5: 'bug' }, 'Viralmander and Bugs': { 8: 'mander', 4: 'bug', 6: 'bug' },
      'The Undergrowth': { 8: 'elemental', 5: 'flower', 4: 'bug', 6: 'bug' }, 'Mud and Thorns': { 8: 'mire', 7: 'elemental', 5: 'flower' },
    }),
    hard: lines(1, 'hard', {
      'The Dragon\'s Garden': { 8: 'dragon', 5: 'bug', 4: 'flower', 6: 'flower' }, 'Boils and Thorns': { 8: 'mander', 7: 'elemental', 9: 'elemental', 5: 'bug' }, 'Mud and Fangs': { 8: 'mire', 9: 'dragon', 5: 'flower', 4: 'bug' },
    }),
  },
  2: {
    easy: lines(2, 'easy', {
      'The Undergrowth': { 8: 'elemental', 5: 'flower', 4: 'bug' }, 'Mire Man and Bug': { 8: 'mire', 5: 'bug' }, 'Viralmander and Flower': { 8: 'mander', 5: 'flower' }, 'Dragon and Bug': { 8: 'dragon', 5: 'bug' },
      'Two Elementals': { 7: 'elemental', 9: 'elemental', 5: 'flower' }, 'Viralmander and Bugs': { 8: 'mander', 4: 'bug', 6: 'bug' }, 'Flower Bed': { 7: 'flower', 8: 'flower', 9: 'flower', 5: 'bug' },
      'Mud and Thorns': { 8: 'mire', 9: 'elemental' }, 'Fangs and Thorns': { 7: 'dragon', 9: 'elemental' }, 'Boils and Thorns': { 8: 'mander', 7: 'elemental' },
    }),
    medium: lines(2, 'medium', {
      'The Dragon\'s Garden': { 8: 'dragon', 7: 'elemental', 5: 'flower', 6: 'bug' }, 'Two Lizards': { 8: 'mander', 9: 'dragon', 5: 'bug', 4: 'bug' }, 'Deep Mud': { 8: 'mire', 7: 'mire', 5: 'flower', 6: 'bug' },
      'Thorns and Boils': { 7: 'elemental', 9: 'elemental', 8: 'mander', 5: 'flower' }, 'Mud and Fangs': { 8: 'mire', 9: 'dragon', 5: 'flower', 4: 'bug' },
    }),
    hard: lines(2, 'hard', {
      'The Brood': { 8: 'mander', 7: 'dragon', 9: 'dragon', 5: 'flower', 6: 'bug' }, 'The Whole Swamp': { 8: 'mire', 7: 'elemental', 9: 'dragon', 5: 'bug', 4: 'flower' }, 'Fangs, Boils and Thorns': { 7: 'dragon', 8: 'mander', 9: 'elemental', 5: 'bug', 6: 'bug' },
    }),
  },
};
/** Of six fights, so many are easy, medium and hard (the friend). */
export const GRADES = [['easy', 3], ['medium', 2], ['hard', 1]];
export const GRADE_DIE = 6;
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

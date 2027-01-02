/** Everybody you can meet in a fight without being told who they are first. */
import { FIGHT_IDS, kindOf } from '../../Redux/rules/battle.js';
import { LEGENDS } from '../../Redux/data/creatures.js';
import { LORDS } from '../../SquadBattler/data/lords.js';
import { unitDef } from '../../SquadBattler/rules/simulate.js';

/** The tame ones and those Vex hunts have the cards of others (data/everybody.js). A draft of a variant has no card of its own yet. */
export const PLAYABLE_IDS = FIGHT_IDS.filter((id) => kindOf({ id }) !== 'tame' && !LEGENDS.includes(id) && !unitDef(id).draft);
export const PETS_OF_LORDS = [...new Set(LORDS.flatMap(({ teams }) => teams.flatMap(({ cells }) => Object.values(cells))))];

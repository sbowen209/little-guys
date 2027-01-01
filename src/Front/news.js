/**
 * @file news.js
 * @description One line under each game on the front page: what waits there. It only reads what the games keep in this browser, and loads none of them.
 * A browser that has never opened a game knows nothing about it yet, and then the line says what the game is.
 */
import { KEYS, OPEN } from '../Redux/save/keys.js';

const HEROES = { marinska: 'Marinska', garou: 'Garou', renekton: 'Renekton', shiva: 'Shiva', remielle: 'Remielle' };
const LORDS = 10;
const some = (n, one) => `${n} ${n === 1 ? one : `${one}s`}`;

function adventure(read) {
  const [bookKey, runKey] = KEYS[read(OPEN)] ?? KEYS.own;
  const [book, run] = [read(bookKey), read(runKey)];
  if (HEROES[run?.hero]) return run.zone ? `${HEROES[run.hero]} is in zone ${run.zone}` : `${HEROES[run.hero]} sets out`;
  if (!Number.isInteger(book?.cycle)) return 'Five heroes and their pets';
  return book.stage === 'lobby' ? `Cycle ${book.cycle} is ready to begin` : book.stage === 'over' ? `Cycle ${book.cycle} is over` : `Cycle ${book.cycle} is going on`;
}
function pets(read) {
  if (Object.keys(read('squad_battler_league_v1')?.open ?? {}).length) return 'A league match is going on';
  const beaten = Object.values(read('squad_battler_v2')?.league ?? {}).filter(({ won }) => won > 0).length;
  return beaten ? `${beaten} of ${LORDS} lords beaten` : 'Ten lords wait in the league';
}
function racing(read) {
  const open = read('racing_open_v1');
  if (open?.heats?.length > (open?.results?.length ?? 0)) return 'A circuit is going on';
  const mounts = read('playerProfiles');
  return Array.isArray(mounts) && mounts.length ? `${some(mounts.length, 'mount')} in the stable` : 'Race your mounts';
}

/** `read(key)` returns what is stored under it, or null. */
export const newsOf = (read) => Object.fromEntries(Object.entries({ adventure, pets, racing, gil: () => 'His schools, spells and allies' }).map(([game, say]) => {
  try { return [game, say(read)]; } catch { return [game, '']; }
}));
export const readDevice = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };

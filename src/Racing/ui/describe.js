/**
 * @file ui/describe.js
 * @description Everything the race says, in one place: what a beat means, what is on a mount, and
 * what a place on the track does. No React.
 */

import { comingUp, nextFeature } from '../rules/track.js';
import { PASSIVES } from '../data/passives.js';

/** `hex` is its colour wherever it shows. */
export const STATS = {
  speed: { label: 'Speed', hex: '#3f9fe6', text: 'How far it can move on a straight.' },
  jump: { label: 'Jump', hex: '#35b27d', text: 'What it rolls at a jump. The higher Jump also goes first.' },
  turning: { label: 'Turning', hex: '#e2664f', text: 'How far it can move in a turn.' },
};
export const STAT_IDS = Object.keys(STATS);

export const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
export const spaces = (n) => plural(n, 'space');
export const money = (n) => `${n < 0 ? '−' : ''}$${Math.abs(n).toLocaleString('en-US')}`;
export const signed = (n) => (n > 0 ? `+${money(n)}` : money(n));
export const percent = (share) => `${Math.round(share * 100)}%`;

/* ── ON A MOUNT ──────────────────────────────────────────────────── */

/** `icon` is the picture of the ability it comes from (RaceIcon.jsx). */
const STATUSES = {
  slowed: { label: 'Dazed', icon: 'dazed', hex: '#c9871f', good: false, text: 'It fell at a jump. Its next roll is halved.' },
  charged: { label: 'Charged', icon: 'super_charged', hex: '#d9a916', good: true, text: 'Its next roll is made twice, and the better one counts.' },
  resilient: { label: 'Resilient', icon: 'resilient', hex: '#3f9b57', good: true, text: 'It started this turn 3 or more spaces behind. Adds 1 to every roll.' },
  strides: { label: 'Strider', icon: 'strider', hex: '#2f8fc4', good: true, text: 'Added to its next Speed roll.' },
};
/** What is on a mount right now: [{ id, label, icon, hex, good, text, amount? }]. */
export const statusesOf = (state) => Object.keys(STATUSES).filter((id) => state[id]).map((id) => ({ id, ...STATUSES[id], ...(id === 'strides' && { amount: state.strides }) }));

/** The chance that one roll reaches `need`. */
export const chanceOf = ({ sides, bonus = 0, twice = false }, need) => {
  const one = Math.min(1, Math.max(0, (sides + bonus - need + 1) / sides));
  return twice ? 1 - (1 - one) ** 2 : one;
};
/** The next jump, and how likely this mount is to clear it as it stands. Null when none are left. */
export const nextJump = (racer, state) => {
  let next = nextFeature(state.at);
  while (next.kind === 'turn') next = nextFeature(next.at);
  if (next.kind !== 'jump') return null;
  const has = (id) => racer.passives.includes(id) && !state.used.includes(id);
  const tunnel = has('tunneling');
  return { ...next, away: next.at - state.at, tunnel, chance: tunnel ? 1 : chanceOf({ sides: racer.racingStats.jump, bonus: state.resilient ? 1 : 0, twice: state.charged || has('jumper') }, next.need) };
};

/* ── ON THE TRACK ────────────────────────────────────────────────── */

export const FEATURE_TEXT = {
  jump: ({ need }) => ({ title: `Jump: ${need} or more`, text: `Every mount that gets here rolls Jump. ${need} or more clears it, and the move goes on. Less is a fall: the move ends, and its next roll is halved.` }),
  turn: ({ at, to }) => ({ title: 'Turn', text: `A move stops here, and spaces left over are lost. From space ${at} to ${to} mounts roll Turning instead of Speed.` }),
  straight: ({ at }) => ({ title: 'End of the turn', text: `From space ${at} mounts roll Speed again. A move does not stop here.` }),
  finish: ({ at }) => ({ title: 'Finish', text: `The first mount to reach space ${at} wins at once.` }),
};
/** What a mount is coming up to, or null: { icon, words, away }, such as 'Turn in' and 6. */
const COMING = { turn: ['turning', 'Turn in'], straight: ['speed', 'Straight in'], finish: ['flag', 'Finish in'] };
export const comingTo = (at) => { const next = comingUp(at); return next && { icon: COMING[next.kind][0], words: COMING[next.kind][1], away: next.away }; };
export const nextText = (next) => {
  if (next.kind === 'jump') return `Jump of ${next.need}+ in ${spaces(next.away)}`;
  return `${next.kind === 'turn' ? 'Turn' : 'Finish'} in ${spaces(next.away)}`;
};

/* ── ONE BEAT ────────────────────────────────────────────────────── */

const nameOf = (passive) => PASSIVES[passive].name;
/** What was added to a die, and halving: '+2 Strider', '16 halved to 8'. Each is [words, tone]. */
const workings = ({ throw: { plus }, value, halved, spaces: moved }) => [
  ...plus.map(([passive, amount]) => [`+${amount} ${nameOf(passive)}`, 'good']),
  halved && [`${value} halved to ${moved}`, 'bad'],
].filter(Boolean);

/**
 * The dice of a beat as they fell, before anything is added: { stat, sides, values, kept }. `kept` is
 * the one that counts. Before a roll the values are null, and without dice there is nothing. A move, a
 * leap and a fall show the roll they come from, `since`.
 */
export const diceOf = (beat, since) => {
  if (beat.type === 'first') return beat.how === 'roll' ? { stat: 'jump', sides: beat.dice[0], values: beat.rolls, kept: beat.actor } : null;
  const roll = beat.throw || beat.glide === true ? beat : since;
  if (!roll?.throw) return null;
  const { stat, sides, plus, twice } = roll.throw;
  const bonus = plus.reduce((n, [, amount]) => n + amount, 0);
  const values = roll.rolls?.map((n) => n - bonus) ?? (twice.length ? [null, null] : [null]);
  return { stat, sides, values, kept: roll.rolls ? values.indexOf(Math.max(...values)) : null };
};

/**
 * A beat in words: { title, notes: [[words, tone]] }. A tone is 'good', 'bad' or nothing. `since` is
 * the roll this move belongs to.
 */
export const sayBeat = (beat, racers, since) => {
  const [me, other] = beat.actor === null ? [] : [racers[beat.actor], racers[1 - beat.actor]];
  const say = (title, ...notes) => ({ title, notes: notes.filter(Boolean) });
  switch (beat.type) {
    case 'start': return say('At the line', ['First past the finish wins']);
    case 'first':
      if (beat.how === 'stat') return say('Goes first', [`Jump ${beat.dice[beat.actor]} against ${beat.dice[1 - beat.actor]}`]);
      return beat.tie ? say('Level', ['Both roll again']) : say('Goes first', ['The higher Jump roll starts']);
    case 'ready': {
      const { stat, plus, twice } = beat.throw;
      return say(`Rolls ${STATS[stat].label}`,
        ...twice.map((passive) => [`${nameOf(passive)}: rolls twice`, 'good']),
        ...plus.map(([passive, amount]) => [`+${amount} ${nameOf(passive)}`, 'good']),
        beat.halved && ['Dazed: halved', 'bad'],
        [nextText(nextFeature(beat.racers[beat.actor].at))]);
    }
    case 'roll': return say(`Moves ${beat.spaces}`, ...workings(beat), beat.charged && [`${nameOf('super_charged')}: next roll is made twice`, 'good']);
    case 'move': return beat.glide ? say(`Glides ${beat.to - beat.from} more`, [nameOf('winged'), 'good']) : { ...say(`Moves ${since.spaces}`), notes: workings(since) };
    case 'jump': return say(`Rolls ${beat.value} to jump`, [`Needs ${beat.need}`], ...workings(beat));
    case 'over': return say(beat.how === 'tunnel' ? 'Goes under the jump' : 'Clears the jump', beat.how === 'tunnel' && [`${nameOf('tunneling')}: no roll needed`, 'good'], beat.glide > 0 && [`+${beat.glide} ${nameOf('winged')}`, 'good']);
    case 'fall': return beat.saved ? say('Stops at the jump', [`${nameOf('headstrong')}: next roll is not halved`, 'good']) : say('Falls at the jump', ['Next roll is halved', 'bad']);
    case 'corner': return say('Stops for the turn', [`${spaces(beat.lost)} lost`, 'bad']);
    case 'finish': return say(`${me.name} wins`, [`${spaces(beat.racers[beat.actor].at - beat.racers[1 - beat.actor].at)} ahead of ${other.name}`]);
    default: return say('');
  }
};

/** What a roll says until its dice have landed, or null for a beat that has nothing to hide. */
export const sayBefore = (beat) => (beat.type === 'roll' || beat.type === 'jump' ? `Rolls ${STATS[beat.throw.stat].label}` : null);

/** The few words that rise from a mount: [[words, tone]], or null. */
export const popOf = (beat) => {
  if (beat.type === 'over') return [beat.how === 'tunnel' ? ['Tunneled', 'good'] : ['Cleared', 'good'], beat.glide > 0 && [`Winged +${beat.glide}`, 'air']].filter(Boolean);
  if (beat.type === 'fall') return beat.saved ? [['Headstrong', 'good']] : [['Fell', 'bad']];
  if (beat.type === 'corner') return [[`${spaces(beat.lost)} lost`, 'warn']];
  return null;
};

/** Who leads, in words, for the sign over the race. */
export const leadText = (racers, states) => {
  const gap = states[0].at - states[1].at;
  if (!gap) return states[0].at ? 'Level' : null;
  return `${racers[gap > 0 ? 0 : 1].name} leads by ${Math.abs(gap)}`;
};

/** The race as a list of turns for the log: [{ index, round, actor, lines: [[words, tone]] }]. */
export const turnsIn = (beats, upTo) => {
  const turns = [];
  for (const [index, beat] of beats.slice(0, upTo + 1).entries()) {
    if (beat.type === 'ready') turns.push({ index, round: beat.round, actor: beat.actor, lines: [] });
    const lines = turns.at(-1)?.lines;
    if (!lines) continue;
    if (beat.type === 'roll') {
      const { values, kept } = diceOf(beat);
      const dice = values.length > 1 ? `rolled ${values.join(' and ')}, kept ${values[kept]}` : beat.throw.plus.length || beat.halved ? `rolled ${values[0]}` : null;
      const how = [dice, ...workings(beat).map(([words]) => words)].filter(Boolean).join(', ');
      lines.push([`${STATS[beat.throw.stat].label} ${beat.spaces}${how ? ` (${how})` : ''}`]);
    }
    if (beat.type === 'jump') lines.push([`Jump ${beat.value}, needed ${beat.need}${beat.cleared ? ': cleared' : ''}`, beat.cleared ? 'good' : 'bad']);
    if (beat.type === 'over' && beat.how === 'tunnel') lines.push(['Tunneled under the jump', 'good']);
    if (beat.type === 'over' && beat.glide) lines.push([`Winged, ${beat.glide} more`, 'good']);
    if (beat.type === 'fall') lines.push(beat.saved ? ['Headstrong, not dazed', 'good'] : ['Fell, next roll halved', 'bad']);
    if (beat.type === 'corner') lines.push([`Stopped for the turn, ${beat.lost} lost`, 'bad']);
    if (beat.type === 'finish') lines.push(['Won the race', 'good']);
    turns.at(-1).at = beat.racers[turns.at(-1).actor].at;
  }
  return turns;
};

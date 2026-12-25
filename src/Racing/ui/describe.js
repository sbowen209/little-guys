/**
 * @file ui/describe.js
 * @description Everything the race says in words. Plain facts: what was rolled, what it needed and what came of it.
 */

import { AVAILABLE_PASSIVES } from '../../data/mounts.js';
import { RESILIENT_GAP } from '../rules/race.js';
import { TRACK, inTurn, onLap, startsTurn } from '../rules/track.js';

export const ABILITIES = Object.fromEntries(AVAILABLE_PASSIVES.map(({ id, label, desc }) => [id, { id, name: label, text: desc }]));

/** The three dice. */
export const STATS = {
  speed: { label: 'Speed', hex: '#3f9fe6', text: 'How far it can move on a straight.' },
  jump: { label: 'Jump', hex: '#35b27d', text: 'What it rolls to clear a jump. The higher Jump also goes first.' },
  turning: { label: 'Turning', hex: '#e2664f', text: 'How far it can move in a turn.' },
};

export const spaces = (n) => `${n} ${n === 1 ? 'space' : 'spaces'}`;
const list = (words) => words.join(', ');

/** What is on a racer now, as { id, label, text, good, amount }. */
export const statusesOf = (state, abilities) => [
  state.dazed && { id: 'dazed', label: 'Dazed', text: 'Its next roll is halved, after a failed jump.', good: false },
  state.advantage && { id: 'advantage', label: 'Advantage', text: 'Its next roll uses two dice, and the higher one counts.', good: true },
  state.resilient && { id: 'resilient', label: 'Resilient', text: `+1 to its rolls. It began this turn ${RESILIENT_GAP} or more spaces behind.`, good: true },
  abilities.includes('strider') && state.strides > 0 && { id: 'strider', label: 'Strider', text: `+${state.strides} to its next Speed roll.`, good: true, amount: state.strides },
].filter(Boolean);

/** Why a roll is not just what the die shows. */
export const reasonsOf = ({ twice = [], bonuses = [], halved, best }) => [
  ...twice.map((id) => `Advantage from ${ABILITIES[id].name}`),
  ...bonuses.map(({ id, amount }) => `+${amount} from ${ABILITIES[id].name}`),
  halved && `${best} halved after the fall`,
].filter(Boolean);

/** The action bar: { title, say, more } for a frame. `names` are both racers' names. */
export const wordsFor = ({ type, beat, racer, skid, states }, names) => {
  const me = names[racer];
  switch (type) {
    case 'gate': return { title: 'At the start', say: 'The higher Jump goes first' };
    case 'lineup': return { title: 'Goes first', say: `Jump ${beat.jumps[racer]} against ${beat.jumps[1 - racer]}` };
    case 'rolloff': return racer === null
      ? { title: 'Roll for the start', say: 'Level', more: 'They roll again.' }
      : { title: 'Roll for the start', say: `${me} goes first` };
    case 'roll': return { title: `${STATS[beat.stat].label} roll`, say: `Moves ${beat.move}`, more: list(reasonsOf(beat)) };
    case 'run': return { title: 'Running', say: beat.ends === 'finish' ? 'Over the line' : `To space ${beat.to}`, more: '' };
    case 'stop': return { title: skid ? 'Skids' : 'Stops', say: 'The turn stops it', more: `${spaces(beat.lost)} lost.` };
    case 'jump': return { title: 'Jump roll', say: `Needs ${beat.need}`, more: list(reasonsOf(beat)) };
    case 'leap': return {
      tunnel: { title: 'Tunneling', say: 'Goes under it', more: beat.glide ? `Winged: ${spaces(beat.glide)} further.` : 'No roll needed.' },
      clear: { title: 'Clears it', say: `${beat.best} against ${beat.need}`, more: beat.glide ? `Winged: ${spaces(beat.glide)} further.` : '' },
      fall: { title: 'Falls', say: `${beat.best} against ${beat.need}`, more: 'The move ends, and the next roll is halved.' },
      steady: { title: 'Headstrong', say: `${beat.best} against ${beat.need}`, more: 'The move ends, but the next roll is not halved.' },
    }[beat.result];
    case 'final': return { title: 'The last turn', say: `${me} is first into it` };
    default: return { title: `${me} wins`, say: `by ${spaces(states[racer].position - states[1 - racer].position)}` };
  }
};

/** The same in one line, for a screen reader. */
export const announce = (frame, names) => {
  const { title, say, more } = wordsFor(frame, names);
  return `${frame.racer === null ? '' : `${names[frame.racer]}: `}${title}. ${say}. ${more ?? ''}`;
};

/** What pops up over a racer: { text, tone, icon } or null. */
export const popFor = ({ type, beat, skid }) => {
  if (type === 'leap') {
    return {
      tunnel: { text: 'Tunneling', tone: 'good', icon: 'tunneling' },
      clear: { text: 'Cleared', tone: 'good' },
      fall: { text: 'Wipeout', tone: 'bad' },
      steady: { text: 'Headstrong', tone: 'good', icon: 'headstrong' },
    }[beat.result];
  }
  if (type === 'stop' && skid) return { text: 'Skid', tone: 'warn' };
  if (type === 'roll' || type === 'jump') {
    const [id] = beat.twice;
    if (id) return { text: ABILITIES[id].name, tone: 'good', icon: id };
  }
  return null;
};

/** What a space does, for a pointer on the track. */
export const spaceText = (space) => {
  const at = onLap(space);
  if (TRACK.jumps[at]) return { title: `Jump: ${TRACK.jumps[at]} or more`, text: 'A lower Jump roll ends the move and halves the next roll.', icon: 'jump' };
  if (at === TRACK.length) return { title: 'Finish', text: 'The first racer to reach it wins.', icon: 'strong_finisher' };
  if (startsTurn(at)) return { title: 'A turn starts', text: 'Everyone stops here, however far they rolled.', icon: 'turning' };
  if (inTurn(at)) return { title: 'Turn', text: 'A move that starts here rolls Turning.', icon: 'turning' };
  return { title: 'Straight', text: 'A move that starts here rolls Speed.', icon: 'speed' };
};

/** The log: a race as turns, each with the lines that say what happened. */
export const logOf = (beats, names) => {
  const turns = [];
  for (const beat of beats) {
    const last = turns.at(-1);
    if (beat.type === 'lineup') turns.push({ round: 1, racer: beat.racer, lines: [`Goes first with Jump ${beat.jumps[beat.racer]} against ${beat.jumps[1 - beat.racer]}.`] });
    if (beat.type === 'rolloff') turns.push({ round: 1, racer: beat.racer, lines: [beat.racer === null ? `Both roll ${beat.rolls[0]} for the start, and roll again.` : `Goes first with a ${beat.rolls[beat.racer]} against ${beat.rolls[1 - beat.racer]}.`] });
    if (beat.type === 'roll') {
      const why = reasonsOf(beat);
      const extra = beat.bonuses.reduce((sum, b) => sum + b.amount, 0);
      const plain = beat.move === beat.best - extra;
      turns.push({ round: beat.round, racer: beat.racer, lines: [`Rolls ${beat.rolls.map((n) => n - extra).join(' and ')} for ${STATS[beat.stat].label}${plain ? '' : ` and moves ${beat.move}`}.${why.length ? ` ${why.join(', ')}.` : ''}`] });
    }
    if (beat.type === 'run') {
      if (beat.ends === 'turn') last.lines.push(`Stops at the turn on space ${beat.to}${beat.lost ? `, with ${spaces(beat.lost)} lost` : ''}.`);
      else if (beat.ends !== 'jump') last.lines.push(beat.ends === 'finish' ? 'Crosses the finish.' : `Reaches space ${beat.to}.`);
    }
    if (beat.type === 'jump') {
      const tried = beat.result === 'tunnel' ? '' : `with a ${beat.best} against ${beat.need}`;
      last.lines.push({
        tunnel: `Tunnels under the jump on space ${beat.space}.`,
        clear: `Clears the jump on space ${beat.space} ${tried}.`,
        fall: `Falls at the jump on space ${beat.space} ${tried}. Its next roll is halved.`,
        steady: `Fails the jump on space ${beat.space} ${tried}, but stays up: Headstrong.`,
      }[beat.result] + (beat.glide ? ` Winged adds ${spaces(beat.glide)}.` : ''));
    }
    if (beat.type === 'end') turns.push({ round: beat.round, racer: beat.racer, lines: [`${names[beat.racer]} wins.`], end: true });
  }
  return turns;
};

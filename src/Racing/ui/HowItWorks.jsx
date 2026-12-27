/** The rules of a race and every ability, in a sheet. The button that opens it stands beside a page's title. */

import { useState } from 'react';
import Sheet from '../../SquadBattler/ui/Sheet.jsx';
import { PASSIVES } from '../data/passives.js';
import { JUMPS, TRACK } from '../rules/track.js';
import RaceIcon from './RaceIcon.jsx';

const RULES = [
  ['flag', 'Start', 'The mount with the higher Jump goes first. If they are equal, both roll for it. Then they take turns.'],
  ['speed', 'Speed', 'On a straight, a mount rolls from 1 to its Speed and moves that many spaces.'],
  ['strider', 'The way ahead', 'The studs in front of a mount are the spaces to its next jump, turn or the finish, and the sign there counts them. Every fifth stud is a larger one.'],
  ['turning', 'Turning', `A move stops where a turn starts, at spaces ${TRACK.turns.map((t) => t.start).join(' and ')}, and what is left of it is lost. In a turn, a mount rolls Turning instead of Speed. Posts stand where a turn starts, with gold flags, and where it ends, with green ones. A mount's flag goes up as it comes close.`],
  ['jump', 'Jump', `At spaces ${JUMPS.map((j) => j.at).join(', ')} it rolls Jump. ${JUMPS[0].need} or more clears it, or ${Math.max(...JUMPS.map((j) => j.need))} at the hedge, and the move goes on. Less is a fall: the move ends, and its next roll is halved.`],
  ['flag', 'Finish', `The first to reach space ${TRACK.length} wins at once.`],
];

export default function HowItWorks() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="sq-link rc-how__open" onClick={() => setOpen(true)}>How it works</button>
      {open && (
        <Sheet label="How a race works" onClose={() => setOpen(false)} className="rc-how">
          <h2>How a race works</h2>
          <ul>{RULES.map(([icon, name, text]) => <li key={name}><RaceIcon of={icon} size={22} /><p><b>{name}.</b> {text}</p></li>)}</ul>
          <h3>Abilities</h3>
          {Object.entries(PASSIVES).map(([id, { name, text }]) => <p key={id}><b><RaceIcon of={id} /> {name}.</b> {text}</p>)}
        </Sheet>
      )}
    </>
  );
}

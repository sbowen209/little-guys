/** The bars over the fight: both sides' health, the round and Stagnation, what is happening now, the log and the controls. */

import { memo, useEffect, useRef } from 'react';
import { SHAPES } from '../rules/grid.js';
import { unitDef } from '../rules/simulate.js';
import { ENEMIES } from '../data/enemies.js';
import { PETS } from '../data/pets.js';
import { STATUSES } from '../data/statuses.js';
import { PASSIVES } from '../data/passives.js';
import { EDGE_WORD, EVENT_WORDS, effectWord, isHelp, isHit, shapeText, stagnationEffects } from './describe.js';
import Controls from './Controls.jsx';
import Dice from './Dice.jsx';
import FullScreenButton from './FullScreenButton.jsx';
import { AttackChip, Pips, ShapeIcon, Sprite, TypeChip } from './Parts.jsx';
import StatusIcon from './StatusIcon.jsx';
import { isEndless, leaderOf, seenAs, shownAs } from './poses.js';

const SIDE = ['own', 'foe'];
/** The most rounds a storm can last. */
const STORM_ROUNDS = Math.max(...Object.values({ ...PETS, ...ENEMIES }).map(({ special }) => special.storm?.rounds ?? 0));
const ROAD_ROUNDS = Math.max(...Object.values(ENEMIES).map(({ special }) => special.road?.rounds ?? 0));
const total = (units, key) => units.reduce((n, u) => n + u[key], 0);

/* ── STAGNATION ──────────────────────────────────────────────────── */

/** The Pet Battler's sign for it. */
export const COBWEB = '🕸️';
/** Rounds before it begins that the countdown shows. */
const WARNING = 3;

export function StagnationEffects({ stagnation, brief = false }) {
  return (
    <span className="sq-stagnates">
      {stagnationEffects(stagnation, brief).map(([what, much]) => <span key={what}>{what} <b>{much}</b></span>)}
    </span>
  );
}

/** Hangs under the round: first how long until it begins, then how strong it is and what it does. */
function StagnationSign({ round, stagnation }) {
  const { level, starts } = stagnation;
  const left = starts - round;
  if (!level && left > WARNING) return null;
  return (
    <div className={`sq-stagnation ${level ? 'is-on' : ''}`} role="status">
      <strong><span aria-hidden="true">{COBWEB}</span> Stagnation {level || (left === 1 ? 'next round' : `in ${left} rounds`)}</strong>
      {level > 0 && <StagnationEffects brief stagnation={stagnation} />}
    </div>
  );
}

/** Squash's rule for the whole arena, so it is said here and not on every pet. */
function EndlessSign({ units }) {
  if (!isEndless(units)) return null;
  return (
    <div className="sq-stagnation sq-stagnation--endless" title={PASSIVES.fight_never_ends.text}>
      <strong><StatusIcon of="simian" /> {PASSIVES.fight_never_ends.name}</strong><span className="sq-stagnates"><span>One last turn for everyone</span></span>
    </div>
  );
}

/** Ice Mane's rule for the whole arena: which team goes first, as long as it stands. */
function FrostSign({ units, names }) {
  const side = leaderOf(units);
  if (side === null) return null;
  return (
    <div className="sq-stagnation nw-frostsign" role="status" title={PASSIVES.first_frost.text}>
      <strong><StatusIcon of="frozen" /> {PASSIVES.first_frost.name}</strong><span>{names[side]} goes first</span>
    </div>
  );
}

/** Whose sky the storm hangs in, how many times it still strikes, and whether it is a full one. */
function StormSign({ weather, names }) {
  return weather.map(({ side, left, full, blood }) => (
    <div key={side} className={`sq-stagnation sq-stagnation--storm ${full ? 'is-full' : ''} ${blood ? 'is-blood' : ''}`} role="status">
      <strong><StatusIcon of={blood ? 'bleed' : 'zaptap'} /> {blood ? 'Blood Rain' : full ? 'Full storm' : 'Storm'}</strong>
      <span>over {names[side]}</span>
      <Pips count={left} of={STORM_ROUNDS} label="Strikes left:" />
    </div>
  ));
}

/** Whose road lies between the squads, and for how long. Honey stays as long as the Honey Badger does. */
function RoadSign({ roads, names }) {
  return roads.map(({ side, left, kind }, i) => (
    <div key={i} className={`sq-stagnation sq-stagnation--storm nw-roadsign ${kind === 'honey' ? 'nw-roadsign--honey' : ''}`} role="status">
      <strong>{kind === 'honey' ? PASSIVES.honey_trap.name : 'Rainbow Road'}</strong>
      <span>{names[side]}</span>
      {left && <Pips count={left} of={ROAD_ROUNDS} label="Rounds left:" />}
    </div>
  ));
}

/* ── TOP: WHO IS WINNING ─────────────────────────────────────────── */

const Face = memo(function Face({ def, side, state }) {
  const said = { 'is-down': 'knocked out', 'is-elsewhere': 'off the field for now', 'is-acting': 'acting now', 'has-acted': 'has acted this round' }[state] ?? 'still to act this round';
  return <span className={`sq-face sq-face--${SIDE[side]} ${state}`} title={`${def.name}: ${said}`}><Sprite def={def} side={side} /></span>;
});

const sameSide = (a, b) => a.name === b.name && a.units.every((unit, i) => {
  const other = b.units[i];
  return unit.hp === other.hp && unit.alive === other.alive && unit.away === other.away && unit.status.simian === other.status.simian && unit.status.risen === other.status.risen && unit.acted === other.acted && (unit.uid === a.actor) === (other.uid === b.actor);
});

/** One side's name, its health added up, and who has yet to act this round. Drawn again only when one of those changes. */
const SidePanel = memo(function SidePanel({ side, name, units, actor }) {
  const [hp, max] = [total(units, 'hp'), total(units, 'maxHp')];
  const left = { transform: `scaleX(${hp / max})` };
  return (
    <div className={`sq-side-panel sq-side-panel--${SIDE[side]}`}>
      <div className="sq-side-panel__main">
        <div className="sq-side-panel__name"><strong>{name}</strong><span>{hp}</span></div>
        <div className="sq-total" role="img" aria-label={`${name}: ${hp} of ${max} health`}>
          <span className="sq-total__ghost" style={left} /><span className="sq-total__fill" style={left} />
        </div>
      </div>
      <div className="sq-side-panel__faces">
        {units.map((unit) => <Face key={unit.uid} def={shownAs(unit)} side={side} state={!unit.alive ? 'is-down' : unit.away ? 'is-elsewhere' : unit.uid === actor ? 'is-acting' : unit.acted ? 'has-acted' : ''} />)}
      </div>
    </div>
  );
}, sameSide);

/** Only pets count: not a decoy, nor whoever was summoned to help. */
const isPet = (unit) => !unit.decoy && !unit.minion;

export function TopBar({ beat, sides, names }) {
  // Recordings from before Stagnation do not carry it.
  const { round, stagnation } = beat;
  const near = stagnation ? Math.min(1, round / (stagnation.starts - 1)) : 0;
  return (
    <div className="sq-hud">
      <SidePanel side={0} name={names[0]} units={sides[0].filter(isPet)} actor={beat.actor} />
      <div className={`sq-medal ${stagnation?.level ? 'is-stagnant' : ''}`} style={{ '--near': near }} title={stagnation && !stagnation.level ? `Stagnation begins in round ${stagnation.starts}` : undefined}>
        <span>Round</span><strong>{round}</strong>
      </div>
      <SidePanel side={1} name={names[1]} units={sides[1].filter(isPet)} actor={beat.actor} />
      {/* The ribbon says it while a new round is announced. */}
      {beat.type !== 'round' && beat.type !== 'end' && (
        <div className="sq-signs">
          {beat.weather && <StormSign weather={beat.weather} names={names} />}
          {beat.roads && <RoadSign roads={beat.roads} names={names} />}
          <EndlessSign units={beat.units} />
          <FrostSign units={beat.units} names={names} />
          {stagnation && <StagnationSign round={round} stagnation={stagnation} />}
        </div>
      )}
    </div>
  );
}

/* ── BOTTOM: WHAT IS HAPPENING ───────────────────────────────────── */

const LINES = {
  round: ({ round, stagnation }) => (stagnation?.level === 1 ? 'Stagnation begins' : stagnation?.level ? `Stagnation ${stagnation.level}` : `Round ${round}`),
  stunned: (beat) => (beat.frustrated ? 'Nothing to throw, and sulks' : beat.bribed ? 'Counts its coins, and skips its turn' : beat.petrified ? 'Turned to stone, and loses its turn' : beat.frozen ? 'Frozen solid, and loses its turn' : beat.shunted ? (beat.free ? 'Shunted: no special this turn' : 'Shunted: no special, and half its charge is gone') : beat.paralyzed ? 'Paralyzed, and loses its turn' : 'Stunned, and loses its turn'),
  fit: () => 'Nobody there! It throws a fit',
  surrender: () => 'Nobody left to knight. It surrenders',
  storm: ({ full, lances }) => (lances ? (full ? 'It rains blood, and a lance for everyone' : 'It rains blood') : full ? 'The storm strikes everywhere' : 'The storm strikes'),
  roundEnd: () => 'End of the round',
  calm: () => '',
  end: (beat) => (beat.winner === 0 ? 'Your squad wins!' : 'Your squad is down'),
};
/** How many lives whoever just got away has left. */
const livesOf = ({ name, actor, units }) => (name === 'Nine Lives' ? units.find((u) => u.uid === actor).tallies?.nine_lives : 0);
/** What a beat is called here, when its name alone would not say enough. */
const TITLES = {
  'Surprise Party': ({ name, shuffle }) => (shuffle ? null : `${name}: a buff and a debuff for everyone`),
  'Fight Never Ends': () => 'The fight never ends: one last turn',
  Juggernaut: () => 'Juggernaut: he will not go down yet',
  Deadly: () => 'Deadly: that costs a quarter of full health',
  'Void Level': ({ units, hits }) => `The Void: ${hits.map(({ uid }) => units.find((u) => u.uid === uid)).map(({ id, status }) => `${unitDef(id).name} +${status.void}`).join(', ')}`,
  'Found out': () => 'Found out! The other chests are gone',
  'Springs out': () => 'It was a Mimic all along',
  'First Frost': () => 'First Frost: the whole team goes first',
  'Friendly Fire': ({ units, hits }) => `That was a friend: ${unitDef(units.find((u) => u.uid === hits[0].uid).id).name}`,
  Grabs: ({ units, hits }) => `Grabs ${unitDef(units.find((u) => u.uid === hits[0].uid).id).name}`,
  Throws: ({ units, hits, cells, cellSide }) => {
    const [thrown, target] = [units.find((u) => u.uid === hits[0].uid), units.find((u) => u.side === cellSide && u.cell === cells[0] && (u.alive || u.fading))];
    return `Throws ${unitDef(thrown.id).name} ${target === thrown ? 'into the ground' : `at ${unitDef(target.id).name}`}`;
  },
  Minefield: () => 'Minefield: sea mines among the enemies',
  'Ram Force': () => 'Ram Force: up she goes',
  'Comes down': () => 'Below 100 health: she comes down',
  Sorrow: ({ units, hits }) => { const names = hits.map(({ uid }) => unitDef(units.find((u) => u.uid === uid).id).name); return `${names.join(' and ')} ${names.length > 1 ? 'come' : 'comes'} to her side`; },
  'Gone for good': () => 'The Mire Man is gone, and lets go',
  Outfoxed: ({ units, fooled }) => `Outfoxed: ${unitDef(units.find((u) => u.uid === fooled).id).name} hits a friend`,
};
const titleOf = (beat) => LINES[beat.type]?.(beat) ?? (livesOf(beat) ? `Nine Lives: ${livesOf(beat)} left` : null) ?? (beat.type === 'effect' ? TITLES[beat.name]?.(beat) : null) ?? (beat.astray ? 'Goes astray' : beat.feel && beat.move ? 'Swings in the dark' : beat.move?.name) ?? (beat.shuffle ? `${beat.name}: everyone moves to a random cell` : beat.name);

/** What happened to one unit, as a face and a few words. `brief` leaves out what the field already shows. */
function Outcome({ hit, unit, brief = false }) {
  const def = shownAs(unit);
  const word = effectWord(hit.effect);
  const quiet = !hit.damage && !hit.blocked && !hit.heal && !hit.shield && !hit.ko;
  // In brief there is nothing to show of someone who was only moved.
  if (brief && quiet && !hit.statuses.some((s) => STATUSES[s])) return null;
  return (
    <span className={`sq-outcome sq-outcome--${SIDE[unit.side]}`} title={def.name}>
      <Sprite def={def} side={unit.side} />
      <span>
        <span className="sq-outcome__name">{def.name}</span>
        <b>
          {hit.damage > 0 && <em className="is-damage">−{hit.damage}</em>}
          {hit.blocked > 0 && !(brief && hit.damage) && <em className="is-shield">{brief ? `⛨ ${hit.blocked}` : `${hit.blocked} blocked`}</em>}
          {hit.broke > 0 && !brief && <em className="is-shield">Shield −{hit.broke}</em>}
          {!brief && hit.stripped?.map((s) => <em key={`-${s}`} className="is-stripped" title={`Lost ${STATUSES[s].label}`}><StatusIcon of={s} /></em>)}
          {hit.heal > 0 && <em className="is-heal">+{hit.heal}</em>}
          {hit.shield > 0 && <em className="is-shield">{brief ? `⛨ +${hit.shield}` : `+${hit.shield} shield`}</em>}
          {hit.ko && <em className="is-ko">KO</em>}
          {!brief && hit.roll && <Dice roll={hit.roll} />}
          {!hit.ko && !brief && (hit.damage > 0 || hit.blocked > 0) && word && <em className={hit.effect > 1 ? 'is-super' : 'is-weak'}>{word}</em>}
          {brief && quiet && [...new Set(hit.statuses)].filter((s) => STATUSES[s]).map((s) => <em key={s} style={{ color: `color-mix(in srgb, ${STATUSES[s].hex} 60%, #fff)` }}><StatusIcon of={s} /></em>)}
          {!hit.ko && !brief && [...new Set(hit.statuses)].map((s) => (
            <em key={s} style={{ color: `color-mix(in srgb, ${STATUSES[s]?.hex ?? '#fff'} 60%, #fff)` }}>{STATUSES[s] && <StatusIcon of={s} />} {STATUSES[s]?.label ?? EVENT_WORDS[s]}</em>
          ))}
        </b>
      </span>
    </span>
  );
}

/** How many words two outcomes side by side have room for, both together. */
const MOST_SAID = 4;
/** Who is acting, with what, and to whom. The same place for every beat, so your eye can rest there. */
function ActionBar({ beat, byUid }) {
  const actor = beat.actor ? byUid.get(beat.actor) : null;
  const def = actor && shownAs(actor);
  const { move, type } = beat;
  // Two fit side by side in full. More go in two short rows, and a whole field only as faces and numbers.
  const count = beat.hits.length;
  /** Two with a lot to say do not fit in full either. */
  const said = beat.hits.reduce((n, hit) => n + new Set(hit.statuses).size + (effectWord(hit.effect) ? 1 : 0), 0);
  const many = count > 2 || (count === 2 && said > MOST_SAID);
  /** Nobody in particular, for what goes for a whole area. */
  const aimed = type === 'windup' && (beat.target !== beat.actor || move.attack === 'wild') ? byUid.get(beat.target) : null;
  const target = aimed && seenAs(aimed);
  const stagnant = !actor && beat.stagnation?.level > 0;
  // With nothing to show beside it, the title may use the whole bar.
  /** Its roll for special charge, as its turn begins, and what a draining special rolled. */
  const { charging, siphon, feel } = beat;
  const alone = !target && (type === 'windup' || !count) && !(stagnant && type === 'round');
  return (
    <div className={`sq-now ${actor ? `sq-now--${SIDE[actor.side]}` : ''} ${beat.special ? 'is-special' : ''} ${stagnant ? 'is-stagnant' : ''} ${actor || stagnant ? '' : 'is-plain'} ${alone ? 'is-alone' : ''} ${count > 6 ? 'is-crowded' : ''}`}>
      {def && <Sprite def={def} side={0} className="sq-now__art" />}
      {stagnant && <span className="sq-now__art sq-now__web" aria-hidden="true">{COBWEB}</span>}
      <div className="sq-now__what">
        {def && <span className="sq-now__who">{def.name}{type === 'assist' || beat.called ? ' joins in' : ''}{beat.special && <i>Special</i>}{charging && !siphon && <Dice roll={charging} className="sq-now__charge">{charging.times * (charging.lift ?? 1) > 1 ? `× ${Number((charging.times * (charging.lift ?? 1)).toFixed(2))} charge` : 'charge'}</Dice>}{siphon && <Dice roll={siphon} className="sq-now__charge">drained</Dice>}{feel && beat.type !== 'impact' && <Dice roll={feel} className="sq-now__charge">of {feel.sides}</Dice>}</span>}
        {stagnant && <span className="sq-now__who">Round {beat.round}</span>}
        <strong>{titleOf(beat)}</strong>
        {move && type !== 'assist' && (
          <span className="sq-now__how">
            {isHit(move) && <TypeChip type={move.type} kind={def.kind} />}
            <AttackChip attack={move.attack} />
            {move.storm && <span className="sq-now__shape">Next {move.storm.rounds} rounds</span>}
            {move.shape !== 'single' && !move.storm && <span className="sq-now__shape" title={shapeText(move)}><ShapeIcon shape={move.shape} own={beat.cellSide === 0} help={move.attack === 'support'} size={22} />{SHAPES[move.shape].label}</span>}
            {move.split !== undefined && type === 'impact' && count > 1 && <span className="sq-now__shape" title="Everyone hit shares the damage evenly">Shared</span>}
          </span>
        )}
      </div>
      <div className={`sq-now__result ${many ? 'is-many' : ''} ${count > 6 ? 'is-field' : ''}`}>
        {type === 'round' && stagnant && <StagnationEffects brief stagnation={beat.stagnation} />}
        {target && (
          <span className={`sq-outcome sq-outcome--${SIDE[target.side]} is-aimed`}>
            <Sprite def={unitDef(target.id)} side={target.side} /><span><span className="sq-outcome__name">{isHelp(beat) ? 'Helping' : 'Going for'}</span><b><em>{unitDef(target.id).name}</em>{beat.edge ? <em className={`sq-edge ${beat.edge > 0 ? 'is-up' : 'is-down'}`}>{EDGE_WORD[beat.edge]}</em> : null}</b></span>
          </span>
        )}
        {type !== 'windup' && beat.hits.map((hit) => <Outcome key={hit.uid} hit={hit} unit={byUid.get(hit.uid)} brief={many} />)}
      </div>
    </div>
  );
}

/* ── THE LOG ─────────────────────────────────────────────────────── */

const isNews = (beat) => beat.type === 'round' || beat.type === 'stunned' || beat.type === 'miss' || (beat.type !== 'windup' && beat.hits.length > 0);

/** Everything so far, newest at the bottom. Opening it pauses the fight. */
export function FightLog({ beats, index }) {
  const list = useRef(null);
  useEffect(() => { list.current.scrollTop = list.current.scrollHeight; }, [index]);
  return (
    <aside ref={list} className="sq-fightlog" aria-label="Fight log">
      <ol>
        {beats.slice(0, index + 1).map((beat, i) => ({ beat, i })).filter(({ beat }) => isNews(beat)).map(({ beat, i }) => {
          if (beat.type === 'round') {
            return (
              <li key={i} className="sq-fightlog__round">
                Round {beat.round}
                {beat.stagnation?.level > 0 && <div><strong>{COBWEB} {titleOf(beat)}</strong><StagnationEffects stagnation={beat.stagnation} /></div>}
              </li>
            );
          }
          const byUid = new Map(beat.units.map((u) => [u.uid, u]));
          const actor = beat.actor && byUid.get(beat.actor);
          return (
            <li key={i}>
              <p>{actor && <b className={`is-${SIDE[actor.side]}`}>{unitDef(actor.id).name}</b>} {titleOf(beat)}</p>
              {beat.hits.length > 0 && <div>{beat.hits.map((hit) => <Outcome key={hit.uid} hit={hit} unit={byUid.get(hit.uid)} />)}</div>}
            </li>
          );
        })}
      </ol>
    </aside>
  );
}

/** The bar along the bottom. `play` is for the controls. `touch` adds the button for full screen. */
export function Dock({ beat, byUid, play, logOpen, onLog, onLeave, touch }) {
  return (
    <div className="sq-dock">
      <ActionBar beat={beat} byUid={byUid} />
      <Controls {...play} />
      <div className="sq-pill sq-pill--right">
        {touch && <FullScreenButton className="sq-ctl" inFight />}
        <button type="button" className={`sq-ctl ${logOpen ? 'is-on' : ''}`} aria-pressed={logOpen} title="Everything so far. Pauses the fight" onClick={onLog}>Log</button>
        {onLeave && <button type="button" className="sq-ctl" onClick={onLeave}>Leave</button>}
      </div>
    </div>
  );
}

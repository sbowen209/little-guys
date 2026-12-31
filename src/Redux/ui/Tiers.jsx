/**
 * How strong everybody in the swamp and the five heroes would be as pets on the Squad Battler's tier list, and a guide to each of them. The marks are measured
 * by tools/tiers.mjs (data/tiers.js), the words beside them are in data/placements.js, and all that a unit does is read from the data the fights use.
 * It looks like the Squad Battler's own tier list (TierScreen.jsx, PetTip.jsx), and shows nobody who is on that one but as a neighbour.
 */
import { useEffect, useRef, useState } from 'react';
import { MEASURED } from '../../SquadBattler/data/measured.js';
import { VARIANT_IDS } from '../../SquadBattler/data/enemies.js';
import { textOf } from '../../SquadBattler/data/passives.js';
import { roleText } from '../../SquadBattler/data/roles.js';
import { STATUSES, sayOf } from '../../SquadBattler/data/statuses.js';
import { unitDef } from '../../SquadBattler/rules/simulate.js';
import { moveEffects } from '../../SquadBattler/ui/describe.js';
import { RoleChip, Sprite } from '../../SquadBattler/ui/Parts.jsx';
import { UnitCard } from '../../SquadBattler/ui/SquadBoard.jsx';
import { PLACEMENTS } from '../data/placements.js';
import { MARKED, PLANNED, RATED, listOf } from '../data/rated.js';
import { TIERS, tierOf } from '../data/tierlines.js';
import { TIERS_MEASURED } from '../data/tiers.js';
import './tiers.css';

const LISTS = { hero: 'Little Guys', swamp: 'Swamp', poacher: 'Poachers', tame: 'Tame' };
/** What somebody is called on this page, where a tame one and a wild one stand next to each other. */
const titleOf = (id) => (listOf(id) === 'tame' && MARKED.some((other) => other !== id && unitDef(other).name === unitDef(id).name) ? `Tame ${unitDef(id).name}` : unitDef(id).name);
const RANKED = MARKED.map((id) => ({ id, def: unitDef(id), list: listOf(id), name: titleOf(id), ...TIERS_MEASURED.units[id] })).sort((a, b) => b.wins - a.wins);
/** So many are newer than the marks. */
const NEW = RATED.length - MARKED.length;
const BY_ID = Object.fromEntries(RANKED.map((unit) => [unit.id, unit]));
/** The pets it is compared with: those on the main list there, so no variants. */
const PETS = Object.entries(MEASURED.pets).filter(([id]) => !VARIANT_IDS.includes(id)).map(([id, pet]) => ({ id, ...pet })).sort((a, b) => b.power - a.power);
const HEAD = { hero: 'Little Guy', swamp: 'Lives in the swamp', poacher: 'Poacher', tame: 'Can be tamed' };

const METRICS = [
  { key: 'dealt', label: 'Damage dealt' }, { key: 'soaked', label: 'Damage taken' }, { key: 'helped', label: 'Healing and shields' }, { key: 'turns', label: 'Turns survived' },
].map((metric) => {
  const all = [...PETS, ...RANKED].map((one) => one[metric.key]);
  return { ...metric, most: Math.max(...all), usual: PETS.reduce((n, pet) => n + pet[metric.key], 0) / PETS.length };
});
const MATCHUPS = [['partner', 'Best with', 0], ['beats', 'Good against', 1], ['fears', 'Struggles against', 1]];

/** Where it would come in among the pets, in words. */
function amongPets({ power }) {
  const above = PETS.filter((pet) => pet.power > power);
  const [over, under] = [above.at(-1), PETS[above.length]];
  const nameOf = (pet) => unitDef(pet.id).name;
  const place = `#${above.length + 1} of ${PETS.length + 1}`;
  return over && under ? `${place}, between ${nameOf(over)} (${over.power.toFixed(1)}) and ${nameOf(under)} (${under.power.toFixed(1)})` : under ? `${place}, above ${nameOf(under)} (${under.power.toFixed(1)}), the strongest of them` : `${place}, below ${nameOf(over)} (${over.power.toFixed(1)}), the weakest of them`;
}

/** Every status its card speaks of, with what it does in the swamp. */
function wordsOf(def) {
  const said = [...(def.specials ?? [def.special]).flatMap((move) => moveEffects(move)), ...def.passives.map((id) => textOf(id, 1, true)), roleText(def)].join(' ');
  return Object.entries(STATUSES).filter(([, { label, retired }]) => !retired && new RegExp(`\\b${label}s?\\b`).test(said)).map(([key, { label, hex }]) => ({ key, label, hex, text: sayOf(key, { swamp: true }) }));
}

/** A mark, with a real minus sign. */
const markOf = (power) => power.toFixed(1).replace('-', '−');

/* ── THE TIER LIST ───────────────────────────────────────────────── */

function List({ onOpen }) {
  const [list, setList] = useState(null);
  const shown = RANKED.filter((unit) => !list || unit.list === list);
  return (
    <>
      <p className="rx-tiers__about">
        How strong everybody here would be <b>as a pet on the Squad Battler's tier list</b>, by the same test: {TIERS_MEASURED.fights.toLocaleString('en')} fights at level 1, each of them with four random pets against five others, standing where they do best.
        An average pet is at {TIERS_MEASURED.average.toFixed(1)}, and each point is about 4% more wins. Whoever is far stronger than any pet goes past 10, and whoever is far weaker falls below 0. Press somebody to see why they are there.
      </p>
      <div className="rx-tiers__lists" role="group" aria-label="Who to show">
        <button type="button" aria-pressed={!list} onClick={() => setList(null)}>Everyone</button>
        {Object.entries(LISTS).map(([key, label]) => <button key={key} type="button" className={`is-${key}`} aria-pressed={list === key} onClick={() => setList(list === key ? null : key)}>{label}</button>)}
      </div>
      <div className="sq-tiers">
        {TIERS.map(({ name, from, colour }, i) => {
          const units = shown.filter(({ power }) => tierOf(power).name === name);
          return units.length > 0 && (
            <section key={name} style={{ '--tier': colour }} aria-label={`Tier ${name}`}>
              <h2>{name}<span>{i === TIERS.length - 1 ? `under ${TIERS[i - 1].from}` : `${from} and up`}</span></h2>
              <div>
                {units.map((unit) => (
                  <button key={unit.id} type="button" className={`sq-rated is-${unit.list}`} onClick={() => onOpen(unit.id)}>
                    <Sprite def={unit.def} side={unit.list === 'hero' ? 0 : 1} />
                    <strong>{markOf(unit.power)}</strong>
                    <span>{unit.name}</span>
                    {PLANNED[unit.id] && <small>planned {PLANNED[unit.id]}</small>}
                  </button>
                ))}
              </div>
            </section>
          );
        })}
      </div>
      {NEW > 0 && <p className="is-note">{NEW} new ones have no mark yet, so they are not on the list.</p>}
      <p className="is-note">
        "Planned" is the tier in the guide the swamp was made from. The test goes by the rules of the Squad Battler. By those of the swamp everybody does about as well, only the Bog Bug a point better, because its Poison does more there.
        Viralphages and the Lesser Entropy Elemental are rated as one of five pets, where what they are for, living in somebody and serving an Entropy Elemental, hardly comes up.
      </p>
    </>
  );
}

/* ── THE UNIT GUIDE ──────────────────────────────────────────────── */

const NOBODY = { cells: {}, ace: null, level: 1 };
const TIP = { hero: { she: 'How to use her', he: 'How to use him' }, tame: 'How to use it', swamp: 'How to beat it', poacher: 'How to beat them' };

function Place({ unit }) {
  const { id, def, list, power, wins, name } = unit;
  const tier = tierOf(power);
  const { why, good, bad, tip, who } = PLACEMENTS[id];
  const matchups = MATCHUPS.filter(([key]) => unit[key]);
  return (
    <article className="rx-place sq-place" style={{ '--tier': tier.colour }}>
      <header>
        <Sprite def={def} side={list === 'hero' ? 0 : 1} shown={300} />
        <div>
          <h2>{name}</h2>
          <p>{HEAD[list]} <RoleChip role={def.role} /></p>
          <p className="rx-place__score"><b>{tier.name}</b><strong>{markOf(power)}</strong><span>#{RANKED.indexOf(unit) + 1} of {RANKED.length} here<br />wins {Math.round(wins)}%{PLANNED[id] && <>, planned {PLANNED[id]}</>}</span></p>
        </div>
      </header>
      {def.about && <p className="rx-place__about">{def.about}</p>}
      <p className="sq-tip__verdict"><b>Why tier {tier.name}.</b> {why}</p>
      <p className="rx-place__pets"><b>Among the pets:</b> {amongPets(unit)}.</p>
      <dl className="sq-tip__why">
        <div className="is-up"><dt>What is good</dt><dd>{good}</dd></div>
        <div className="is-down"><dt>What is bad</dt><dd>{bad}</dd></div>
        <div className="is-tip"><dt>{TIP[list][who] ?? TIP[list]}</dt><dd>{tip}</dd></div>
      </dl>
      <dl className="sq-tip__metrics">
        {METRICS.map(({ key, label, most, usual }) => (
          <div key={key}>
            <dt>{label}</dt>
            <dd><span className="sq-tip__bar"><span style={{ width: `${(unit[key] / most) * 100}%` }} /><i style={{ left: `${(usual / most) * 100}%` }} /></span><b>{key === 'turns' ? unit[key].toFixed(1) : unit[key]}</b></dd>
          </div>
        ))}
      </dl>
      <p className="sq-tip__key"><i /> Average pet, per fight</p>
      {matchups.length > 0 && (
        <ul className="sq-tip__matchups">
          {matchups.map(([key, label, side]) => {
            const [other, by] = unit[key];
            return <li key={key} className={`is-${key}`}><span>{label}</span><Sprite def={unitDef(other)} side={side} /><p><b>{unitDef(other).name}</b><small>{by > 0 ? '+' : '−'}{Math.abs(Math.round(by))} in 100</small></p></li>;
          })}
        </ul>
      )}
    </article>
  );
}

export function Guide({ id, onOpen }) {
  const unit = BY_ID[id];
  const words = wordsOf(unit.def);
  const who = useRef(null);
  /** On a narrow screen everybody is in one row. This keeps the one that is open in sight, and moves nothing else. */
  useEffect(() => {
    const it = who.current?.querySelector('[aria-pressed="true"]');
    if (it) who.current.scrollLeft = it.offsetLeft - (who.current.clientWidth - it.offsetWidth) / 2;
  }, [id]);
  return (
    <div className="rx-guide">
      <nav ref={who} className="rx-guide__who" aria-label="Whose card to show">
        {Object.entries(LISTS).map(([list, label]) => (
          <section key={list}>
            <h3>{label}</h3>
            <div>{RANKED.filter((one) => one.list === list).map((one) => <button key={one.id} type="button" className={`is-${list}`} aria-pressed={one.id === id} title={one.name} onClick={() => onOpen(one.id)}><Sprite def={one.def} side={1} /><span>{one.name}</span></button>)}</div>
          </section>
        ))}
      </nav>
      <Place key={id} unit={unit} />
      <div className="rx-guide__card">
        <UnitCard focus={{ id, side: listOf(id) === 'hero' || listOf(id) === 'tame' ? 0 : 1, cell: null }} team={NOBODY} free swamp>
          {words.length > 0 && <section className="rx-guide__words"><h3>What the words mean</h3>{words.map(({ key, label, hex, text }) => <p key={key}><strong style={{ color: `color-mix(in srgb, ${hex} 65%, #fff)` }}>{label}.</strong> {text}</p>)}</section>}
        </UnitCard>
      </div>
    </div>
  );
}

export default function Tiers() {
  /** Whose page of the guide is open. Without one it is the tier list. */
  const [open, setOpen] = useState(null);
  const top = useRef(null);
  const show = (id) => { setOpen(id); top.current?.scrollIntoView({ block: 'start' }); };
  return (
    <div className="rx-tiers" ref={top}>
      <div className="rx-tiers__views" role="group" aria-label="What to show">
        <button type="button" aria-pressed={!open} onClick={() => show(null)}>Tier list</button>
        <button type="button" aria-pressed={Boolean(open)} onClick={() => show(open ?? RANKED[0].id)}>Unit guide</button>
      </div>
      {open ? <Guide id={open} onOpen={show} /> : <List onOpen={show} />}
    </div>
  );
}

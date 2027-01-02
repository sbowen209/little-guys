/**
 * The unit guide: everybody there is, one at a time or side by side. A big portrait in its affinity glow, stat badges, all it can do, why it is where it is on the tier list, and a
 * picker underneath. Every number and sentence is read from the same data the fights use.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { TUNING } from '../../SquadBattler/rules/tuning.js';
import { ELEMENT_META, typeMultiplier } from '../../SquadBattler/rules/types.js';
import { PASSIVES, textOf } from '../../SquadBattler/data/passives.js';
import { ROLES, roleText } from '../../SquadBattler/data/roles.js';
import { RANDOM_BUFFS, RANDOM_DEBUFFS, STATUSES, sayOf } from '../../SquadBattler/data/statuses.js';
import { ATTACK_LABEL, chargeText, moveEffects, pickText, powerText, shapeText, typeMeta, percent } from '../../SquadBattler/ui/describe.js';
import { AttackIcon, ShapeIcon, Sprite } from '../../SquadBattler/ui/Parts.jsx';
import Sheet from '../../SquadBattler/ui/Sheet.jsx';
import { GROUP, GROUPS, IN_PLAY, UNIT, inGroup, markText, rankOf, variantOf } from '../data/everybody.js';
import { guideLink, tiersLink } from '../routes.js';
import Head from './Head.jsx';
import { Why } from './Place.jsx';

/* ── DATA ────────────────────────────────────────────────────────── */

/** Everyone is shown at level 1, so they can be compared. What a level adds is in rules/levels.js. */
const STATS = [
  { key: 'hp', label: 'Health', icon: '♥', tone: '#34d399' },
  { key: 'atk', label: 'Attack', icon: '⚔', tone: '#e2e8f0' },
  { key: 'physDef', label: 'Physical defence', icon: '⛨', tone: '#fb923c' },
  { key: 'affDef', label: 'Affinity defence', icon: '✧', tone: '#22d3ee' },
  { key: 'spc', label: 'Special charge', icon: '★', tone: '#fbbf24' },
];
/** The boss is left out, or its health would flatten everyone else's bar. */
const HIGHEST = Object.fromEntries(STATS.map(({ key }) => [key, Math.max(...IN_PLAY.filter((u) => !u.boss).map((u) => u[key]))]));

const TYPES = Object.keys(ELEMENT_META);
const labels = (types) => types.map((t) => typeMeta(t).label).join(' and ');

/** Type matchups in words, worked out from the chart. */
const matchups = ({ attackType, defenceType, kind }) => {
  const strong = TYPES.filter((t) => typeMultiplier(attackType, t, kind) > 1);
  const poor = TYPES.filter((t) => typeMultiplier(attackType, t, kind) < 1);
  const weakTo = TYPES.filter((t) => typeMultiplier(t, defenceType, 'affinity') > 1);
  const resists = TYPES.filter((t) => typeMultiplier(t, defenceType, 'affinity') < 1);
  const edge = percent(TUNING.TYPE_EDGE[kind]);
  return [
    strong.length && { good: true, text: `${edge} more damage to ${labels(strong)}` },
    poor.length && { good: false, text: `${edge} less damage to ${labels(poor)}` },
    weakTo.length && { good: false, text: `Weak to ${labels(weakTo)}` },
    resists.length && { good: true, text: `Resists ${labels(resists)}` },
  ].filter(Boolean);
};

/** Status words this unit uses that its own text does not explain. */
const EXPLAIN = {
  risen: /\btransformed\b/i, burn: /burn/i, poison: /poison/i, bleed: /bleed/i, mortal: /Mortal Wound/, quills: /\d Quills|Quills:|with Quills/, curse: /\bcurse/i, damp: /Damp/, stun: /\bstun(s|ned)?\b(?! counter)/i,
  blind: /\d Blind/, marked: /\bMarked\b/, torn: /\d Torn/, slow: /\d Slow\b|\bSlowed\b/, frozen: /\bFrozen\b/, sticky: /\bSticky\b/, disoriented: /\d Disoriented/, vulnerable: /\d Vulnerable/, paralyzed: /paraly/i, weaken: /Weaken/, distracted: /Distracted/, shunt: /\d Shunt/, block: /\d Block|\bBlock\b/, strength: /\d Strength/, lifebloom: /\d Lifebloom/, energized: /\d Energized/, counter: /\d Stun Counter/,
};
/** In the swamp there are more of them, and they go by their names. */
const NAMED = Object.entries(STATUSES).filter(([key, { retired }]) => !retired && !EXPLAIN[key]).map(([key, { label }]) => [key, new RegExp(`\\b${label}s?\\b`)]);
/** Whoever hands out random ones needs all of those explained. */
const RANDOM = [...RANDOM_BUFFS, ...RANDOM_DEBUFFS].filter((key) => STATUSES[key]);
const keywords = (unit) => {
  const swamp = unit.isSwamp;
  const said = [...(unit.specials ?? [unit.special]).flatMap((move) => moveEffects(move)), ...unit.passives.map((id) => textOf(id, 1, swamp)), roleText(unit)].join(' ');
  const keys = [...Object.entries(EXPLAIN), ...(swamp ? NAMED : [])].filter(([, word]) => word.test(said)).map(([key]) => key);
  return [...new Set([...(unit.special.buffs ? RANDOM : []), ...keys])].map((key) => ({ ...STATUSES[key], text: sayOf(key, { swamp }) }));
};

/* ── PIECES ──────────────────────────────────────────────────────── */

const HEADING = 'mb-2 font-mono text-xs font-bold uppercase tracking-[0.2em] text-stone-400';
const CARD = 'rounded-lg border border-stone-700/70 bg-stone-900/70 px-4 py-3 backdrop-blur-sm';

function Pill({ hex, children }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-wider"
      style={{ color: `color-mix(in srgb, ${hex} 75%, #fff)`, borderColor: `${hex}88`, backgroundColor: `${hex}1f` }}
    >
      {children}
    </span>
  );
}

function StatBadge({ stat, unit }) {
  const value = unit[stat.key];
  return (
    <div className="rounded-xl border border-stone-700/80 bg-stone-900/70 px-3 py-2.5 shadow-lg backdrop-blur-md">
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-lg font-black"
          style={{ color: stat.tone, backgroundColor: `${stat.tone}22`, boxShadow: `inset 0 0 0 1px ${stat.tone}55` }}
        >
          {stat.icon}
        </span>
        <div className="min-w-0">
          <span className="block text-xs leading-tight text-stone-400">{stat.label}</span>
          <span className="block font-mono text-2xl font-black leading-tight text-white tabular-nums">{value}</span>
        </div>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-stone-800" aria-hidden="true">
        <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${Math.min(100, (value / HIGHEST[stat.key]) * 100)}%`, backgroundColor: stat.tone }} />
      </div>
    </div>
  );
}

function SpecialCard({ unit, move = unit.special }) {
  const help = move.attack === 'support';
  const { hex } = typeMeta(move.type);
  return (
    <div className="rounded-lg border px-4 py-3 backdrop-blur-sm" style={{ borderColor: `${hex}88`, background: `linear-gradient(135deg, ${hex}26, rgb(28 25 23 / 0.75) 65%)` }}>
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-serif text-xl font-bold text-white">{move.name}</span>
        {powerText(move) && <span className="shrink-0 font-mono text-sm font-bold text-stone-200 tabular-nums">{powerText(move)}</span>}
      </div>
      <p className="mt-1.5 flex items-center gap-2.5 text-sm text-stone-300">
        {move.attack === 'wild'
          ? <span className="shrink-0" style={{ color: hex }}><AttackIcon attack="wild" size={30} /></span>
          : <ShapeIcon shape={move.shape} own={help === unit.isHome} help={help} size={34} />}
        <span><strong className="text-white">{ATTACK_LABEL[move.attack]}.</strong> {pickText(move)}.<br />{shapeText(move)}.</span>
      </p>
      {moveEffects(move).length > 0 && (
        <ul className="mt-2 space-y-0.5 text-sm leading-snug text-stone-300">
          {moveEffects(move).map((line) => <li key={line} className="flex gap-2"><span aria-hidden="true" style={{ color: hex }}>•</span>{line}</li>)}
        </ul>
      )}
    </div>
  );
}

function Passive({ id, swamp }) {
  const { name, legendary } = PASSIVES[id];
  return (
    <li className={CARD}>
      <div className="flex items-center gap-2">
        <span aria-hidden="true" className="text-amber-500">✦</span>
        <span className="font-serif font-bold tracking-wide text-stone-100">{name}</span>
        {legendary && <span className="rounded border border-orange-400/50 bg-orange-400/10 px-1.5 text-xs font-semibold text-orange-300">Legendary</span>}
      </div>
      <p className="mt-0.5 pl-6 text-sm leading-snug text-stone-300">{textOf(id, 1, swamp)}</p>
    </li>
  );
}

/** Attack colour and defence colour turning together, as behind Gil. */
function Aura({ unit }) {
  const colours = [...new Set([unit.attackType, unit.defenceType])].filter((t) => t !== 'PHYSICAL').map((t) => typeMeta(t).hex);
  const [first, second] = colours;
  const background = second
    ? `conic-gradient(from 0deg, ${first}, ${second}, ${first})`
    : `radial-gradient(circle at 50% 50%, ${first ?? '#a8a29e'} 0%, transparent 70%)`;
  return <div aria-hidden="true" className={`sq-aura ${second ? 'sq-aura--turn' : ''}`} style={{ background }} />;
}

function PickerCard({ unit, selected, onSelect }) {
  const ref = useRef(null);
  useEffect(() => { if (selected) ref.current.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }, [selected]);
  return (
    <button
      ref={ref}
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`group relative h-24 min-w-25 max-w-44 flex-1 shrink-0 overflow-hidden rounded-xl border-2 bg-gradient-to-b from-stone-600 to-stone-900 transition-all duration-200 lg:[@media(max-height:800px)]:h-20 ${selected ? 'un-ring -translate-y-1' : 'border-stone-800 hover:-translate-y-1 hover:border-stone-600'}`}
      style={{ '--list': GROUP[unit.group].hex }}
    >
      <Sprite def={unit.def} side={1} className={`absolute inset-x-0 top-1 mx-auto h-3/4 w-full object-contain transition-opacity duration-200 ${selected ? '' : 'opacity-75 group-hover:opacity-100'}`} />
      <span className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/20 to-transparent" />
      <span className={`absolute inset-x-0.5 bottom-1.5 text-center font-serif text-[13px] font-bold leading-none tracking-tight ${selected ? 'text-white' : 'text-stone-200'}`}>{unit.name}</span>
    </button>
  );
}

/** On a small screen: one pet back, one on, or any of them from a sheet, all under a thumb. */
function Browser({ roster, unit, onSelect }) {
  const [open, setOpen] = useState(false);
  const step = (by) => onSelect(roster[(roster.indexOf(unit) + by + roster.length) % roster.length]);
  const button = 'flex h-12 items-center justify-center rounded-xl bg-stone-800 text-lg font-bold text-stone-100 transition active:scale-95 active:bg-stone-700 disabled:opacity-35';
  const alone = roster.length < 2;
  return (
    <nav aria-label="Choose a unit" className="sticky bottom-0 z-30 grid grid-cols-[56px_minmax(0,1fr)_56px] gap-2 border-t border-stone-700 bg-stone-950/95 px-3 pb-2.5 pt-2 lg:hidden">
      <button type="button" aria-label="The one before" disabled={alone} className={button} onClick={() => step(-1)}>‹</button>
      <button type="button" className={`${button} gap-2 px-3 font-serif`} onClick={() => setOpen(true)}>
        <Sprite def={unit.def} side={0} className="h-9 w-10 object-contain" />
        <span className="truncate">{unit.name}</span>
        <span className="shrink-0 font-sans text-xs font-semibold text-stone-400">{roster.indexOf(unit) + 1} of {roster.length}</span>
      </button>
      <button type="button" aria-label="The next one" disabled={alone} className={button} onClick={() => step(1)}>›</button>
      {open && (
        <Sheet label="Choose somebody" onClose={() => setOpen(false)}>
          <h2>{GROUP[unit.group].label}</h2>
          <div className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(76px,1fr))] gap-2">
            {roster.map((entry) => (
              <button
                key={entry.id}
                type="button"
                aria-pressed={entry === unit}
                onClick={() => { onSelect(entry); setOpen(false); }}
                className={`flex flex-col items-center rounded-xl border-2 bg-gradient-to-b from-stone-600 to-stone-900 px-1 pb-1.5 pt-1 transition active:scale-95 ${entry === unit ? 'un-ring' : 'border-stone-800'}`}
                style={{ '--list': GROUP[entry.group].hex }}
              >
                <Sprite def={entry.def} side={0} className="h-12 w-full object-contain" />
                <span className="mt-1 font-serif text-xs font-bold leading-tight text-white">{entry.name}</span>
              </button>
            ))}
          </div>
        </Sheet>
      )}
    </nav>
  );
}

/* ── ONE UNIT ────────────────────────────────────────────────────── */

/** Its tier, next to its name, and on the way to everybody in that list. */
function Score({ unit }) {
  const { mark, planned, group } = unit;
  if (!mark) return group === 'shelved' ? null : <p className="un-score is-none">No mark yet</p>;
  return (
    <a className="un-score" href={tiersLink(group)} style={{ '--tier': mark.tier.colour }} title="To the tier list">
      <b>{mark.tier.name}</b><strong>{markText(mark.power)}</strong><span>{rankOf(unit)}<br />wins {Math.round(mark.wins)}%{planned && `, planned ${planned}`}</span>
    </a>
  );
}

const eyebrowOf = (unit) => {
  const { group, level } = unit;
  if (group === 'shelved') return 'In the works, and not in the game for now';
  const who = { hero: 'Dark Stalker', swamp: 'Lives in the swamp', poacher: 'Poacher', wild: 'Kongan pet', variant: `Variant of ${variantOf(unit)}`, own: `Farm pet: ${unit.species}, level ${level}` }[group];
  return group === 'own' && level === 1 ? who : `${who}, shown at level 1`;
};

function Showcase({ unit, onOpen }) {
  const role = ROLES[unit.role];
  /** Another picture of it, for a pet that can turn into something else in a fight. */
  const [form] = Object.values(unit.forms ?? {});
  const [turned, setTurned] = useState(false);
  const shown = form && turned ? { ...unit.def, ...form } : unit.def;
  const attack = typeMeta(unit.attackType);
  const words = keywords(unit);
  return (
    <main className="relative z-10 grid min-h-0 flex-1 lg:grid-cols-[minmax(0,1fr)_36%]">
      <div className="relative order-first h-52 sm:h-72 lg:order-last lg:h-auto [@media(max-height:520px)]:h-40">
        <Aura unit={unit} />
        <div key={`${unit.id}${shown === unit.def ? '' : '+'}`} className="sq-portrait">
          <Sprite def={shown} side={1} shown={500} className="h-full max-h-[600px] w-full object-contain object-bottom" />
        </div>
        {form && (
          <button type="button" aria-pressed={turned} onClick={() => setTurned(!turned)} className={`absolute bottom-3 left-1/2 z-20 min-h-11 -translate-x-1/2 whitespace-nowrap rounded-lg border px-4 font-serif font-bold transition active:scale-95 max-lg:bottom-1 max-lg:left-auto max-lg:right-3 max-lg:translate-x-0 max-sm:px-3 max-sm:text-sm ${turned ? 'border-amber-300 bg-amber-400 text-stone-950' : 'border-amber-400/60 bg-stone-950/85 text-amber-300 hover:bg-stone-900'}`}>
            {turned ? `Back to ${unit.name}` : form.name}
          </button>
        )}
      </div>

      <div className="sq-scroll sq-scroll--fade flex min-h-0 flex-col px-4 pb-6 sm:px-5 lg:pb-4 lg:overflow-y-auto lg:px-10">
        <div className="lg:my-auto">
          <p className="font-mono text-sm uppercase tracking-[0.2em]" style={{ color: GROUP[unit.group].hex }}>{eyebrowOf(unit)}</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <h2 className="font-serif text-4xl font-black leading-tight tracking-tight text-white drop-shadow-xl sm:text-5xl">{unit.name}</h2>
            <Score unit={unit} />
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            <Pill hex={role.hex}>{role.label}</Pill>
            <Pill hex={typeMeta(unit.defenceType).hex}><span aria-hidden="true">{typeMeta(unit.defenceType).icon}</span>{typeMeta(unit.defenceType).label} defence</Pill>
            <Pill hex={attack.hex}><span aria-hidden="true">{attack.icon}</span>{attack.label} {unit.kind} attack</Pill>
            <Pill hex="#a8a29e"><AttackIcon attack={unit.reach} size={13} />{ATTACK_LABEL[unit.reach]}</Pill>
            {unit.region && <Pill hex="#d6b26a">From {unit.region}</Pill>}
          </div>
          {unit.about && <p className="mt-3 max-w-2xl border-l-2 border-stone-700 pl-4 text-base leading-snug text-stone-300">{unit.about}</p>}

          <div className="mt-3 grid max-w-5xl grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-2.5 xl:grid-cols-5">
            {STATS.map((stat) => <StatBadge key={stat.key} stat={stat} unit={unit} />)}
          </div>
          <ul className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1 text-sm">
            {matchups(unit).map(({ good, text }) => (
              <li key={text} className={good === undefined ? 'text-stone-400' : good ? 'text-emerald-300' : 'text-orange-300'}>
                <span aria-hidden="true">{good === undefined ? '' : good ? '▲ ' : '▼ '}</span>{text}
              </li>
            ))}
          </ul>

          <div className="mt-3 grid max-w-5xl items-start gap-4 xl:grid-cols-2">
            {unit.specials && <section>
              <h3 className={HEADING}>Specials</h3>
              <div className="flex flex-col gap-2">{unit.specials.map((move) => <SpecialCard key={move.name} unit={unit} move={move} />)}</div>
              <p className="mt-2 text-sm text-stone-400">One of these every turn, at random, after the basic attack. Never the same one twice in a row. There is no special charge.</p>
            </section>}
            {unit.special.none ? null : <section>
              <h3 className={HEADING}>Special</h3>
              <SpecialCard unit={unit} />
              <p className="mt-2 text-sm text-stone-400">{chargeText(unit.role, unit.spc)}. It gains some when hit too, and fires at {TUNING.CHARGE_MAX}.</p>
            </section>}
            <section>
              <h3 className={HEADING}>{unit.passives.length > 1 ? 'Passives' : 'Passive'}</h3>
              <ul className="flex flex-col gap-2">{unit.passives.map((id) => <Passive key={id} id={id} swamp={unit.isSwamp} />)}</ul>
            </section>
          </div>

          {unit.mark && <section className="un-why" style={{ '--tier': unit.mark.tier.colour }}><Why unit={unit} onOpen={onOpen} /></section>}

          <dl className="mt-3 max-w-5xl space-y-1 border-t border-stone-800 pt-3 text-sm leading-snug text-stone-400">
            <div>
              <dt className="inline font-bold text-stone-200">Basic attack: </dt>
              <dd className="inline">
                {TUNING.ATTACK_POWER} power × {unit.atk} attack ÷ the target's {unit.kind} defence, then a roll of a {TUNING.DAMAGE_ROLL.SIDES}-sided die, the type matchup and passives. Power is how strong a move is before stats.
              </dd>
            </div>
            <div><dt className="inline font-bold" style={{ color: role.hex }}>{role.label}: </dt><dd className="inline">{roleText(unit)}</dd></div>
            {words.map(({ label, text, hex }) => (
              <div key={label}><dt className="inline font-bold" style={{ color: hex }}>{label}: </dt><dd className="inline">{text}</dd></div>
            ))}
          </dl>
        </div>
      </div>
    </main>
  );
}

/* ── EVERYONE ────────────────────────────────────────────────────── */

const SORTS = {
  name: (u) => u.name,
  role: (u) => ROLES[u.role].label,
  defenceType: (u) => typeMeta(u.defenceType).label,
  attackType: (u) => typeMeta(u.attackType).label,
  reach: (u) => u.reach,
  special: (u) => u.special.name,
  // Whoever has no mark comes after everybody who has.
  power: (u) => u.mark?.power ?? -99,
};
const COLUMNS = [
  { key: 'name', label: 'Unit' }, { key: 'power', label: 'Tier', number: true, wide: true }, { key: 'role', label: 'Role', wide: true }, { key: 'defenceType', label: 'Defends as', wide: true },
  { key: 'hp', label: 'Health', number: true }, { key: 'atk', label: 'Attack', number: true },
  { key: 'attackType', label: 'Type', wide: true }, { key: 'reach', label: 'Range', wide: true },
  { key: 'physDef', label: 'Phys. def.', number: true }, { key: 'affDef', label: 'Aff. def.', number: true },
  { key: 'spc', label: 'Charge', number: true }, { key: 'special', label: 'Special', widest: true },
];
/** Columns with words in them wait for a wide screen. The pet's card has them all. */
const WIDE_ONLY = 'max-xl:hidden';
const WIDEST_ONLY = 'max-2xl:hidden';

function CompareTable({ onOpen }) {
  const [sort, setSort] = useState({ key: null, down: true });
  const rows = useMemo(() => {
    if (!sort.key) return IN_PLAY;
    const value = SORTS[sort.key] ?? ((u) => u[sort.key]);
    return [...IN_PLAY].sort((a, b) => {
      const [x, y] = [value(a), value(b)];
      return (typeof x === 'number' ? x - y : x.localeCompare(y)) * (sort.down ? -1 : 1);
    });
  }, [sort]);
  // Numbers start from the highest, words from A.
  const press = ({ key, number }) => setSort((s) => (s.key === key ? { key, down: !s.down } : { key, down: Boolean(number) }));

  return (
    <main className="sq-scroll relative z-10 mx-2 mb-5 min-h-0 flex-1 overflow-x-clip rounded-xl border border-stone-800 bg-stone-900/70 max-sm:pr-1.5 sm:mx-5 lg:mx-8 lg:overflow-auto">
      <table className="w-full border-collapse text-sm">
        <thead className="sticky top-14 z-10 bg-stone-900 lg:top-0">
          <tr>
            {COLUMNS.map((column) => (
              <th key={column.key} scope="col" aria-sort={sort.key !== column.key ? 'none' : sort.down ? 'descending' : 'ascending'} className={`border-b border-stone-700 ${column.number ? 'text-right' : 'text-left'} ${column.wide ? WIDE_ONLY : column.widest ? WIDEST_ONLY : ''}`}>
                <button type="button" onClick={() => press(column)} className={`px-1 py-3 font-bold transition hover:text-white max-sm:text-xs sm:whitespace-nowrap sm:px-3 ${sort.key === column.key ? 'text-amber-400' : 'text-stone-400'}`}>
                  {column.label}<span aria-hidden="true" className="inline-block sm:w-4">{sort.key === column.key ? (sort.down ? '↓' : '↑') : ''}</span>
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((unit) => {
            const number = (key) => (
              <td className={`px-1.5 text-right font-mono tabular-nums sm:px-3 sm:pr-7 sm:text-base ${unit[key] >= HIGHEST[key] ? 'font-black text-amber-300' : 'text-stone-100'}`}>{unit[key]}</td>
            );
            const type = (key) => <span className="whitespace-nowrap" style={{ color: `color-mix(in srgb, ${typeMeta(unit[key]).hex} 75%, #fff)` }}><span aria-hidden="true">{typeMeta(unit[key]).icon}</span> {typeMeta(unit[key]).label}</span>;
            return (
              <tr key={unit.id} className="cursor-pointer border-b border-stone-800/80 transition hover:bg-stone-800/70" onClick={() => onOpen(unit)}>
                <th scope="row" className="py-1 pl-2 text-left sm:pl-3 sm:pr-3">
                  <button type="button" className="flex min-h-11 items-center gap-1.5 text-left font-serif text-sm font-bold leading-tight text-white sm:gap-3 sm:whitespace-nowrap sm:text-base">
                    <Sprite def={unit.def} side={0} className="h-8 w-9 shrink-0 object-contain sm:h-10 sm:w-11" />
                    {unit.name}
                    <span className="un-chip max-sm:hidden" style={{ '--list': GROUP[unit.group].hex }}>{GROUP[unit.group].short}</span>
                  </button>
                </th>
                <td className={`${WIDE_ONLY} whitespace-nowrap px-3 pr-7 text-right font-mono text-base tabular-nums text-stone-100`}>{unit.mark && <><b className="mr-2 font-serif" style={{ color: unit.mark.tier.colour }}>{unit.mark.tier.name}</b>{markText(unit.mark.power)}</>}</td>
                <td className={`${WIDE_ONLY} whitespace-nowrap px-3 font-semibold`} style={{ color: ROLES[unit.role].hex }}>{ROLES[unit.role].label}</td>
                <td className={`${WIDE_ONLY} px-3`}>{type('defenceType')}</td>
                {number('hp')}{number('atk')}
                <td className={`${WIDE_ONLY} px-3`}>{type('attackType')}</td>
                <td className={`${WIDE_ONLY} px-3 text-stone-200`}>{ATTACK_LABEL[unit.reach]}</td>
                {number('physDef')}{number('affDef')}{number('spc')}
                <td className={`${WIDEST_ONLY} whitespace-nowrap px-3 text-stone-200`}>{unit.special.name}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </main>
  );
}

/* ── THE PAGE ────────────────────────────────────────────────────── */

const TABS = [...GROUPS, { id: 'compare', label: 'Compare', hex: '#5cc0f2' }].map((tab) => ({ ...tab, href: guideLink(tab.id) }));

/** `place` says who is open, or which group (routes.js). `onTurn(id)` goes to the next one, and `onOpen(id)` to somebody else from here. */
export default function Guide({ place, onTurn, onOpen }) {
  const asked = UNIT[place.id];
  const tab = asked?.group ?? place.group ?? 'own';
  const isComparing = tab === 'compare';
  const roster = useMemo(() => inGroup(tab), [tab]);
  const unit = asked ?? roster[0];

  useEffect(() => {
    if (isComparing) return undefined;
    const onKey = (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step || e.altKey || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      onTurn(roster[(roster.indexOf(unit) + step + roster.length) % roster.length].id);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isComparing, roster, unit, onTurn]);

  return (
    <div className="sq-units un-guide">
      <Head title="Unit guide" tabs={TABS} now={tab} />
      {isComparing ? <CompareTable onOpen={(entry) => onOpen(entry.id)} /> : (
        <>
          <Showcase key={unit.id} unit={unit} onOpen={onOpen} />
          <Browser key={tab} roster={roster} unit={unit} onSelect={(entry) => onTurn(entry.id)} />
          <nav aria-label="Choose a unit" className="sq-scroll relative z-20 hidden shrink-0 gap-2 overflow-x-auto px-8 pb-5 pt-2 lg:flex">
            {roster.map((entry) => <PickerCard key={entry.id} unit={entry} selected={entry === unit} onSelect={() => onTurn(entry.id)} />)}
          </nav>
        </>
      )}
    </div>
  );
}

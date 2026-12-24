/**
 * The unit guide: every pet and wild pet, one at a time or side by side. The look
 * is the Little Guys main menu (src/views/MainMenu.jsx), where Heroes and Bestiary
 * live: a big portrait in its affinity glow, stat badges, and a picker underneath.
 * Every number and sentence is read from the same data the fights use.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { statsAt } from '../rules/simulate.js';
import { TUNING } from '../rules/tuning.js';
import { ELEMENT_META, typeMultiplier } from '../rules/types.js';
import { PETS } from '../data/pets.js';
import { ENEMIES, TEAMS } from '../data/enemies.js';
import { PASSIVES } from '../data/passives.js';
import { ROLES } from '../data/roles.js';
import { STATUSES } from '../data/statuses.js';
import { ATTACK_LABEL, ATTACK_TEXT, moveEffects, powerText, shapeText, typeMeta } from './describe.js';
import { AttackIcon, ShapeIcon, Sprite } from './Parts.jsx';

/* ── DATA ────────────────────────────────────────────────────────── */

const teamOf = (id) => TEAMS.find((team) => Object.values(team.cells).includes(id));

/** Wild pets are shown at the level they fight at, so the numbers match the fight. */
const asEntry = (def, wild) => {
  const team = wild ? teamOf(def.id) : null;
  return { ...def, ...statsAt(def, team?.level), def, wild, team, level: team?.level ?? def.level };
};
const OWN = Object.values(PETS).map((def) => asEntry(def, false));
const WILD = TEAMS.flatMap((team) => Object.values(team.cells)).map((id) => asEntry(ENEMIES[id], true));
const EVERYONE = [...OWN, ...WILD];

const STATS = [
  { key: 'hp', label: 'Health', icon: '♥', tone: '#34d399' },
  { key: 'atk', label: 'Attack', icon: '⚔', tone: '#e2e8f0' },
  { key: 'physDef', label: 'Physical defence', icon: '⛨', tone: '#fb923c' },
  { key: 'affDef', label: 'Affinity defence', icon: '✧', tone: '#22d3ee' },
  { key: 'spc', label: 'Special charge', icon: '★', tone: '#fbbf24' },
];
/** The boss is left out, or its health would flatten everyone else's bar. */
const HIGHEST = Object.fromEntries(STATS.map(({ key }) => [key, Math.max(...EVERYONE.filter((u) => !u.boss).map((u) => u[key]))]));

const TYPES = Object.keys(ELEMENT_META);
const labels = (types) => types.map((t) => typeMeta(t).label).join(' and ');

/** Type matchups in words, worked out from the chart. */
const matchups = ({ attackType, defenceType }) => {
  const strong = TYPES.filter((t) => typeMultiplier(attackType, t) > 1);
  const poor = TYPES.filter((t) => typeMultiplier(attackType, t) < 1);
  const weakTo = TYPES.filter((t) => typeMultiplier(t, defenceType) > 1);
  const resists = TYPES.filter((t) => typeMultiplier(t, defenceType) < 1);
  return [
    strong.length ? { good: true, text: `Hits ${labels(strong)} hard` } : { text: 'Attack ignores types' },
    poor.length && { good: false, text: `Hits ${labels(poor)} weakly` },
    weakTo.length && { good: false, text: `Weak to ${labels(weakTo)}` },
    resists.length && { good: true, text: `Resists ${labels(resists)}` },
  ].filter(Boolean);
};

/** Status words this unit uses that its own text does not explain. */
const EXPLAIN = { burn: /burn/i, poison: /poison/i, bleed: /bleed/i, sliced: /sliced/i, stun: /stun/i, fade: /\d Fade/ };
const keywords = (unit) => {
  const said = [...moveEffects(unit.special), ...unit.passives.map((id) => PASSIVES[id].text), ROLES[unit.role].text].join(' ');
  return Object.keys(EXPLAIN).filter((key) => EXPLAIN[key].test(said)).map((key) => STATUSES[key]);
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

function SpecialCard({ unit }) {
  const move = unit.special;
  const help = move.attack === 'support';
  const { hex } = typeMeta(move.type);
  return (
    <div className="rounded-lg border px-4 py-3 backdrop-blur-sm" style={{ borderColor: `${hex}88`, background: `linear-gradient(135deg, ${hex}26, rgb(28 25 23 / 0.75) 65%)` }}>
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-serif text-xl font-bold text-white">{move.name}</span>
        {powerText(move) && <span className="shrink-0 font-mono text-sm font-bold text-stone-200 tabular-nums">{powerText(move)}</span>}
      </div>
      <p className="mt-1.5 flex items-center gap-2.5 text-sm text-stone-300">
        <ShapeIcon shape={move.shape} own={help !== unit.wild} help={help} size={34} />
        <span><strong className="text-white">{ATTACK_LABEL[move.attack]}.</strong> {ATTACK_TEXT[move.attack]}.<br />{shapeText(move)}.</span>
      </p>
      {moveEffects(move).length > 0 && (
        <ul className="mt-2 space-y-0.5 text-sm leading-snug text-stone-300">
          {moveEffects(move).map((line) => <li key={line} className="flex gap-2"><span aria-hidden="true" style={{ color: hex }}>•</span>{line}</li>)}
        </ul>
      )}
    </div>
  );
}

function Passive({ id }) {
  const { name, text, legendary } = PASSIVES[id];
  return (
    <li className={CARD}>
      <div className="flex items-center gap-2">
        <span aria-hidden="true" className="text-amber-500">✦</span>
        <span className="font-serif font-bold tracking-wide text-stone-100">{name}</span>
        {legendary && <span className="rounded border border-orange-400/50 bg-orange-400/10 px-1.5 text-xs font-semibold text-orange-300">Legendary</span>}
      </div>
      <p className="mt-0.5 pl-6 text-sm leading-snug text-stone-300">{text}</p>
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
  const ring = unit.wild
    ? 'border-rose-500 shadow-[0_0_22px_-2px_rgba(244,63,94,0.55)]'
    : 'border-amber-400 shadow-[0_0_22px_-2px_rgba(251,191,36,0.55)]';
  return (
    <button
      ref={ref}
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`group relative h-24 min-w-25 max-w-44 flex-1 shrink-0 overflow-hidden rounded-xl border-2 bg-gradient-to-b from-stone-600 to-stone-900 transition-all duration-200 lg:[@media(max-height:800px)]:h-20 ${selected ? `${ring} -translate-y-1` : 'border-stone-800 hover:-translate-y-1 hover:border-stone-600'}`}
    >
      <Sprite def={unit.def} side={1} className={`absolute inset-x-0 top-1 mx-auto h-3/4 w-full object-contain transition-opacity duration-200 ${selected ? '' : 'opacity-75 group-hover:opacity-100'}`} />
      <span className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/20 to-transparent" />
      <span className={`absolute inset-x-0.5 bottom-1.5 text-center font-serif text-[13px] font-bold leading-none tracking-tight ${selected ? 'text-white' : 'text-stone-200'}`}>{unit.name}</span>
    </button>
  );
}

/* ── ONE UNIT ────────────────────────────────────────────────────── */

function Showcase({ unit }) {
  const role = ROLES[unit.role];
  const attack = typeMeta(unit.attackType);
  const eyebrow = unit.wild
    ? `${unit.boss ? 'Boss of ' : ''}${unit.team.name}, level ${unit.level}`
    : `Level ${unit.level}`;
  const words = keywords(unit);
  return (
    <main className="relative z-10 grid min-h-0 flex-1 lg:grid-cols-[minmax(0,1fr)_36%]">
      <div className="relative order-first h-56 sm:h-72 lg:order-last lg:h-auto">
        <Aura unit={unit} />
        <div key={unit.id} className="sq-portrait">
          <Sprite def={unit.def} side={1} className="h-full max-h-[600px] w-full object-contain object-bottom" />
        </div>
      </div>

      <div className="sq-scroll sq-scroll--fade flex min-h-0 flex-col px-5 pb-4 lg:overflow-y-auto lg:px-10">
        <div className="lg:my-auto">
          <p className={`font-mono text-sm uppercase tracking-[0.2em] ${unit.wild ? 'text-rose-400' : 'text-amber-500'}`}>{eyebrow}</p>
          <h2 className="font-serif text-5xl font-black leading-tight tracking-tight text-white drop-shadow-xl lg:text-6xl">{unit.name}</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            <Pill hex={role.hex}>{role.label}</Pill>
            <Pill hex={typeMeta(unit.defenceType).hex}><span aria-hidden="true">{typeMeta(unit.defenceType).icon}</span>{typeMeta(unit.defenceType).label} defence</Pill>
            <Pill hex={attack.hex}><span aria-hidden="true">{attack.icon}</span>{attack.label} attack</Pill>
            <Pill hex="#a8a29e"><AttackIcon attack={unit.reach} size={13} />{ATTACK_LABEL[unit.reach]}</Pill>
          </div>
          {unit.flavour && <p className="mt-3 max-w-2xl border-l-2 border-stone-700 pl-4 text-lg italic text-stone-400">{unit.flavour}</p>}

          <div className="mt-3 grid max-w-5xl grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-5">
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
            <section>
              <h3 className={HEADING}>Special</h3>
              <SpecialCard unit={unit} />
              <p className="mt-2 text-sm text-stone-400">Gains {unit.spc} charge when it acts, plus some when hit. Fires at 100.</p>
            </section>
            <section>
              <h3 className={HEADING}>{unit.passives.length > 1 ? 'Passives' : 'Passive'}</h3>
              <ul className="flex flex-col gap-2">{unit.passives.map((id) => <Passive key={id} id={id} />)}</ul>
            </section>
          </div>

          <dl className="mt-3 max-w-5xl space-y-1 border-t border-stone-800 pt-3 text-sm leading-snug text-stone-400">
            <div>
              <dt className="inline font-bold text-stone-200">Basic attack: </dt>
              <dd className="inline">
                {TUNING.ATTACK_POWER} power × {unit.atk} attack ÷ the target's {unit.kind} defence, then the type matchup and passives. Power is how strong a move is before stats.
              </dd>
            </div>
            <div><dt className="inline font-bold" style={{ color: role.hex }}>{role.label}: </dt><dd className="inline">{role.text}</dd></div>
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
};
const COLUMNS = [
  { key: 'name', label: 'Unit' }, { key: 'role', label: 'Role' }, { key: 'defenceType', label: 'Defends as' },
  { key: 'hp', label: 'Health', number: true }, { key: 'atk', label: 'Attack', number: true },
  { key: 'attackType', label: 'Type' }, { key: 'reach', label: 'Range' },
  { key: 'physDef', label: 'Phys. def.', number: true }, { key: 'affDef', label: 'Aff. def.', number: true },
  { key: 'spc', label: 'Charge', number: true }, { key: 'special', label: 'Special' },
];

function CompareTable({ onOpen }) {
  const [sort, setSort] = useState({ key: null, down: true });
  const rows = useMemo(() => {
    if (!sort.key) return EVERYONE;
    const value = SORTS[sort.key] ?? ((u) => u[sort.key]);
    return [...EVERYONE].sort((a, b) => {
      const [x, y] = [value(a), value(b)];
      return (typeof x === 'number' ? x - y : x.localeCompare(y)) * (sort.down ? -1 : 1);
    });
  }, [sort]);
  // Numbers start from the highest, words from A.
  const press = ({ key, number }) => setSort((s) => (s.key === key ? { key, down: !s.down } : { key, down: Boolean(number) }));

  return (
    <main className="sq-scroll relative z-10 mx-5 mb-5 min-h-0 flex-1 overflow-auto rounded-xl border border-stone-800 bg-stone-900/70 lg:mx-8">
      <table className="w-full min-w-[1180px] border-collapse text-sm">
        <thead className="sticky top-0 z-10 bg-stone-900">
          <tr>
            {COLUMNS.map((column) => (
              <th key={column.key} scope="col" aria-sort={sort.key !== column.key ? 'none' : sort.down ? 'descending' : 'ascending'} className={`border-b border-stone-700 ${column.number ? 'text-right' : 'text-left'}`}>
                <button type="button" onClick={() => press(column)} className={`whitespace-nowrap px-3 py-3 font-bold transition hover:text-white ${sort.key === column.key ? 'text-amber-400' : 'text-stone-400'}`}>
                  {column.label}<span aria-hidden="true" className="inline-block w-4">{sort.key === column.key ? (sort.down ? '↓' : '↑') : ''}</span>
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((unit) => {
            const number = (key) => (
              <td className={`px-3 pr-7 text-right font-mono text-base tabular-nums ${unit[key] >= HIGHEST[key] ? 'font-black text-amber-300' : 'text-stone-100'}`}>{unit[key]}</td>
            );
            const type = (key) => <span className="whitespace-nowrap" style={{ color: `color-mix(in srgb, ${typeMeta(unit[key]).hex} 75%, #fff)` }}><span aria-hidden="true">{typeMeta(unit[key]).icon}</span> {typeMeta(unit[key]).label}</span>;
            return (
              <tr key={unit.id} className="cursor-pointer border-b border-stone-800/80 transition hover:bg-stone-800/70" onClick={() => onOpen(unit)}>
                <th scope="row" className="min-w-64 py-1 pl-3 pr-3 text-left">
                  <button type="button" className="flex items-center gap-3 whitespace-nowrap font-serif text-base font-bold text-white">
                    <Sprite def={unit.def} side={0} className="h-10 w-11 object-contain" />
                    {unit.name}
                    {unit.wild && <span className="rounded border border-rose-500/40 bg-rose-500/10 px-1.5 font-sans text-xs font-semibold text-rose-300">{unit.boss ? 'Boss' : 'Wild'}</span>}
                  </button>
                </th>
                <td className="whitespace-nowrap px-3 font-semibold" style={{ color: ROLES[unit.role].hex }}>{ROLES[unit.role].label}</td>
                <td className="px-3">{type('defenceType')}</td>
                {number('hp')}{number('atk')}
                <td className="px-3">{type('attackType')}</td>
                <td className="px-3 text-stone-200">{ATTACK_LABEL[unit.reach]}</td>
                {number('physDef')}{number('affDef')}{number('spc')}
                <td className="whitespace-nowrap px-3 text-stone-200">{unit.special.name}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </main>
  );
}

/* ── THE PAGE ────────────────────────────────────────────────────── */

const TABS = [
  { id: 'own', label: 'Your pets', on: 'border-amber-400 text-amber-400 shadow-[0_4px_20px_-5px_rgba(251,191,36,0.4)]' },
  { id: 'wild', label: 'Wild pets', on: 'border-rose-500 text-rose-400 shadow-[0_4px_20px_-5px_rgba(244,63,94,0.4)]' },
  { id: 'compare', label: 'Compare', on: 'border-sky-400 text-sky-300 shadow-[0_4px_20px_-5px_rgba(56,189,248,0.4)]' },
];

export default function UnitsScreen({ onBack }) {
  const [tab, setTab] = useState('own');
  const [picked, setPicked] = useState({ own: OWN[0], wild: WILD[0] });
  const roster = tab === 'own' ? OWN : WILD;
  const unit = picked[tab];

  useEffect(() => {
    if (tab === 'compare') return undefined;
    const onKey = (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      setPicked((p) => ({ ...p, [tab]: roster[(roster.indexOf(p[tab]) + step + roster.length) % roster.length] }));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tab, roster]);

  const open = (entry) => {
    const home = entry.wild ? 'wild' : 'own';
    setPicked((p) => ({ ...p, [home]: entry }));
    setTab(home);
  };

  return (
    <div className="sq-units relative flex min-h-screen w-full flex-col overflow-hidden bg-stone-950 font-sans text-stone-200 lg:h-screen">
      <div className="pointer-events-none absolute left-[-10%] top-[-20%] h-[60%] w-[60%] rounded-full bg-indigo-900/20 mix-blend-screen blur-[150px]" />
      <div className="pointer-events-none absolute bottom-[-20%] right-[-10%] h-[70%] w-[70%] rounded-full bg-amber-900/10 mix-blend-screen blur-[150px]" />

      <header className="relative z-20 order-first flex shrink-0 flex-wrap items-center gap-x-8 gap-y-3 px-5 py-4 lg:px-8 lg:[@media(max-height:800px)]:py-2">
        <h1 className="bg-gradient-to-br from-amber-200 via-amber-400 to-amber-600 bg-clip-text font-serif text-3xl font-black tracking-tighter text-transparent lg:text-4xl">UNIT GUIDE</h1>
        <nav className="flex gap-2 sm:gap-3">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`rounded-lg border-b-2 px-3 py-2 text-sm font-bold uppercase tracking-wider transition-all duration-200 sm:px-5 ${tab === t.id ? `bg-stone-800/80 ${t.on}` : 'border-transparent bg-stone-900/50 text-stone-400 hover:bg-stone-800/50 hover:text-stone-200'}`}
            >
              {t.label}
            </button>
          ))}
        </nav>
        <button type="button" onClick={onBack} className="ml-auto rounded-lg border border-stone-700 px-5 py-2.5 text-sm font-bold uppercase tracking-wider text-stone-300 transition hover:border-stone-500 hover:text-white">
          Back to squad
        </button>
      </header>

      {tab === 'compare' ? <CompareTable onOpen={open} /> : (
        <>
          <Showcase unit={unit} />
          <nav aria-label="Choose a unit" className="sq-scroll relative z-20 order-first flex shrink-0 gap-2 overflow-x-auto px-5 pb-3 pt-2 lg:order-none lg:px-8 lg:pb-5">
            {roster.map((entry) => <PickerCard key={entry.id} unit={entry} selected={entry === unit} onSelect={() => setPicked((p) => ({ ...p, [tab]: entry }))} />)}
          </nav>
        </>
      )}
    </div>
  );
}

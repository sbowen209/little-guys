/**
 * The rules, to read. Every number and every keyword comes from the game's own data, so this page
 * is right after any change to them. Only the explanations are written here.
 */

import { Fragment, useState } from 'react';
import { CELLS, COLUMN_LABEL, COLUMNS, SHAPES, canReach, columnOf } from '../rules/grid.js';
import { averageShare, damageShare } from '../rules/dice.js';
import { ELEMENT_META } from '../rules/types.js';
import { TUNING as T } from '../rules/tuning.js';
import { AFFINITY_CHART } from '../../Pets/data/constants.js';
import { ENEMIES } from '../data/enemies.js';
import { HEROES } from '../data/heroes.js';
import { GROUND } from '../data/ground.js';
import { PASSIVES, textOf } from '../data/passives.js';
import { PETS } from '../data/pets.js';
import { REGIONS } from '../data/regions.js';
import { ROLES } from '../data/roles.js';
import { STATUSES, kindOf } from '../data/statuses.js';
import { ATTACK_LABEL, STATUS_ORDER, isHit, moveEffects, percent, powerText, shapeText } from './describe.js';
import { Die } from './Dice.jsx';
import { SCREEN_ORDER } from './layout.js';
import { AttackChip, AttackIcon, RoleChip, ShapeIcon, Sprite, TypeChip } from './Parts.jsx';
import Badge, { StatusBadge } from './Badge.jsx';
import { MvpRules } from './Mvp.jsx';
import './badge.css';
import './rules.css';

const SECTIONS = [
  ['field', 'The field'], ['home', 'Home field'], ['round', 'A round'], ['damage', 'Damage'], ['dice', 'Dice'], ['roles', 'Unit types'], ['keywords', 'Keywords'], ['special', 'Specials'], ['long', 'Long fights and levels'], ['mvp', 'Match MVP'], ['pets', 'Pets'],
];

function Section({ id, title, children }) {
  return <section id={`rules-${id}`} className="sq-rule" aria-labelledby={`rules-${id}-title`}><h2 id={`rules-${id}-title`}>{title}</h2>{children}</section>;
}

/** An enemy grid with some units on it. `open` marks the ones an attack can pick. */
function Example({ attack }) {
  const occupied = new Set([7, 4, 1, 5, 9, 3]);
  return (
    <figure className="sq-rule__reach">
      <div className="sq-rule__grid" role="img" aria-label={`Units a ${attack} attack can pick: ${CELLS.filter((c) => canReach(attack, c, occupied)).join(', ')}`}>
        {SCREEN_ORDER[1].map((cell) => <i key={cell} className={!occupied.has(cell) ? '' : canReach(attack, cell, occupied) ? 'is-open' : 'is-covered'} />)}
      </div>
      <figcaption>
        <strong><AttackIcon attack={attack} size={15} /> {ATTACK_LABEL[attack]}</strong>
        {{ melee: 'Whoever has nobody in front of them.', ranged: 'Whoever has nobody behind them.', hybrid: 'Anyone.' }[attack]}
      </figcaption>
    </figure>
  );
}

const typeName = (type) => <span className="sq-rule__type" style={{ '--type': ELEMENT_META[type].hex }}><span aria-hidden="true">{ELEMENT_META[type].icon}</span> {ELEMENT_META[type].label}</span>;

const { storm: STORM } = Object.values(PETS).map(({ special }) => special).find(({ storm }) => storm);

const LIVE = STATUS_ORDER.filter((key) => !STATUSES[key].retired && !STATUSES[key].shelved);

const Keywords = ({ keys }) => (
  <dl className="sq-rule__words">{keys.map((key) => (
    <div key={key}><dt><StatusBadge id={key} status={STATUSES[key]} />{STATUSES[key].label}</dt><dd>{STATUSES[key].text}</dd></div>
  ))}</dl>
);
/** The bad ones, by the shape of their badge. */
const BAD = [['turn', 'Can cost it a turn'], ['harm', 'Hurts it every round'], ['weak', 'Makes it weaker, or easier to hurt']];

function Pet({ def, onOpen }) {
  const { special } = def;
  return (
    <article className="sq-rule__pet">
      <header>
        <Sprite def={def} side={0} />
        <h3><button type="button" onClick={() => onOpen(def.id)}>{def.name}</button></h3>
        <p className="sq-move__chips"><RoleChip role={def.role} /><AttackChip attack={def.reach} /><TypeChip type={def.attackType} kind={def.kind} prefix="Attacks as" /><TypeChip type={def.defenceType} prefix="Defends as" /></p>
      </header>
      {def.passives.map((id) => <p key={id}><strong>{PASSIVES[id].name}{PASSIVES[id].name.endsWith('!') ? '' : '.'}</strong> {textOf(id)}</p>)}
      <p className="is-special">
        <strong>{special.name}</strong> <span>Special{powerText(special) ? `, ${powerText(special)}` : ''}</span><br />
        {isHit(special) ? `${ATTACK_LABEL[special.attack]}. ` : ''}{[shapeText(special), ...moveEffects(special)].join('. ')}.
      </p>
    </article>
  );
}

const byName = (a, b) => a.name.localeCompare(b.name);
/** The pets of each region that a lord can have, the largest region first, and the farm pets. */
const GROUPS = [
  ...REGIONS.map((region) => ({ key: region, label: region, pets: Object.values(ENEMIES).filter((def) => def.region === region && !def.shelved).sort(byName) }))
    .filter(({ pets }) => pets.length).sort((a, b) => b.pets.length - a.pets.length),
  { key: 'own', label: 'Farm pets', pets: Object.values(PETS).sort(byName) },
  { key: 'hero', label: 'Dark Stalkers', pets: Object.values(HEROES).sort(byName) },
];

/** `onOpen(id)` shows a pet in the unit guide. */
export default function RulesScreen({ onOpen }) {
  const [group, setGroup] = useState(GROUPS[0].key);
  const jump = (id) => document.getElementById(`rules-${id}`).scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  const { affinity, physical } = T.TYPE_EDGE;
  const { SIDES, EVEN, STEP } = T.DAMAGE_ROLL;
  return (
    <main className="sq-page sq-rules">
      <header className="sq-pagehead"><h1>Rules</h1></header>
      <p className="sq-rules__lead">Two squads of up to {T.MAX_SQUAD} fight on 3 by 3 grids. You choose who fights and where they stand, then the fight plays out by itself. The last squad with a pet standing wins.</p>
      <nav className="sq-rules__jump" aria-label="Parts of the rules">{SECTIONS.map(([id, label]) => <button key={id} type="button" onClick={() => jump(id)}>{label}</button>)}</nav>

      <Section id="field" title="The field">
        <div className="sq-rule__pair">
          <div>
            <p><strong>A column</strong> is the frontline, the midline or the backline. <strong>A row</strong> runs from front to back. In front means closer to the enemy in the same row, and behind means further away.</p>
            <p><strong>Adjacent</strong> is up, down, left or right, never diagonal. <strong>Column adjacent</strong> is above or below: side by side, as the enemy sees it.</p>
            <p>A knocked-out unit covers nobody, so whoever stood behind it can be reached.</p>
          </div>
          <figure className="sq-rule__field">
            <div className="sq-rule__grid is-named">{SCREEN_ORDER[0].map((cell) => <i key={cell} className={`is-${columnOf(cell)}`}>{cell}</i>)}</div>
            <figcaption>{COLUMNS.map((column) => <span key={column}>{COLUMN_LABEL[column]}</span>)}</figcaption>
          </figure>
        </div>
        <h3>Who an attack can pick</h3>
        <div className="sq-rule__reaches">{['melee', 'ranged', 'hybrid'].map((attack) => <Example key={attack} attack={attack} />)}</div>
        <p className="sq-rule__key"><i className="is-open" /> can be picked <i className="is-covered" /> covered. The enemy's frontline is on the left.</p>
        <p>With several to choose from, an attack picks one at random, unless the pet prefers someone. Tanks change those odds: see unit types.</p>
        <h3>What a move covers</h3>
        <ul className="sq-rule__shapes">
          {Object.entries(SHAPES).filter(([, { retired }]) => !retired).map(([key, { label, text }]) => <li key={key}><ShapeIcon shape={key} size={40} /><span><strong>{label}</strong> {text[0].toUpperCase()}{text.slice(1)}.</span></li>)}
        </ul>
      </Section>

      <Section id="home" title="Home field">
        <p>You fight at home. In every fight three of your nine squares are special: two help and one does harm. You see them before you place your pets, and the enemy has none.</p>
        <p>A square works for whichever pet of yours stands on it at that moment. A pet that is moved in a fight leaves it behind, and may land on another one. Decoys and minions gain nothing from them.</p>
        <p>In the league every game has its own three squares. In a single fight they are always the same against the same team.</p>
        {[[true, 'Good squares'], [false, 'Bad squares']].map(([good, title]) => (
          <Fragment key={title}>
            <h3>{title}</h3>
            <dl className="sq-rule__words">{Object.entries(GROUND).filter(([, ground]) => ground.good === good).map(([key, { icon, hex, name, text }]) => (
              <div key={key}><dt><Badge icon={icon} hex={hex} kind={good ? 'good' : 'weak'} />{name}</dt><dd>{text}</dd></div>
            ))}</dl>
          </Fragment>
        ))}
      </Section>

      <Section id="round" title="A round">
        <ol className="sq-rule__steps">
          <li><strong>The round starts.</strong> Passives that go off every round do so now, and then a storm strikes if there is one.</li>
          <li><strong>The teams take turns.</strong> A random unit of one side acts, then a random unit of the other, and so on. A coin decides who opens the fight. With Ice Mane on one side only, that whole team goes first every round, and then the other one. Everyone acts once a round, and whoever always goes first does. The Slowed wait until everyone else has gone, and then go in any order.</li>
          <li><strong>The round ends.</strong> Burn, Poison and Bleed do their damage, and some of it wears off.</li>
        </ol>
        <h3>What happens in a turn</h3>
        <ol className="sq-rule__steps">
          <li>Lifebloom heals.</li>
          <li>A Petrified unit does nothing, turn after turn, until an attack breaks the stone.</li>
          <li>A Frozen unit loses the turn here, and thaws.</li>
          <li>A stunned unit loses the turn here, before it charges. That clears the stun and all its Stun Counters, and it gains no new ones until its next turn is over.</li>
          <li>The unit rolls for special charge.</li>
          <li>Paralyze can cost it the turn.</li>
          <li>With {T.CHARGE_MAX} charge it uses its special, or loses the turn to Shunt. Otherwise it makes a basic attack, which misses if it is Blind, and can go for the wrong cell if it is Distracted.</li>
          <li>A Taunted unit makes a basic attack on whoever taunted it instead, wherever that one stands, and keeps its special for later.</li>
          <li>If it is Disoriented, it ends the turn in another cell.</li>
        </ol>
        <h3>When the fight never ends</h3>
        <p>While Squash is in a fight, everyone who is knocked out gets up for one last turn, as soon as the turn that felled them is over. It is a turn like any other, so a stun can cost it. Until it is over they cannot be hurt or healed, and then they are down. A squad with only last turns left can still win: if one of those knocks out the last enemy, the fight is over at once, and whoever took it stays up with 1 health.</p>
      </Section>

      <Section id="damage" title="Damage">
        <p className="sq-rule__formula"><span>Power</span> × <span>Attack</span> ÷ <span>Defence</span> × <span>Damage roll</span> then types, keywords and passives</p>
        <p>Every basic attack has {T.ATTACK_POWER} power, so a pet's Attack is what counts. <strong>Physical</strong> attacks meet physical defence and <strong>affinity</strong> attacks meet affinity defence.</p>
        <p>A <strong>shield</strong> is extra health on top: it takes the damage first, and holds up to {percent(T.SHIELD_CAP)} of the unit's health. It is not the same as Block, which halves one attack.</p>
        <h3>Types</h3>
        <p>Every attack has a type, physical ones too, but it matters half as much for those.</p>
        <div className="sq-rule__edges">
          {[['Affinity', affinity], ['Physical', physical]].map(([kind, edge]) => (
            <p key={kind}><strong>{kind} attack</strong><span><b className="is-good">+{percent(edge)}</b> super effective</span> <span><b className="is-bad">−{percent(edge)}</b> resisted</span></p>
          ))}
        </div>
        <ul className="sq-rule__chart">
          {Object.entries(AFFINITY_CHART).filter(([, { strongVs }]) => strongVs.length).map(([type, { strongVs, weakVs }]) => (
            <li key={type}>{typeName(type)}<span>super effective against {strongVs.map((t) => <span key={t}>{typeName(t)}</span>)}{weakVs.length > 0 && <>, resisted by {weakVs.map((t) => <span key={t}>{typeName(t)}</span>)}</>}</span></li>
          ))}
        </ul>
      </Section>

      <Section id="dice" title="Dice">
        <h3>The damage roll</h3>
        <p>Every hit rolls a die with {SIDES} sides, a new one for everyone it lands on. {EVEN} is normal damage, and every point above or below it changes the damage by {percent(STEP)}.</p>
        <ul className="sq-rule__rolls">
          {[1, EVEN / 2, EVEN, (SIDES + EVEN) / 2, SIDES].map((n) => <li key={n}><Die value={n} /><b>{percent(damageShare(n))}</b> damage</li>)}
        </ul>
        <p><strong>Advantage</strong> rolls twice and the higher counts: about {percent(averageShare(1) / averageShare() - 1)} more damage on average. <strong>Disadvantage</strong> rolls twice and the lower counts: about {percent(1 - averageShare(-1) / averageShare())} less.</p>
        <ul className="sq-rule__rolls">
          <li><Die value={17} edge={1} /><Die value={5} dropped /> Attackers against Healers and Supports</li>
          <li><Die value={5} edge={-1} /><Die value={17} dropped /> Attackers against Tanks</li>
        </ul>
        <p>In a fight you see both dice, and the one that does not count is faded. Damage from a passive, like Flame Geyser, rolls too, but is not an attack and never has advantage.</p>
        <h3>The roll for special charge</h3>
        <p>Every pet has a die of its own for this, with as many sides as its Special charge stat. It rolls it at the start of each of its turns. Supports roll twice and keep the higher.</p>
        <h3>Everything else</h3>
        <p>Some moves roll for how many stacks they give, like Scruffy's 1 to 4 Block. Anything with a chance, like a Burn wearing off or a dodge, is rolled each time.</p>
      </Section>

      <Section id="roles" title="Unit types">
        <dl className="sq-rule__roles">{Object.entries(ROLES).map(([id, { label, hex, text }]) => <div key={id}><dt style={{ '--role': hex }}>{label}</dt><dd>{text}</dd></div>)}</dl>
        <h3>How a Tank covers its allies</h3>
        <p>Both have to be within the attack's reach, so for melee and ranged attacks the Tank belongs in the same column as whoever it protects.</p>
        <div className="sq-rule__odds">
          {[['Next to one ally', [1 - T.TANK_SHARE], 1 + T.TANK_SHARE], ['Between two allies', [1 - T.TANK_SHARE, 1 - T.TANK_SHARE], 1 + 2 * T.TANK_SHARE]].map(([label, allies, tank]) => {
            const all = allies.reduce((n, x) => n + x, tank);
            return <div key={label}><span>{label}</span><p>{allies.map((x, i) => <i key={i} style={{ flexGrow: x }}>{percent(x / all)}</i>)}<b style={{ flexGrow: tank }}>Tank {percent(tank / all)}</b></p></div>;
          })}
        </div>
      </Section>

      <Section id="keywords" title="Keywords">
        <p>Most of these stack, and the number on a pet's badge says how many it has. A ring fills up towards three. You can see most of them on the pet too. In a fight, point at a pet or tap it to read what is on it.</p>
        <p>The shape of a badge says what it does: round is good, a stop sign can cost a turn, a drop hurts every round, and a square makes a pet weaker.</p>
        <h3>Good to have</h3>
        {/* What nothing takes away, good and bad at once, comes last. */}
        <Keywords keys={[false, true].flatMap((kept) => LIVE.filter((key) => STATUSES[key].good && Boolean(STATUSES[key].kept) === kept))} />
        {BAD.map(([kind, title]) => <Fragment key={kind}><h3>{title}</h3><Keywords keys={LIVE.filter((key) => kindOf(key) === kind)} /></Fragment>)}
      </Section>

      <Section id="special" title="Specials">
        <p>Every pet starts a fight with {T.CHARGE_START} charge. On each of its turns it rolls for more, anything from 1 to its Special charge stat, and when it is hit it gains {percent(T.CHARGE_HIT_SHARE)} of that stat. At {T.CHARGE_MAX} it uses its special instead of a basic attack, and starts again from nothing.</p>
        <p>A special with nothing to do waits: a heal when nobody is hurt, a curse when everyone has it, a wave with nobody in its way. The pet keeps attacking and holds its charge. Weaken, Strength, Blind and Distracted only change basic attacks.</p>
        <p>A <strong>storm</strong> does nothing when it is cast. It strikes at the start of the next {STORM.rounds} rounds, even if whoever called it has been knocked out by then. Cast again before its last round is over, it becomes a full storm and strikes every cell.</p>
        <p>An <strong>X</strong> always covers the same five cells of the enemy grid. It does not wait for a target: with nobody in the X, the special goes wrong for good.</p>
        <p>Some specials land on a <strong>free cell</strong> of the enemy grid and hit everyone next to it. They have no target, so nobody can cover anyone from them.</p>
        <p>Fluffy's special sends its target to <strong>Perdition</strong>: it is off the board until the end of the round. It does not act, nothing reaches it, and its cell stays taken. If the rest of its squad falls before that, it is back at once.</p>
        <p>Lovey's and Dovey's specials call for the other one's. That one is free, and does not call back.</p>
        <p>A <strong>rainbow road</strong> lies between the squads until the end of the next round. Whoever runs over to the enemy for a melee attack has to cross it. It heals its own side on the way there and on the way back, and weakens the other side once. The Honey Badger&apos;s <strong>honey</strong> lies there as long as it stands: whoever crosses it on its own side can come out with a Block, and an enemy gets Sticky, which makes all its attacks weaker and adds up.</p>
        <p>A <strong>Honey Coat</strong> is another honey, from Honey, the Buddy Bear. It does nothing to the enemy who wears it, but the next of the bear&apos;s friends who hits that enemy with a basic attack licks it off, and is better for it.</p>
        <p>A <strong>minion</strong>, like a Goose Goon, takes turns and can be hit, and keywords stick to it. But it is not a pet: heals that pick someone pass it by, knocking it out earns nothing, and a squad with only minions left has lost.</p>
        <p>A <strong>decoy</strong> covers whoever stands in front of or behind it and can be hit, but it takes no turns and no keyword sticks to it. A squad with only decoys left has lost. The Useless Rock also covers those next to it as a Tank does.</p>
      </Section>

      <Section id="long" title="Long fights and levels">
        <p><strong>Stagnation</strong> ends fights that will not end. It begins after round {T.STAGNATION.AFTER}. Every round from then on, healing and shields lose another {percent(T.STAGNATION.STEP)}, and hits do another {percent(T.STAGNATION.STEP)} more.</p>
        <p><strong>Each level</strong> adds about {percent(T.LEVEL_HEALTH)} Health and {percent(T.LEVEL_ATTACK)} Attack, and makes heals, shields, Burn, Poison and Bleed about {percent(T.LEVEL_FLAT)} stronger. Some pets grow faster than others. Defences and Special charge stay the same.</p>
        <p><strong>An Ace</strong> has {percent(T.ACE.hp - 1)} more Health and {percent(T.ACE.atk - 1)} more Attack. In the league every team has one.</p>
      </Section>

      <Section id="mvp" title="Match MVP">
        <p>When a league match is over, the pet with the most points is its most valuable pet. It can be from either side.</p>
        <MvpRules />
      </Section>

      <Section id="pets" title="Pets">
        <div className="sq-tabs" role="radiogroup" aria-label="Which pets to show">
          {GROUPS.map(({ key, label, pets }) => <button key={key} type="button" role="radio" aria-checked={group === key} onClick={() => setGroup(key)}>{label}<b>{pets.length}</b></button>)}
        </div>
        <p>Numbers are for level 1. Press a name for its stats in the unit guide.</p>
        <div className="sq-rule__pets">{GROUPS.find(({ key }) => key === group).pets.map((def) => <Pet key={def.id} def={def} onOpen={onOpen} />)}</div>
      </Section>
    </main>
  );
}

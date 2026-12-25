/** Small pieces shared by the pages and the fight. */

import { useState } from 'react';
import { SHAPES, depthOf, rowOf, shapeCells } from '../rules/grid.js';
import { unitDef } from '../rules/simulate.js';
import { averageLevel } from '../rules/levels.js';
import { ROLES } from '../data/roles.js';
import { assetUrl } from '../../utils/assets.js';
import { artFor } from './art.js';
import { ACE_TEXT, ATTACK_LABEL, ATTACK_TEXT, typeMeta } from './describe.js';
import { SCREEN_ORDER } from './layout.js';

/**
 * Art is drawn facing one way; this turns it so squad A looks right and B looks left. `shown` is
 * about how large it is on screen, in CSS pixels: most are small, and get a small picture.
 */
export function Sprite({ def, side, shown = 96, className = '', style }) {
  const flip = (def.faces === 'right') !== (side === 0);
  return (
    <img
      src={assetUrl(artFor(def.art, shown))}
      alt=""
      draggable={false}
      className={className}
      style={{ ...style, transform: flip ? 'scaleX(-1)' : undefined }}
    />
  );
}

/** A team as a line of faces, its Ace ringed in gold. */
export function Faces({ cells, ace, side }) {
  return (
    <span className="sq-faces">
      {Object.values(cells).map((id) => (
        <span key={id} className={id === ace ? 'is-ace' : ''} title={`${unitDef(id).name}${id === ace ? ', Ace' : ''}`}><Sprite def={unitDef(id)} side={side} /></span>
      ))}
    </span>
  );
}

/** A formation at a glance, laid out the way it stands on the sand. With `levelOf(id)`, each pet shows its level, and the team its average. */
export function MiniGrid({ cells, ace, side, title, note, levelOf }) {
  return (
    <figure className={`sq-mini sq-mini--${side === 0 ? 'own' : 'foe'}`}>
      <figcaption><strong>{title}</strong>{note && <span>{note}</span>}{levelOf && <em>Average level {averageLevel(Object.values(cells), levelOf)}</em>}</figcaption>
      <div>
        {SCREEN_ORDER[side].map((cell) => {
          const id = cells[cell];
          return <span key={cell} style={{ '--row': rowOf(cell) + 1, '--depth': depthOf(cell) + 1 }} className={id ? (id === ace ? 'is-ace' : 'is-filled') : ''} title={id && `${unitDef(id).name}${id === ace ? ', Ace' : ''}`}>{id && <Sprite def={unitDef(id)} side={side} />}{id && levelOf && <b>{levelOf(id)}</b>}</span>;
        })}
      </div>
    </figure>
  );
}

/** A lord's shield, with the Ace of their first team on it. */
export function Crest({ lord, small = false }) {
  return <span className={`sq-crest ${small ? 'sq-crest--small' : ''}`} style={{ '--crest': lord.colour }}><Sprite def={unitDef(lord.teams[0].ace)} side={1} /></span>;
}

/** How far along something is, as a row of studs. */
export function Pips({ count, of, label }) {
  return <span className="sq-pips" role="img" aria-label={`${label ? `${label} ` : ''}${count} of ${of}`}>{Array.from({ length: of }, (_, i) => <i key={i} className={i < count ? 'is-on' : ''} />)}</span>;
}

/** `kind` adds whether the damage is physical or affinity. */
export function TypeChip({ type, prefix, kind }) {
  const { label, icon, hex } = typeMeta(type);
  return (
    <span className="sq-type" style={{ '--type': hex }}>
      <span aria-hidden="true">{icon}</span>{prefix ? `${prefix} ` : ''}{label}{kind === 'affinity' ? ' affinity' : ''}
    </span>
  );
}

export function AceTag() {
  return <span className="sq-ace" title={ACE_TEXT}><span aria-hidden="true">♛</span>Ace</span>;
}

/** The other pet, besides the Ace, that a league squad has to field. */
export function DrawnTag() {
  return <span className="sq-drawn" title="Drawn for this squad: it has to play">Drawn</span>;
}

/** Asks once more on the first click, and forgets it when you go elsewhere. */
export function ConfirmButton({ ask, onConfirm, className, children }) {
  const [asking, setAsking] = useState(false);
  return (
    <button type="button" className={className ? `${className} ${asking ? 'is-asking' : ''}` : `sq-btn ${asking ? 'sq-btn--danger' : 'sq-btn--quiet'}`} onClick={() => (asking ? onConfirm() : setAsking(true))} onBlur={() => setAsking(false)} onMouseLeave={() => setAsking(false)}>
      {asking ? ask : children}
    </button>
  );
}

const SHARED_STATUS = {
  connecting: ['Connecting…', 'Connecting to the save everyone here shares'],
  saving: ['Saving…', 'Saving to the save everyone here shares'],
  saved: ['Saved', 'Everyone who plays here shares the same wins, and they are up to date'],
  offline: ['Offline', 'Saved on this device. It will be shared when you are back online'],
  missing: ['Not shared', 'Saved on this device only'],
};

/** How saving is going. Shows nothing when there is no shared save, as in development. */
export function SharedStatus({ status }) {
  if (!status) return null;
  const [text, more] = SHARED_STATUS[status];
  return <span className={`sq-shared is-${status}`} role="status" title={more}>{text}</span>;
}

const ATTACK_PATHS = {
  // Sword, arrow, a star for "any", a plus, and a question mark for whoever it may be.
  melee: 'M3 13l2-2m0 0l7.5-7.5V2h-1.5L3.5 9.5M5 11L3.5 9.5M5 11l1.5 1.5M3.5 9.5L2 8',
  ranged: 'M2 14L13 3M13 3H8.5M13 3v4.5M2 14l.5-3M2 14l3-.5',
  hybrid: 'M8 1.5v13M1.5 8h13M3.6 3.6l8.8 8.8M12.4 3.6l-8.8 8.8',
  support: 'M8 2.5v11M2.5 8h11',
  wild: 'M4.6 5.4a3.4 3.4 0 1 1 5.2 2.9C8.6 9 8 9.6 8 10.8M8 13.9v.2',
};

export function AttackIcon({ attack, size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ATTACK_PATHS[attack]} />
    </svg>
  );
}

export function RoleChip({ role }) {
  const { label, hex, text } = ROLES[role];
  return <span className="sq-role" style={{ '--role': hex }} title={text}>{label}</span>;
}

export function AttackChip({ attack }) {
  return (
    <span className={`sq-attack sq-attack--${attack}`} title={ATTACK_TEXT[attack]}>
      <AttackIcon attack={attack} size={13} />{ATTACK_LABEL[attack]}
    </span>
  );
}

const SHAPE_TARGET = { single: 5, splash: 5, row: 8, column: 8, pierce: 8, cross: 5, all: 5 };
/** Shapes that depend on who is standing there are drawn from an example. */
const SAMPLES = { chain: [8, 5, 4], fork: [8, 5] };
/** Left to right on screen: the enemy grid starts with its frontline, your own with its backline. */
const COLUMN_ORDER = { enemy: [6, 3, 0], own: [0, 3, 6] };

/**
 * A tiny 3x3 grid. The bright cell is the target, the others are also hit. On an upright
 * screen it is turned like the arena (squad.css).
 * `own` draws it the way squad A's grid faces; `help` colours it as support.
 */
export function ShapeIcon({ shape, own = false, help = false, size = 26 }) {
  const lit = SAMPLES[shape] ?? shapeCells(shape, SHAPE_TARGET[shape]);
  const order = COLUMN_ORDER[own ? 'own' : 'enemy'];
  return (
    <svg className="sq-shape-icon" width={size} height={size} viewBox="0 0 26 26" role="img" aria-label={`Shape: ${SHAPES[shape].label}`}>
      <title>{`${SHAPES[shape].label}: ${SHAPES[shape].text}`}</title>
      {[0, 1, 2].map((row) => order.map((base, col) => {
        const cell = base + row + 1;
        const kind = lit[0] === cell ? 'target' : lit.includes(cell) ? 'also' : 'empty';
        return <rect key={cell} x={1 + col * 8.4} y={1 + row * 8.4} width="7.2" height="7.2" rx="1.6" className={`sq-shape sq-shape--${kind} ${help ? 'sq-shape--help' : ''}`} />;
      }))}
    </svg>
  );
}

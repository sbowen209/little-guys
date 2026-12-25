/**
 * Everything that flies or flashes: projectiles, hit marks and the numbers that
 * pop. Drawn once per beat and remounted by key, so each one plays from the start.
 */

import { memo } from 'react';
import { sideOf } from './layout.js';
import { EVENT_WORDS, effectWord, isHelp, moveColour } from './describe.js';
import { STATUSES } from '../data/statuses.js';

/** How each move looks: what travels to the target and what mark it leaves. */
const LOOKS = {
  bite: { mark: 'bite' },
  slash: { mark: 'slash' },
  bump: { mark: 'burst' },
  orb: { travel: 'orb', mark: 'burst' },
  bolt: { travel: 'bolt', mark: 'burst' },
  blade: { travel: 'blade', mark: 'slash' },
  zap: { travel: 'zap', mark: 'zap' },
  ring: { travel: 'ring', mark: 'ring' },
  rain: { travel: 'rain', mark: 'burst' },
  wave: { mark: 'burst' },
  bubble: { mark: 'bubble' },
  mystery: { travel: 'orb', mark: 'ring' },
};

const MARKS = {
  slash: (
    <g fill="none" strokeLinecap="round">
      <path className="sq-draw" pathLength="1" d="M28 40 Q90 60 150 142" strokeWidth="11" />
      <path className="sq-draw sq-draw--2" pathLength="1" d="M52 24 Q112 52 164 112" strokeWidth="8" />
      <path className="sq-draw sq-draw--3" pathLength="1" d="M20 72 Q76 92 126 160" strokeWidth="6" />
    </g>
  ),
  bite: (
    <g className="sq-jaws">
      <path d="M30 78 L44 40 L58 72 L74 32 L90 70 L106 32 L122 72 L136 40 L150 78 Q90 48 30 78Z" />
      <path d="M30 102 L44 140 L58 108 L74 148 L90 110 L106 148 L122 108 L136 140 L150 102 Q90 132 30 102Z" />
    </g>
  ),
  burst: <path className="sq-burst" d="M90 14 L104 62 L146 34 L122 78 L170 90 L122 104 L146 148 L104 120 L90 168 L76 120 L34 148 L58 104 L10 90 L58 78 L34 34 L76 62Z" />,
  zap: <path className="sq-burst" d="M104 10 L58 88 L86 90 L66 170 L132 74 L100 74 L124 10Z" />,
  ring: (
    <g fill="none" className="sq-rings">
      <circle cx="90" cy="90" r="34" strokeWidth="9" /><circle cx="90" cy="90" r="56" strokeWidth="6" /><circle cx="90" cy="90" r="78" strokeWidth="4" />
    </g>
  ),
  bubble: (
    <g className="sq-bubble">
      <circle cx="90" cy="90" r="80" fillOpacity="0.28" strokeWidth="5" />
      <path d="M44 66 Q56 38 84 32" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" />
    </g>
  ),
};

function Mark({ arena, unit, kind, colour, big }) {
  const { x, y, scale } = arena.unit(unit);
  const size = (big ? 240 : 176) * scale;
  return (
    <svg className={`sq-mark sq-mark--${kind}`} viewBox="0 0 180 180" width={size} height={size} style={{ left: x - size / 2, top: y - size / 2 - 14, color: colour }}>
      {MARKS[kind]}
    </svg>
  );
}

/** A jagged line through the points, always the same for the same points. */
const lightning = (points) => points.slice(1).map((to, i) => {
  const from = points[i];
  const steps = 6;
  return Array.from({ length: steps + 1 }, (_, s) => {
    const t = s / steps;
    const wobble = s === 0 || s === steps ? 0 : (s % 2 ? 1 : -1) * (14 + ((s * 7 + i * 5) % 11));
    return `${i === 0 && s === 0 ? 'M' : 'L'}${from.x + (to.x - from.x) * t} ${from.y + (to.y - from.y) * t + wobble}`;
  }).join(' ');
}).join(' ');

function Travel({ arena, kind, beat, colour, byUid }) {
  const from = arena.unit(byUid.get(beat.actor));
  const to = arena.unit(byUid.get(beat.target));
  if (kind === 'zap') {
    const stops = beat.move.shape === 'chain' ? beat.cells.map((cell) => arena.centre(beat.cellSide, cell)) : [to];
    const path = lightning([from, ...stops]);
    return (
      <svg className="sq-zapline" viewBox={`0 0 ${arena.width} ${arena.height}`} fill="none">
        <path d={path} stroke={colour} strokeWidth="16" opacity="0.5" /><path d={path} stroke="#fff" strokeWidth="5" />
      </svg>
    );
  }
  if (kind === 'rain') {
    return beat.cells.map((cell, i) => {
      const at = arena.centre(beat.cellSide, cell);
      return [-42, 6, 46].map((dx, n) => (
        <span key={`${cell}-${n}`} className="sq-drop" style={{ left: at.x + dx, top: at.y - 20 + n * 12, background: colour, '--late': `${(i * 0.02 + n * 0.035).toFixed(3)}s` }} />
      ));
    });
  }
  return (
    <span
      className={`sq-shot sq-shot--${kind}`}
      style={{ left: from.x, top: from.y - 20, '--tx': `${to.x - from.x}px`, '--ty': `${to.y - from.y}px`, '--turn': `${Math.atan2(to.y - from.y, to.x - from.x)}rad`, '--c': colour }}
    />
  );
}

function Pop({ arena, hit, unit, tick }) {
  const { x, y } = arena.unit(unit);
  const word = hit.damage || hit.blocked ? effectWord(hit.effect) : null;
  const tone = hit.effect > 1 ? 'super' : hit.effect < 1 ? 'weak' : '';
  return (
    <div className={`sq-pop ${tone}`} style={{ left: x, top: y - 84 }}>
      {hit.damage > 0 && <span className="sq-pop__damage">{hit.damage}</span>}
      {word && <span className="sq-pop__word">{word}</span>}
      {hit.blocked > 0 && <span className="sq-pop__block">{hit.blocked} blocked</span>}
      {hit.heal > 0 && <span className="sq-pop__heal">+{hit.heal}</span>}
      {hit.shield > 0 && <span className="sq-pop__shield">+{hit.shield} shield</span>}
      {hit.ko
        ? <span className="sq-pop__ko">Knocked out</span>
        : [...new Set(hit.statuses)].map((s) => (
          EVENT_WORDS[s]
            ? <span key={s} className="sq-pop__status">{EVENT_WORDS[s]}</span>
            : <span key={s} className="sq-pop__status" style={{ '--s': STATUSES[s].hex }}>{STATUSES[s].icon}{tick ? '' : ` ${STATUSES[s].label}`}</span>
        ))}
    </div>
  );
}

/** Paper confetti for Surprise! Spread by index, so it is the same every time. */
function Confetti() {
  const colours = ['#f472b6', '#facc15', '#38bdf8', '#4ade80', '#a78bfa', '#fb923c'];
  return Array.from({ length: 70 }, (_, i) => (
    <span
      key={i}
      className="sq-confetti"
      style={{ left: `${((i * 229) % 1600) / 16}%`, background: colours[i % 6], '--late': `${((i * 37) % 60) / 100}s`, '--spin': `${360 + ((i * 97) % 540)}deg`, '--drift': `${((i * 53) % 160) - 80}px` }}
    />
  ));
}

function Fx({ arena, beat }) {
  const byUid = new Map(beat.units.map((u) => [u.uid, u]));
  const { type, move, hits } = beat;
  const landing = type === 'impact' || type === 'assist';
  const look = landing ? LOOKS[move.vfx] : null;
  const helping = type === 'effect' ? beat.cellSide === sideOf(beat.actor) : landing && move.attack === 'wild' && isHelp(beat);
  const colour = landing && !helping ? moveColour(move) : helping ? STATUSES.heart.hex : STATUSES[hits[0]?.statuses[0]]?.hex ?? STATUSES.poison.hex;
  const struck = landing ? hits.filter((h) => sideOf(h.uid) === beat.cellSide) : [];
  return (
    <div className="sq-layer sq-fx">
      {beat.shuffle && <Confetti />}
      {look?.travel && beat.target !== beat.actor && <Travel arena={arena} kind={look.travel} beat={beat} colour={colour} byUid={byUid} />}
      {look && struck.map((h) => <Mark key={h.uid} arena={arena} unit={byUid.get(h.uid)} kind={look.mark} colour={colour} big={beat.special && h.uid === beat.target} />)}
      {type === 'effect' && !beat.quick && hits.map((h) => <Mark key={h.uid} arena={arena} unit={byUid.get(h.uid)} kind="burst" colour={colour} />)}
      {type !== 'windup' && hits.map((h) => <Pop key={h.uid} arena={arena} hit={h} unit={byUid.get(h.uid)} tick={type === 'roundEnd' || beat.quick} />)}
    </div>
  );
}

export default memo(Fx);

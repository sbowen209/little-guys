/** Three cards fly out of the chest, face down. The one you turn over is yours, and the others burn away (the friend). There can be more than one chest. In the temple there are four, and two of them are yours. */
import { useEffect, useState } from 'react';
import { Found } from '../../Adventure/ui/Show.jsx';
import { Carved, Panel, Plaque } from '../../Adventure/ui/kit/Kit.jsx';
import { useScreen } from '../../Adventure/ui/kit/screen.js';
import { amidThem, chestAt, thing } from './looks.js';
import { linesOf } from './words.js';

/** After the last one is turned over: long enough to read it. */
const READS = 1500;

/** What a card has is on it in full as it turns over: nothing counts up (the friend, 29 December 2026). `onCoin` uses the Lucky Coin, and is null when that cannot be done. `onNext` goes to the next chest, or to the wheel. */
export default function Cards({ run, arena, onCard, onCoin, onNext, onLeave }) {
  const { here } = run;
  const { isNarrow, isLow } = useScreen();
  const isTemple = here.kind === 'temple';
  const isBetween = here.stage === 'between';
  const isOver = here.stage === 'done' || isBetween;
  const [isRead, setRead] = useState(false);
  useEffect(() => {
    if (!isOver) return undefined;
    const timer = setTimeout(() => setRead(true), READS);
    return () => clearTimeout(timer);
  }, [isOver]);
  const size = isNarrow || isLow ? 22 : 30;
  if (here.isEmpty) return <Panel className="rx-talk"><Carved as="h2" size={size * 1.3} tone="red">Empty</Carved>{linesOf(run).map((line) => <p key={line}>{line}</p>)}<nav><Plaque color="green" size={size} autoFocus onClick={onLeave}>Go on</Plaque></nav></Panel>;
  const left = here.picks - here.taken.length;
  const from = isTemple ? amidThem(arena) : chestAt(arena, here.nth);
  return (
    <div className={`rx-cards ${isOver ? 'is-over' : ''}`} style={{ '--from': `${from.x * arena.scale - window.innerWidth / 2}px`, '--low': `${from.y * arena.scale - window.innerHeight / 2}px` }}>
      <p>{isOver ? '' : isTemple ? (left === 1 ? 'And one more.' : 'Four gifts of the Temple. Two of them are yours.') : here.picks === 1 ? 'Turn over one card.' : left === 1 ? 'Turn over one more.' : here.picks === 3 ? 'The coin: all three are yours.' : `The blessing: turn over ${left} cards.`}{!isTemple && here.of > 1 && <small>{`Chest ${here.nth} of ${here.of}`}</small>}</p>
      <div className={here.cards.length > 3 ? 'is-four' : ''}>
        {here.cards.map((_, at) => {
          const taken = here.taken.find((one) => one.at === at);
          return (
            <button key={at} type="button" className={`rx-card ${taken ? 'is-turned' : ''} ${isOver && !taken ? 'is-burnt' : ''}`} style={{ '--i': at, '--to': at - (here.cards.length - 1) / 2 }} disabled={Boolean(taken) || isOver} aria-label={taken ? 'Your treasure' : `Card ${at + 1}, face down`} onClick={() => onCard(at)}>
              <span><img src={thing('card')} alt="" draggable="false" /><b className={taken ? `has-${Math.min(4, taken.loot.length)}` : ''}>{taken && (taken.loot.length ? <Found loot={taken.loot} after={null} /> : <em>Nothing</em>)}</b></span>
            </button>
          );
        })}
      </div>
      <nav>{onCoin && <Plaque color="gold" size={size} onClick={onCoin}>Use the Lucky Coin</Plaque>}{isRead && (isBetween ? <Plaque color={isTemple ? 'gold' : 'green'} size={size} autoFocus onClick={onNext}>{isTemple ? 'To the wheel' : 'Open the next chest'}</Plaque> : <Plaque color="green" size={size} autoFocus onClick={onLeave}>Go on</Plaque>)}</nav>
    </div>
  );
}

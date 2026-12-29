/** The trader, large, and what he offers: what he takes, an arrow, and what he gives. What a trade is worth is in data/traders.js. */

import { amount } from '../data/items.js';
import { TRADERS } from '../data/traders.js';
import { folkArt } from './art.js';
import { Carved, Panel, Plaque } from './kit/Kit.jsx';
import { useScreen } from './kit/screen.js';
import { ItemIcon } from './Parts.jsx';
import { Found } from './Show.jsx';

const levels = (n) => (Math.round(n * 10) / 10).toFixed(1);

function Stand({ who, children, isNew }) {
  const { isNarrow, isLow } = useScreen();
  const { name, art } = TRADERS[who];
  return (
    <div className={`tr-page is-${who}${isNew ? ' is-new' : ''}`}>
      <img src={folkArt(art)} alt="" className="tr-who" draggable="false" />
      <Panel className="tr-deal" role="group" aria-label={name}>
        <Carved as="h2" size={isLow ? 26 : isNarrow ? 32 : 46}>{name}</Carved>
        {children}
      </Panel>
    </div>
  );
}

const Side = ({ title, item, n }) => <span className="tr-side"><small>{title}</small><ItemIcon id={item} /><b>{amount(item, n)}</b></span>;

/** He has looked at what you carry. `open` is what can be answered. */
export function Offer({ run, open, choose, children }) {
  const { isNarrow, isLow } = useScreen();
  const { who, from, n, to, m, worth, gives } = run.ask.offer;
  const can = open.includes('trade');
  const size = isNarrow || isLow ? 22 : 28;
  return (
    <Stand who={who} isNew>
      <p>{TRADERS[who].says}</p>
      <div className="tr-swap"><Side title="You give" item={from} n={n} /><i aria-hidden="true" /><Side title="You get" item={to} n={m} /></div>
      <p className="tr-worth">{can ? `Yours is worth a Treasure of level ${levels(worth)}. His is worth one of level ${levels(gives)}.` : `You no longer have ${amount(from, n)}.`}</p>
      <nav className="cl-answers">{can && <Plaque color="green" size={size} className="is-main" autoFocus onClick={() => choose('trade')}>Trade</Plaque>}<Plaque color="slate" size={size} onClick={() => choose('leave')}>{can ? 'No, thank you' : 'Go on'}</Plaque>{children}</nav>
    </Stand>
  );
}

/** What came of it, or what he gives you for nothing. `children` is the button. */
export function Handed({ page, isNew, children }) {
  const { who, intro, lines, loot } = page;
  return (
    <Stand who={who} isNew={isNew}>
      <p>{intro}</p>
      <Found loot={loot} after={isNew ? 500 : 0} />
      {lines.map((line) => <p key={line} className="tr-worth">{line}</p>)}
      {children}
    </Stand>
  );
}

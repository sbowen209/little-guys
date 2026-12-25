/** The bar along the top of every page. Its tabs are real links (routes.js). On a phone they are icons with a word below. */

import FullScreenButton from '../../SquadBattler/ui/FullScreenButton.jsx';
import { SharedStatus } from '../../SquadBattler/ui/Shared.jsx';
import { useFullScreen } from '../../SquadBattler/ui/fullScreen.js';
import { smallArt } from '../../SquadBattler/ui/art.js';
import { assetUrl } from '../../utils/assets.js';
import { PAGES } from '../routes.js';

/** Page, name, and a shorter name for phones. */
const TABS = [['circuit', 'Wagering circuit', 'Circuit'], ['quick', 'Quick heat', 'Quick'], ['stable', 'Stable'], ['history', 'Race history', 'History']];

const ICONS = {
  circuit: 'M12 4c5.500 0 9 3 9 8s-3.500 8-9 8-9-3-9-8 3.500-8 9-8zM12 9c2.500 0 4 1 4 3s-1.500 3-4 3-4-1-4-3 1.500-3 4-3zM12 4v5',
  quick: 'M5 21V3M5 4h14l-3 4.500 3 4.500H5',
  stable: 'M4 20V10l8-6 8 6v10M9 20v-7h6v7M9 13l6 7M15 13l-6 7',
  history: 'M4 12a8 8 0 1 0 2.500-5.800M4 3.500V8h4.500M12 8v4.500l3 2',
};

/** `onGo(page)` runs even when you are already on that page, so a tab always takes you to its start. */
export default function RaceNav({ page, onGo, onLeave, cloudStatus, inCircuit }) {
  const { offered } = useFullScreen();
  const link = (to) => ({ href: PAGES[to], onClick: () => onGo(to), 'aria-current': to === page ? 'page' : undefined });
  return (
    <header className="sq-nav rc-nav">
      <a className="sq-nav__brand" {...link('home')} aria-label="Mount Racing home">
        <img src={assetUrl(smallArt('/images/mounts/Buoffolaunt_Gil.webp'))} alt="" />
        <span>Mount Racing</span>
      </a>
      <nav aria-label="Mount Racing">
        {TABS.map(([to, label, short = label]) => (
          <a key={to} {...link(to)}>
            <svg className="sq-nav__icon" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[to]} /></svg>
            <span className="sq-nav__long">{label}</span><span className="sq-nav__short">{short}</span>{to === 'circuit' && inCircuit && <b title="A circuit is under way">!</b>}
          </a>
        ))}
      </nav>
      <SharedStatus status={cloudStatus} />
      <button type="button" className="sq-nav__leave" onClick={onLeave}>All games</button>
      {offered && <FullScreenButton className="sq-nav__full" />}
    </header>
  );
}

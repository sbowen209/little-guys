/** The bar along the top of every page. Its tabs are real links (routes.js). On a phone they are icons with a word below. */

import { PAGES } from '../routes.js';
import { assetUrl } from '../../utils/assets.js';
import { smallArt } from './art.js';
import { useFullScreen } from './fullScreen.js';
import FullScreenButton from './FullScreenButton.jsx';
import { SharedStatus } from './Parts.jsx';

/** Page, name, and a shorter name for phones. */
const TABS = [['league', 'League'], ['fights', 'Single fights', 'Fights'], ['codex', 'Codex'], ['tiers', 'Tier list', 'Tiers'], ['units', 'Unit guide', 'Guide']];

const ICONS = {
  league: 'M4 5h16v6c0 5-3.5 8-8 10-4.5-2-8-5-8-10zM9 10.5l2.2 2.2L15.5 8.5',
  fights: 'M4 4l12 12M20 4L8 16M13.5 18.5l5-5M10.5 18.5l-5-5M17 17l3 3M7 17l-3 3',
  codex: 'M12 6.5C10 5 7 4.5 3.5 4.5v14c3.5 0 6.5.5 8.5 2 2-1.5 5-2 8.5-2v-14C17 4.5 14 5 12 6.5zM12 6.5v14',
  tiers: 'M4 20v-6h5v6M9.5 20V5h5v15M15 20V10h5v10M3 20h18',
  units: 'M12 11.5c2.6 0 5 2.4 5 5 0 2-1.5 3-3 2.6-1.3-.3-2.7-.3-4 0-1.5.4-3-.6-3-2.6 0-2.6 2.4-5 5-5zM5 9v1.5M9 5v1.8M15 5v1.8M19 9v1.5',
};

/** `onGo(page)` runs even when you are already on that page, so a tab always takes you to its start. */
export default function NavBar({ page, onGo, onLeave, cloudStatus, openMatches }) {
  const { offered } = useFullScreen();
  const link = (to) => ({ href: PAGES[to], onClick: () => onGo(to), 'aria-current': to === page ? 'page' : undefined });
  return (
    <header className="sq-nav">
      <a className="sq-nav__brand" {...link('home')} aria-label="Squad Battler home">
        <img src={assetUrl(smallArt('/images/pets/HellHound_Fluffy.webp'))} alt="" />
        <span>Squad Battler</span>
      </a>
      <nav aria-label="Squad Battler">
        {TABS.map(([to, label, short = label]) => (
          <a key={to} {...link(to)}>
            <svg className="sq-nav__icon" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[to]} /></svg>
            <span className="sq-nav__long">{label}</span><span className="sq-nav__short">{short}</span>{to === 'league' && openMatches > 0 && <b title={`${openMatches} league ${openMatches > 1 ? 'matches' : 'match'} in play`}>{openMatches}</b>}
          </a>
        ))}
      </nav>
      <SharedStatus status={cloudStatus} />
      <button type="button" className="sq-nav__leave" onClick={onLeave}>All games</button>
      {offered && <FullScreenButton className="sq-nav__full" />}
    </header>
  );
}

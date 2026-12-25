/** The bar along the top of every page. Its tabs are real links (routes.js). */

import { PAGES } from '../routes.js';
import { assetUrl } from '../../utils/assets.js';
import { SharedStatus } from './Parts.jsx';

/** Page, name, and a shorter name for phones. */
const TABS = [['league', 'League'], ['fights', 'Single fights', 'Fights'], ['codex', 'Codex'], ['tiers', 'Tier list', 'Tiers'], ['units', 'Unit guide', 'Guide']];

/** `onGo(page)` runs even when you are already on that page, so a tab always takes you to its start. */
export default function NavBar({ page, onGo, onLeave, cloudStatus, openMatches }) {
  const link = (to) => ({ href: PAGES[to], onClick: () => onGo(to), 'aria-current': to === page ? 'page' : undefined });
  return (
    <header className="sq-nav">
      <a className="sq-nav__brand" {...link('home')} aria-label="Squad Battler home">
        <img src={assetUrl('/images/pets/HellHound_Fluffy.webp')} alt="" />
        <span>Squad Battler</span>
      </a>
      <nav aria-label="Squad Battler">
        {TABS.map(([to, label, short = label]) => (
          <a key={to} {...link(to)}>
            <span className="sq-nav__long">{label}</span><span className="sq-nav__short">{short}</span>{to === 'league' && openMatches > 0 && <b title={`${openMatches} league ${openMatches > 1 ? 'matches' : 'match'} in play`}>{openMatches}</b>}
          </a>
        ))}
      </nav>
      <SharedStatus status={cloudStatus} />
      <button type="button" onClick={onLeave}>All games</button>
    </header>
  );
}

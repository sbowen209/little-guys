/** The bar along the top of every page. Its tabs are the pages in routes.js. */

import { PAGES } from '../routes.js';
import TopNav from './TopNav.jsx';

/** Page, name, and a shorter name for phones. The tier list and the unit guide are next to these, in what all games share (src/Front/Bar.jsx). */
const TABS = [['league', 'League'], ['fights', 'Single fights', 'Fights'], ['build', 'Free battle', 'Free'], ['codex', 'Saved fights', 'Saved'], ['rules', 'Rules']];

const ICONS = {
  codex: 'M12 6.5C10 5 7 4.5 3.5 4.5v14c3.5 0 6.5.5 8.5 2 2-1.5 5-2 8.5-2v-14C17 4.5 14 5 12 6.5zM12 6.5v14',
  league: 'M4 5h16v6c0 5-3.5 8-8 10-4.5-2-8-5-8-10zM9 10.5l2.2 2.2L15.5 8.5',
  fights: 'M4 4l12 12M20 4L8 16M13.5 18.5l5-5M10.5 18.5l-5-5M17 17l3 3M7 17l-3 3',
  build: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM17 14v6M14 17h6',
  rules: 'M6 3h9l4 4v14H6zM14.500 3v4.500H19M9 12h7M9 15.500h7M9 8.500h2.500',
};

export default function NavBar({ page, onGo, cloudStatus, openMatches }) {
  const tabs = TABS.map(([to, label, short]) => ({
    page: to, href: PAGES[to], label, short, icon: ICONS[to],
    ...(to === 'league' && { badge: openMatches, hint: `${openMatches} league ${openMatches > 1 ? 'matches' : 'match'} in play` }),
  }));
  return <TopNav game={{ name: 'Pet Battling', href: PAGES.home }} tabs={tabs} page={page} onGo={onGo} cloudStatus={cloudStatus} />;
}

/**
 * The bar along the top of a game's pages: the tree home, the game and its own pages, and what belongs to all games (src/Front/Bar.jsx). Its tabs are real
 * links. On a phone they have a row of their own, as icons with a word below.
 */

import { LETTERS, Shared, Tree } from '../../Front/Bar.jsx';
import { useFullScreen } from './fullScreen.js';
import FullScreenButton from './FullScreenButton.jsx';
import { SharedStatus } from './Basics.jsx';
import { plainClick } from './plainClick.js';

/**
 *   game      { name, href }, which leads to its home page
 *   tabs      [{ page, href, label, short, icon, badge, hint }]. `short` is for phones, `icon` a path on a 24 by 24 field
 *   now       which of the places for all games this page is a part of, if any: 'codex' or 'records'
 *   onGo(page) runs even when you are already on that page, so a tab always takes you to its start
 */
export default function TopNav({ game, tabs, page, now, onGo, cloudStatus, className = '' }) {
  const { offered } = useFullScreen();
  const link = (to, href) => ({ href, onClick: plainClick(() => onGo(to)), 'aria-current': to === page ? 'page' : undefined });
  return (
    <header className={`sq-nav ${className}`}>
      <link rel="stylesheet" href={LETTERS} />
      <Tree />
      <a className="sq-nav__brand" {...link('home', game.href)}>{game.name}</a>
      <nav className="sq-nav__tabs" aria-label={game.name}>
        {tabs.map(({ page: to, href, label, short = label, icon, badge, hint }) => (
          <a key={to} {...link(to, href)}>
            <svg className="sq-nav__icon" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icon} /></svg>
            <span className="sq-nav__long">{label}</span><span className="sq-nav__short">{short}</span>{badge > 0 && <b title={hint}>{badge}</b>}
          </a>
        ))}
        {offered && <FullScreenButton className="sq-nav__full" />}
      </nav>
      <SharedStatus status={cloudStatus} />
      <Shared now={now} />
    </header>
  );
}

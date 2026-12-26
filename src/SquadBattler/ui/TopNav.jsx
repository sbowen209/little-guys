/** The bar along the top of a game's pages. Its tabs are real links. On a phone they are icons with a word below. */

import { useFullScreen } from './fullScreen.js';
import FullScreenButton from './FullScreenButton.jsx';
import { SharedStatus } from './Basics.jsx';
import { plainClick } from './plainClick.js';

/**
 *   game      { name, picture, href }, which leads to its home page
 *   tabs      [{ page, href, label, short, icon, badge, hint }]. `short` is for phones, `icon` a path on a 24 by 24 field
 *   onGo(page) runs even when you are already on that page, so a tab always takes you to its start
 */
export default function TopNav({ game, tabs, page, onGo, onLeave, cloudStatus, className = '' }) {
  const { offered } = useFullScreen();
  const link = (to, href) => ({ href, onClick: plainClick(() => onGo(to)), 'aria-current': to === page ? 'page' : undefined });
  return (
    <header className={`sq-nav ${className}`}>
      <a className="sq-nav__brand" {...link('home', game.href)} aria-label={`${game.name} home`}>
        <img src={game.picture} alt="" />
        <span>{game.name}</span>
      </a>
      <nav aria-label={game.name}>
        {tabs.map(({ page: to, href, label, short = label, icon, badge, hint }) => (
          <a key={to} {...link(to, href)}>
            <svg className="sq-nav__icon" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icon} /></svg>
            <span className="sq-nav__long">{label}</span><span className="sq-nav__short">{short}</span>{badge > 0 && <b title={hint}>{badge}</b>}
          </a>
        ))}
      </nav>
      <SharedStatus status={cloudStatus} />
      <button type="button" className="sq-nav__leave" onClick={onLeave}>All games</button>
      {offered && <FullScreenButton className="sq-nav__full" />}
    </header>
  );
}

/**
 * Under the whole game. If a page breaks, this shows instead of nothing at all. A run in progress would break it again after every
 * refresh, so it can be let go: the book, with all levels and everything brought home, stays. It uses as little of the kit as it can,
 * because the kit may be what broke.
 */

import { Component } from 'react';
import { HEROES } from '../data/heroes.js';
import { loadRun, storeRun } from '../save/device.js';

export default class Net extends Component {
  state = { broken: false, turn: 0 };

  static getDerivedStateFromError() { return { broken: true }; }

  /** Everything from the start, with what is stored. */
  again = () => this.setState(({ turn }) => ({ broken: false, turn: turn + 1 }));

  letGo = () => { storeRun(null); this.again(); };

  render() {
    const { onBack, children } = this.props;
    const { broken, turn } = this.state;
    if (!broken) return <div key={turn}>{children}</div>;
    const run = loadRun();
    const name = run && !run.end ? HEROES[run.hero].name : null;
    return (
      <main className="av-root nt-page" role="alert">
        <div className="kt-panel">
          <h1>Lost in the mist</h1>
          <p>{name ? `Something in this climb is broken, and ${name} cannot go on.` : 'Something is broken here.'}</p>
          <p>Levels and everything brought home are safe.{name ? ` Try again first. If this comes back, let the climb go: ${name} may start a new one.` : ''}</p>
          <nav>
            {onBack && <button type="button" className="kt-plaque is-slate" onClick={onBack}>Menu</button>}
            {run && <button type="button" className="kt-plaque is-brown" onClick={this.letGo}>Let this climb go</button>}
            <button type="button" className="kt-plaque is-red" onClick={this.again}>Try again</button>
          </nav>
        </div>
      </main>
    );
  }
}

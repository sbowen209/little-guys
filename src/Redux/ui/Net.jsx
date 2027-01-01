/**
 * Under the whole game: if a page breaks, this shows instead of nothing. A run that would break it again can be let go (`onLetGo`). Everything brought home stays, and so does the
 * Swamp that is online.
 */
import { Component } from 'react';

export default class Net extends Component {
  state = { broken: null, turn: 0 };

  static getDerivedStateFromError(error) { return { broken: error }; }

  again = () => this.setState(({ turn }) => ({ broken: null, turn: turn + 1 }));

  render() {
    const { broken, turn } = this.state;
    if (!broken) return <div key={turn}>{this.props.children}</div>;
    return (
      <main className="av-root nt-page" role="alert">
        <div className="kt-panel">
          <h1>Lost in the mist</h1>
          <p>Something broke here. This is a beta, so please pass on what you did last, and this line:</p>
          <p><code>{String(broken.message ?? broken)}</code></p>
          <nav>
            <button type="button" className="kt-plaque is-brown" onClick={() => { this.props.onLetGo(); this.again(); }}>{this.props.isShared ? 'Let this run go, for everybody' : 'Let this run go'}</button>
            <button type="button" className="kt-plaque is-red" onClick={this.again}>Try again</button>
          </nav>
        </div>
      </main>
    );
  }
}

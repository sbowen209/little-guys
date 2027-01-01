/**
 * Under everything, so that nobody ever looks at a black page (the owner, 1 January 2027). A page that was open while a new version went online can ask for a part
 * of the game that has another name by now: then it loads itself again, once. Whatever else breaks is said, with the way out.
 */
import { Component } from 'react';
import { Page } from './Page.jsx';
import { isMissingPart, mayReload } from './parts.js';

export default class Catch extends Component {
  state = { broken: null, isReloading: false };

  static getDerivedStateFromError(error) { return { broken: error }; }

  componentDidCatch(error) {
    if (!isMissingPart(error) || !mayReload(Date.now())) return;
    this.setState({ isReloading: true });
    window.location.reload();
  }

  render() {
    const { broken, isReloading } = this.state;
    if (!broken) return this.props.children;
    if (isReloading) return <div className="arriving" role="status">Dark Stalkers</div>;
    const isPart = isMissingPart(broken);
    return (
      <Page title={isPart ? 'Something is missing' : 'Something broke'}>
        <p role="alert">{isPart ? 'A part of the game did not arrive. Look whether you are online, and load the page again.' : 'This page stopped with a mistake of its own. Your saves are as they were.'}</p>
        <nav>
          <button type="button" className="is-main" autoFocus onClick={() => window.location.reload()}>Load it again</button>
          <button type="button" onClick={() => { window.location.hash = ''; window.location.reload(); }}>To the front page</button>
        </nav>
        {!isPart && <p className="is-note">If it happens again, pass this on: <code>{String(broken?.message ?? broken).slice(0, 300)}</code></p>}
      </Page>
    );
  }
}

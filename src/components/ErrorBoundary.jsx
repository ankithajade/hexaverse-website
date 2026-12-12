import { Component } from 'react';

/** Catches render errors so one broken section never blanks the whole site. */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('Render error:', error, info);
  }

  render() {
    if (!this.state.error) return this.props.children;
    const isChunkError = /Loading chunk|dynamically imported module|Failed to fetch/i.test(String(this.state.error?.message));
    return (
      <div className="crash container container--narrow" role="alert">
        <p className="path-label"><span className="path-label__prefix">&gt;_</span>process exited with code 1</p>
        <h1>{isChunkError ? 'The site was just updated.' : 'Something broke on this page.'}</h1>
        <p className="lead">
          {isChunkError
            ? 'A newer version of the site is live. Reload to get it.'
            : 'It’s not you, it’s us. Reload the page, or head back home. If it keeps happening, let us know through the contact page.'}
        </p>
        <div className="cluster" style={{ marginTop: 24 }}>
          <button type="button" className="btn btn--primary" onClick={() => window.location.reload()}>Reload page</button>
          <a className="btn btn--ghost" href="/">Go home</a>
        </div>
      </div>
    );
  }
}

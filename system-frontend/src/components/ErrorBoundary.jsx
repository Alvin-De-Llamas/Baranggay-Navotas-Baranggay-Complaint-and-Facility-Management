import { Component } from "react";

export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="crash">
        <div className="crash-card">
          <div className="crash-ic">⚠️</div>
          <h1>Something went wrong</h1>
          <p>The page ran into an unexpected problem. Reloading usually fixes it.</p>
          <button className="crash-btn" onClick={() => window.location.reload()}>Reload page</button>
          {import.meta.env.DEV && (
            <details>
              <summary>Error details (dev only)</summary>
              <pre>{String(this.state.error.stack || this.state.error)}</pre>
            </details>
          )}
        </div>
      </div>
    );
  }
}
import React from "react";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || "Something went wrong." };
  }

  componentDidCatch(error, info) {
    console.error("[ErrorBoundary]", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="portal-shell">
          <div className="tricolor-strip" aria-hidden="true">
            <span className="band-saffron" />
            <span className="band-white" />
            <span className="band-green" />
          </div>
          <main className="portal-main">
            <div className="portal-container" style={{ maxWidth: 520, textAlign: "center" }}>
              <div className="panel" style={{ borderTop: "4px solid var(--danger)" }}>
                <h1 style={{ fontSize: "1.4rem", margin: "0 0 8px", color: "var(--danger-text)" }}>
                  Something went wrong
                </h1>
                <p className="muted-sm" style={{ marginBottom: 18 }}>{this.state.message}</p>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ width: "auto" }}
                  onClick={() => window.location.reload()}
                >
                  Reload Page
                </button>
              </div>
            </div>
          </main>
        </div>
      );
    }
    return this.props.children;
  }
}

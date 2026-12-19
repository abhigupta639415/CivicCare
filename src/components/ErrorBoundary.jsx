import React from "react";
import { AlertCircle } from "lucide-react";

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
          <main className="portal-main">
            <div className="portal-container" style={{ maxWidth: 520, textAlign: "center" }}>
              <div className="panel">
                <div className="empty-icon-wrap danger" aria-hidden="true">
                  <AlertCircle size={24} strokeWidth={1.75} />
                </div>
                <h1 style={{ fontSize: "1.5rem", margin: "0 0 8px", color: "var(--text)" }}>
                  Something went wrong
                </h1>
                <p className="muted-sm" style={{ marginBottom: 20 }}>{this.state.message}</p>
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

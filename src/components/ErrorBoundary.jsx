import React from "react";
import { TriangleAlert } from "lucide-react";
import i18n from "../i18n";

export default class ErrorBoundary extends React.Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("[ErrorBoundary]", error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <main className="wrap lost">
        <TriangleAlert size={44} strokeWidth={1.5} aria-hidden="true" />
        <h1>{i18n.t("crash.title")}</h1>
        <p>{i18n.t("crash.text")}</p>
        <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
          {i18n.t("crash.reload")}
        </button>
      </main>
    );
  }
}

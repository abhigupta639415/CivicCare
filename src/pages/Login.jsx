import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../context/AuthContext";
import { USE_MOCK, getPublicIssues } from "../api";
import { getRoleHome } from "../utils/roles";
import AppShell from "../components/AppShell";
import FormField from "../components/FormField";

const SHOW_DEMO = import.meta.env.VITE_SHOW_DEMO === "true";
const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/+$/, "");

// Emails only — demo passwords are configured in server seed script (never in client code).
const DEMO_ACCOUNTS = [
  { roleKey: "roles.citizen", email: "citizen@civiccare.com" },
  { roleKey: "roles.municipal", email: "municipal@civiccare.com" },
  { roleKey: "roles.electrician", email: "electrician@civiccare.com" },
  { roleKey: "roles.fieldworker", email: "fieldworker@civiccare.com" },
];

export default function Login() {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [publicStats, setPublicStats] = useState(null);

  const { login, signup } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();

  // Wake free-tier backend silently on mount (non-blocking).
  useEffect(() => {
    if (USE_MOCK) return;
    let done = false;
    const slowTimer = setTimeout(() => {
      if (!done) setConnecting(true);
    }, 1800);

    fetch(`${API_BASE}/health`)
      .catch(() => {})
      .finally(() => {
        done = true;
        clearTimeout(slowTimer);
        setConnecting(false);
      });

    return () => {
      done = true;
      clearTimeout(slowTimer);
    };
  }, []);

  // Load real public stats if available; hide stat tiles otherwise.
  useEffect(() => {
    let active = true;
    getPublicIssues()
      .then((list) => {
        if (!active || !Array.isArray(list) || list.length === 0) return;
        const reported = list.length;
        const resolvedList = list.filter((i) => i.status === "Resolved");
        const resolved = resolvedList.length;
        const avgHours = resolvedList.length
          ? Math.round(
              resolvedList.reduce((sum, i) => {
                const end = i.resolutionProof?.resolvedAt || i.updatedAt || i.createdAt;
                return sum + Math.max(0, new Date(end) - new Date(i.createdAt)) / 3600000;
              }, 0) / resolvedList.length
            )
          : null;
        setPublicStats({ reported, resolved, avgHours });
      })
      .catch(() => {
        // Keep tiles hidden if API is unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
    if (fieldErrors[field]) setFieldErrors((fe) => ({ ...fe, [field]: "" }));
  }

  function validate() {
    const errs = {};
    if (mode === "signup" && form.name.trim().length < 2) {
      errs.name = "Please enter your full name (at least 2 characters).";
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errs.email = "Please enter a valid email address.";
    }
    if (!form.password || (mode === "signup" && form.password.length < 6)) {
      errs.password =
        mode === "signup"
          ? "Password must be at least 6 characters."
          : "Please enter your password.";
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!validate()) return;
    setLoading(true);
    try {
      const user =
        mode === "login"
          ? await login(form.email.trim(), form.password)
          : await signup({ name: form.name.trim(), email: form.email.trim(), password: form.password });
      navigate(getRoleHome(user.role));
    } catch (err) {
      setError(err.message || "Unable to sign in. Please verify your credentials and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppShell>
      <div className="auth-grid">
        {/* Left: Official Mission Panel */}
        <section className="mission-panel" aria-labelledby="mission-heading">
          <h1 id="mission-heading">{t("missionTitle")}</h1>
          <p className="muted-sm" style={{ fontSize: "0.95rem", marginBottom: "1rem" }}>
            {t("tagline")}
          </p>
          <ul className="mission-list">
            <li>{t("missionBenefit1")}</li>
            <li>{t("missionBenefit2")}</li>
            <li>{t("missionBenefit3")}</li>
          </ul>

          {publicStats && (
            <div className="mission-stats" aria-label="Portal statistics">
              <div className="mission-stat">
                <div className="ms-val">{publicStats.reported}</div>
                <div className="ms-label">{t("statReported")}</div>
              </div>
              <div className="mission-stat">
                <div className="ms-val">{publicStats.resolved}</div>
                <div className="ms-label">{t("statResolved")}</div>
              </div>
              {publicStats.avgHours !== null && (
                <div className="mission-stat">
                  <div className="ms-val">{t("hoursUnit", { count: publicStats.avgHours })}</div>
                  <div className="ms-label">{t("statAvgTime")}</div>
                </div>
              )}
            </div>
          )}

          <Link to="/map" className="btn btn-outline btn-sm">
            <span aria-hidden="true">⌖</span> {t("exploreMap")}
          </Link>
        </section>

        {/* Right: Sign In / Sign Up Form Card */}
        <section className="auth-card" aria-labelledby="auth-form-heading">
          <h2 id="auth-form-heading">
            {mode === "login" ? t("signIn") : t("createAccount")}
          </h2>
          <p className="subtitle">
            {mode === "login" ? t("signInSubtitle") : t("signUpSubtitle")}
          </p>

          {connecting && (
            <div className="server-status" role="status" aria-live="polite">
              {t("connectingServer")}
            </div>
          )}

          {error && (
            <div className="error-banner" role="alert" aria-live="assertive">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            {mode === "signup" && (
              <FormField id="auth-name" label={t("fullName")} required error={fieldErrors.name}>
                <input
                  id="auth-name"
                  type="text"
                  autoComplete="name"
                  required
                  value={form.name}
                  onChange={(e) => update("name", e.target.value)}
                />
              </FormField>
            )}

            <FormField id="auth-email" label={t("email")} required error={fieldErrors.email}>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                required
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
              />
            </FormField>

            <FormField id="auth-password" label={t("password")} required error={fieldErrors.password}>
              <div className="password-input-wrap">
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  required
                  value={form.password}
                  onChange={(e) => update("password", e.target.value)}
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? t("hidePassword") : t("showPassword")}
                  aria-pressed={showPassword}
                >
                  {showPassword ? t("hidePasswordShort") : t("showPasswordShort")}
                </button>
              </div>
            </FormField>

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? t("pleaseWait") : mode === "login" ? t("signIn") : t("createAccount")}
            </button>
          </form>

          <p className="toggle-link">
            {mode === "login" ? (
              <>
                {t("noAccount")}{" "}
                <button
                  type="button"
                  className="link-inline"
                  onClick={() => { setMode("signup"); setError(""); setFieldErrors({}); }}
                >
                  {t("signUp")}
                </button>
              </>
            ) : (
              <>
                {t("haveAccount")}{" "}
                <button
                  type="button"
                  className="link-inline"
                  onClick={() => { setMode("login"); setError(""); setFieldErrors({}); }}
                >
                  {t("signIn")}
                </button>
              </>
            )}
          </p>

          {mode === "login" && SHOW_DEMO && (
            <div className="demo-accounts">
              <strong style={{ display: "block", marginBottom: 4, color: "var(--text)" }}>
                {t("demoAccessTitle")}
              </strong>
              <p style={{ margin: "0 0 6px" }}>{t("demoAccessNote")}</p>
              {DEMO_ACCOUNTS.map((d) => (
                <div className="row" key={d.email}>
                  <span>{t(d.roleKey)}</span>
                  <b>{d.email}</b>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}

import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Camera,
  CheckCircle2,
  Eye,
  EyeOff,
  Map as MapIcon,
  Route,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { USE_MOCK, getPublicIssues } from "../api";
import { getRoleHome } from "../utils/roles";
import AppShell from "../components/AppShell";
import BrandMark from "../components/BrandMark";
import FormField from "../components/FormField";

const SHOW_DEMO = import.meta.env.VITE_SHOW_DEMO === "true";
const DEMO_PASSWORD = import.meta.env.VITE_DEMO_PASSWORD || "";
const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/+$/, "");

// The common password is shown and filled in only when VITE_DEMO_PASSWORD is set.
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

  // Load real public stats if available; hide stat badge otherwise.
  useEffect(() => {
    let active = true;
    getPublicIssues()
      .then((list) => {
        if (!active || !Array.isArray(list) || list.length === 0) return;
        const reported = list.length;
        const resolved = list.filter((i) => i.status === "Resolved").length;
        setPublicStats({ reported, resolved });
      })
      .catch(() => {});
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
      <div className="auth-split">
        {/* Left: Calm Deep-Teal Hero Panel */}
        <section className="auth-hero" aria-labelledby="mission-heading">
          <div className="auth-hero-brand">
            <BrandMark size={36} inverted />
            <span>{t("appName")}</span>
          </div>

          {publicStats && (
            <div className="hero-accent-badge">
              {publicStats.reported} {t("statReported")} · {publicStats.resolved} {t("statResolved")}
            </div>
          )}

          <h1 id="mission-heading" className="auth-hero-title">
            {t("missionTitle")}
          </h1>

          <ul className="auth-feature-list">
            <li>
              <Camera size={20} strokeWidth={1.75} aria-hidden="true" className="feat-icon" />
              <span>{t("missionBenefit1")}</span>
            </li>
            <li>
              <Route size={20} strokeWidth={1.75} aria-hidden="true" className="feat-icon" />
              <span>{t("missionBenefit2")}</span>
            </li>
            <li>
              <CheckCircle2 size={20} strokeWidth={1.75} aria-hidden="true" className="feat-icon" />
              <span>{t("missionBenefit3")}</span>
            </li>
          </ul>

          <div>
            <Link to="/map" className="btn btn-hero-outline">
              <MapIcon size={18} strokeWidth={1.75} aria-hidden="true" />
              <span>{t("exploreMap")}</span>
            </Link>
          </div>
        </section>

        {/* Right: Centered Form Card (max-width 420px) */}
        <section className="auth-form-pane" aria-labelledby="auth-form-heading">
          <div className="auth-card">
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
                <AlertCircle size={18} strokeWidth={1.75} aria-hidden="true" />
                <span>{error}</span>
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
                    {showPassword ? (
                      <EyeOff size={16} strokeWidth={1.75} aria-hidden="true" />
                    ) : (
                      <Eye size={16} strokeWidth={1.75} aria-hidden="true" />
                    )}
                    <span>{showPassword ? t("hidePasswordShort") : t("showPasswordShort")}</span>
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
                {DEMO_PASSWORD && (
                  <div className="row" style={{ marginBottom: 6, paddingBottom: 6, borderBottom: "1px solid var(--border)" }}>
                    <span>{t("demoCommonPassword")}</span>
                    <code>{DEMO_PASSWORD}</code>
                  </div>
                )}
                {DEMO_ACCOUNTS.map((d) => (
                  <div className="row" key={d.email}>
                    <span>{t(d.roleKey)}</span>
                    <button
                      type="button"
                      className="link-inline"
                      style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-12)" }}
                      onClick={() => {
                        setForm((f) => ({ ...f, email: d.email, password: DEMO_PASSWORD }));
                        setFieldErrors({});
                        setError("");
                      }}
                    >
                      {d.email}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </AppShell>
  );
}

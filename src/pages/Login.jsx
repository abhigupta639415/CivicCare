import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../context/AuthContext";
import { getRoleHome } from "../utils/roles";
import LanguageSwitcher from "../components/LanguageSwitcher";

const SHOW_DEMO = import.meta.env.VITE_SHOW_DEMO === "true";

// Emails only — demo passwords are configured in server seed script (never in client code).
const DEMO_ACCOUNTS = [
  { role: "Citizen", email: "citizen@civiccare.com" },
  { role: "Municipal Admin", email: "municipal@civiccare.com" },
  { role: "Electrician", email: "electrician@civiccare.com" },
  { role: "Field Worker", email: "fieldworker@civiccare.com" },
];

export default function Login() {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, signup } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = mode === "login" ? await login(form.email, form.password) : await signup(form);
      navigate(getRoleHome(user.role));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
          <div className="auth-logo">
            <span className="dot" />
            <h1>{t("appName")}</h1>
          </div>
          <LanguageSwitcher />
        </div>
        <p className="subtitle">
          {mode === "login" ? t("signInSubtitle") : t("signUpSubtitle")}
        </p>

        {error && <div className="error-banner" role="alert">{error}</div>}

        <form onSubmit={handleSubmit}>
          {mode === "signup" && (
            <div className="field">
              <label htmlFor="auth-name">{t("fullName")}</label>
              <input id="auth-name" required value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="Your name" />
            </div>
          )}
          <div className="field">
            <label htmlFor="auth-email">{t("email")}</label>
            <input
              id="auth-email"
              required
              type="email"
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
              placeholder="you@example.com"
            />
          </div>
          <div className="field">
            <label htmlFor="auth-password">{t("password")}</label>
            <input
              id="auth-password"
              required
              type="password"
              value={form.password}
              onChange={(e) => update("password", e.target.value)}
              placeholder="••••••"
            />
          </div>
          <button className="btn btn-primary" disabled={loading}>
            {loading ? t("pleaseWait") : mode === "login" ? t("signIn") : t("createAccount")}
          </button>
        </form>

        <p className="toggle-link">
          {mode === "login" ? (
            <>{t("noAccount")} <span role="button" tabIndex={0} onClick={() => { setMode("signup"); setError(""); }} onKeyDown={(e) => { if (e.key === "Enter") { setMode("signup"); setError(""); } }}>{t("signUp")}</span></>
          ) : (
            <>{t("haveAccount")} <span role="button" tabIndex={0} onClick={() => { setMode("login"); setError(""); }} onKeyDown={(e) => { if (e.key === "Enter") { setMode("login"); setError(""); } }}>{t("signIn")}</span></>
          )}
        </p>

        <p className="toggle-link" style={{ marginTop: 10 }}>
          <Link to="/map" style={{ color: "var(--primary)", fontWeight: 600 }}>🗺️ {t("exploreMap")}</Link>
        </p>

        {mode === "login" && SHOW_DEMO && (
          <div className="demo-accounts">
            <p style={{ marginBottom: 8, fontWeight: 600, color: "#374151" }}>
              Demo accounts (use password configured in seed script)
            </p>
            {DEMO_ACCOUNTS.map((d) => (
              <div className="row" key={d.email}>
                <span>{d.role}</span>
                <b>{d.email}</b>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { AlertCircle, Eye, EyeOff, Map as MapIcon } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { USE_MOCK, getPublicIssues } from "../api";
import { getRoleHome } from "../utils/roles";
import FilterTabs from "../components/FilterTabs";
import Journey from "../components/Journey";
import Street from "../components/street/Street";
import { useDocumentTitle } from "../components/Page";
import { useIsSlow } from "../components/States";

const SHOW_DEMO = import.meta.env.VITE_SHOW_DEMO === "true";
const DEMO_PASSWORD = import.meta.env.VITE_DEMO_PASSWORD || "";
const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/+$/, "");

// The common password is shown and filled in only when VITE_DEMO_PASSWORD is set.
const DEMO_ACCOUNTS = [
  { role: "citizen", email: "citizen@civiccare.com" },
  { role: "municipal", email: "municipal@civiccare.com" },
  { role: "electrician", email: "electrician@civiccare.com" },
  { role: "fieldworker", email: "fieldworker@civiccare.com" },
];

function Field({ id, label, error, children }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children}
      {error && (
        <span className="field__error" id={`${id}-error`} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

function SignIn() {
  const { t } = useTranslation();
  const { login, signup } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [failure, setFailure] = useState("");
  const [isPasswordShown, setIsPasswordShown] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const isSlow = useIsSlow(isBusy);
  const isNew = mode === "signup";

  const field = (name) => ({
    id: `auth-${name}`,
    name,
    className: "input",
    value: form[name],
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `auth-${name}-error` : undefined,
    onChange: (event) => {
      setForm((now) => ({ ...now, [name]: event.target.value }));
      setErrors((now) => ({ ...now, [name]: "" }));
    },
  });

  function change(next) {
    setMode(next);
    setErrors({});
    setFailure("");
  }

  function findErrors() {
    const found = {};
    if (isNew && form.name.trim().length < 2) found.name = t("auth.nameError");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) found.email = t("auth.emailError");
    if (!form.password) found.password = t("auth.passwordMissing");
    else if (isNew && form.password.length < 6) found.password = t("auth.passwordShort");
    return found;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFailure("");
    const found = findErrors();
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      document.getElementById(`auth-${first}`)?.focus();
      return;
    }
    setIsBusy(true);
    try {
      const email = form.email.trim();
      const user = isNew
        ? await signup({ name: form.name.trim(), email, password: form.password })
        : await login(email, form.password);
      navigate(getRoleHome(user.role), { replace: true });
    } catch (err) {
      setFailure(err.message || t("auth.failed"));
      setIsBusy(false);
    }
  }

  return (
    <section className="sign-in" aria-label={t("signIn")}>
      <FilterTabs
        label={t("auth.choose")}
        value={mode}
        onChange={change}
        options={[
          { value: "login", label: t("signIn") },
          { value: "signup", label: t("createAccount") },
        ]}
      />
      <form onSubmit={handleSubmit} noValidate>
        <AnimatePresence initial={false}>
          {isNew && (
            <m.div
              key="name"
              className="sign-in__name"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
            >
              <Field id="auth-name" label={t("fullName")} error={errors.name}>
                <input type="text" autoComplete="name" {...field("name")} />
              </Field>
            </m.div>
          )}
        </AnimatePresence>
        <Field id="auth-email" label={t("email")} error={errors.email}>
          <input type="email" autoComplete="email" {...field("email")} />
        </Field>
        <Field id="auth-password" label={t("password")} error={errors.password}>
          <span className="input-wrap">
            <input
              type={isPasswordShown ? "text" : "password"}
              autoComplete={isNew ? "new-password" : "current-password"}
              {...field("password")}
            />
            <button
              type="button"
              className="input-wrap__btn"
              aria-label={t(isPasswordShown ? "hidePassword" : "showPassword")}
              aria-pressed={isPasswordShown}
              onClick={() => setIsPasswordShown((now) => !now)}
            >
              {isPasswordShown ? <EyeOff size={19} aria-hidden="true" /> : <Eye size={19} aria-hidden="true" />}
            </button>
          </span>
        </Field>
        {failure && (
          <p className="banner banner--danger" role="alert">
            <AlertCircle size={18} strokeWidth={2} aria-hidden="true" />
            <span>{failure}</span>
          </p>
        )}
        <button type="submit" className="btn btn-primary btn-wide" disabled={isBusy}>
          {t(isBusy ? "pleaseWait" : isNew ? "createAccount" : "signIn")}
        </button>
        <p className="field__hint" role="status">
          {isSlow ? `${t("loading.wakingTitle")} ${t("loading.wakingText")}` : ""}
        </p>
      </form>

      {SHOW_DEMO && !isNew && (
        <div className="demo">
          <p>
            <strong>{t("demo.title")}</strong> {t("demo.text")}
          </p>
          <div className="demo__roles">
            {DEMO_ACCOUNTS.map(({ role, email }) => (
              <button
                key={role}
                type="button"
                aria-pressed={form.email === email}
                onClick={() => {
                  setForm((now) => ({ ...now, email, password: DEMO_PASSWORD }));
                  setErrors({});
                  setFailure("");
                }}
              >
                {t(`roles.${role}`)}
              </button>
            ))}
          </div>
          {DEMO_PASSWORD && (
            <p className="small">
              {t("demo.password")} <code>{DEMO_PASSWORD}</code>
            </p>
          )}
        </div>
      )}
    </section>
  );
}

/** Reports on the public map right now. Shows nothing until the server has really said so. */
function LiveCount() {
  const { t } = useTranslation();
  const [counts, setCounts] = useState(null);

  useEffect(() => {
    let isHere = true;
    getPublicIssues()
      .then((list) => {
        if (isHere && list?.length) {
          setCounts({ total: list.length, fixed: list.filter((issue) => issue.status === "Resolved").length });
        }
      })
      .catch(() => {});
    return () => {
      isHere = false;
    };
  }, []);

  return (
    <p className="hero__live" role="status">
      {counts && t("hero.live", { count: counts.total, fixed: counts.fixed })}
    </p>
  );
}

export default function Login() {
  const { t } = useTranslation();
  useDocumentTitle(t("signIn"));

  // The free server falls asleep. Knock early, so it is awake by the time someone signs in.
  useEffect(() => {
    if (!USE_MOCK) fetch(`${API_BASE}/health`).catch(() => {});
  }, []);

  return (
    <>
      <div className="hero">
        <div className="wrap hero__wrap">
          <div className="hero__text">
            <h1>{t("hero.title")}</h1>
            <p>{t("hero.text")}</p>
            <div className="hero__links">
              <Link to="/map" className="btn btn-outline">
                <MapIcon size={18} strokeWidth={2} aria-hidden="true" />
                {t("exploreMap")}
              </Link>
              <LiveCount />
            </div>
          </div>
          <SignIn />
        </div>
        <div className="hero__street">
          <Street />
        </div>
      </div>

      <section className="wrap way" aria-labelledby="way-title">
        <h2 id="way-title">{t("way.title")}</h2>
        <Journey
          notes={{
            reported: t("way.reported"),
            assigned: t("way.assigned"),
            fixed: t("way.fixed"),
            confirmed: t("way.confirmed"),
          }}
        />
      </section>
    </>
  );
}

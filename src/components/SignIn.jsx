import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { AlertCircle, Check, Eye, EyeOff, Info } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getRoleHome } from "../utils/roles";
import { flash, prefersReducedMotion } from "../utils/transitions";
import FilterTabs from "./FilterTabs";
import { useIsSlow } from "./States";

const SHOW_DEMO = import.meta.env.VITE_SHOW_DEMO === "true";
const DEMO_PASSWORD = import.meta.env.VITE_DEMO_PASSWORD || "";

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

/** Sign in or create an account. A visitor who asked for a page behind it is taken there afterwards. */
export default function SignIn() {
  const { t } = useTranslation();
  const { login, signup } = useAuth();
  const navigate = useNavigate();
  const { state, key } = useLocation();
  const next = state?.next;
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [failure, setFailure] = useState("");
  const [isPasswordShown, setIsPasswordShown] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [isWelcome, setIsWelcome] = useState(false);
  const isSlow = useIsSlow(isBusy && !isWelcome);
  const isNew = mode === "signup";

  // "Lodge a complaint" leads here first: show where to go on.
  useEffect(() => {
    if (!next) return undefined;
    const frame = requestAnimationFrame(() => document.getElementById("auth-email")?.focus());
    return () => cancelAnimationFrame(frame);
  }, [next, key]);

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

  /** Shows a tick on the button for a moment, so that it is clear that it worked. */
  function welcome() {
    setIsWelcome(true);
    return new Promise((resolve) => setTimeout(resolve, prefersReducedMotion() ? 0 : 650));
  }

  function fillIn(email) {
    setForm((now) => ({ ...now, email, password: DEMO_PASSWORD }));
    setErrors({});
    setFailure("");
    flash(document.getElementById("auth-email"));
    if (DEMO_PASSWORD) flash(document.getElementById("auth-password"));
    else document.getElementById("auth-password")?.focus();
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
        ? await signup({ name: form.name.trim(), email, password: form.password }, welcome)
        : await login(email, form.password, welcome);
      navigate(next && user.role === "citizen" ? next : getRoleHome(user.role), { replace: true });
    } catch (err) {
      setFailure(err.message || t("auth.failed"));
      setIsBusy(false);
    }
  }

  return (
    <section className="sign-in" aria-label={t("signIn")}>
      <FilterTabs
        className="sign-in__modes"
        label={t("auth.choose")}
        value={mode}
        onChange={change}
        options={[
          { value: "login", label: t("signIn") },
          { value: "signup", label: t("createAccount") },
        ]}
      />
      <div className="sign-in__body">
        {next && (
          <p className="banner banner--info">
            <Info size={18} strokeWidth={2} aria-hidden="true" />
            <span>{t("auth.first")}</span>
          </p>
        )}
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
                {isPasswordShown ? <EyeOff key="hide" className="fades-in" size={19} aria-hidden="true" /> : <Eye key="show" className="fades-in" size={19} aria-hidden="true" />}
              </button>
            </span>
          </Field>
          {failure && (
            <p className="banner banner--danger" role="alert">
              <AlertCircle size={18} strokeWidth={2} aria-hidden="true" />
              <span>{failure}</span>
            </p>
          )}
          <button
            type="submit"
            className={`btn btn-primary btn-wide ${isWelcome ? "is-done" : isBusy ? "is-busy" : ""}`}
            disabled={isBusy}
          >
            {isWelcome && <Check size={19} strokeWidth={3} aria-hidden="true" />}
            <span key={isWelcome ? "done" : isBusy ? "busy" : mode} className="fades-in">
              {t(isWelcome ? "auth.done" : isBusy ? "pleaseWait" : isNew ? "createAccount" : "signIn")}
            </span>
          </button>
          <p className="field__hint" role="status">
            {isSlow ? `${t("loading.wakingTitle")} ${t("loading.wakingText")}` : ""}
          </p>
        </form>

        {SHOW_DEMO && !isNew && (
          <div className="demo">
            <p>
              <strong>{t("demo.title")}</strong> {t(DEMO_PASSWORD ? "demo.text" : "demo.textEmail")}
            </p>
            <div className="demo__roles">
              {DEMO_ACCOUNTS.map(({ role, email }) => (
                <button
                  key={role}
                  type="button"
                  aria-pressed={form.email === email}
                  onClick={() => fillIn(email)}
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
      </div>
    </section>
  );
}

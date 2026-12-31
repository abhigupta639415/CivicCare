import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { CircleCheck, Info } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { SIGN_IN_PATH, getRoleHome } from "../utils/roles";
import { flash, prefersReducedMotion } from "../utils/transitions";
import { Failure, Field, MIN_PASSWORD, SubmitButton, isEmail } from "./AuthForm";
import FilterTabs from "./FilterTabs";

const SHOW_DEMO = import.meta.env.VITE_SHOW_DEMO === "true";
const DEMO_PASSWORD = import.meta.env.VITE_DEMO_PASSWORD || "";

// The common password is shown and filled in only when VITE_DEMO_PASSWORD is set.
const DEMO_ACCOUNTS = {
  citizen: [{ role: "citizen", email: "citizen@civiccare.com" }],
  organisation: [
    { role: "municipal", email: "municipal@civiccare.com" },
    { role: "electrician", email: "electrician@civiccare.com" },
    { role: "fieldworker", email: "fieldworker@civiccare.com" },
  ],
};

/**
 * The form of one of the two sign-in pages. Only citizens can register. A visitor who asked for a
 * page behind it is taken there afterwards.
 */
export default function SignIn({ portal }) {
  const { t } = useTranslation();
  const { login, signup } = useAuth();
  const navigate = useNavigate();
  const { state, key } = useLocation();
  const { next, email: knownEmail = "", isNew: startsNew = false, isReset = false } = state || {};
  const isCitizen = portal === "citizen";
  const otherPortal = isCitizen ? "organisation" : "citizen";
  const [isNew, setIsNew] = useState(isCitizen && startsNew);
  const [form, setForm] = useState({ name: "", email: knownEmail, password: "" });
  const [errors, setErrors] = useState({});
  const [failure, setFailure] = useState(null);
  const [isBusy, setIsBusy] = useState(false);
  const [isDone, setIsDone] = useState(false);

  // Someone who was sent here in the middle of something can go on typing at once
  useEffect(() => {
    if (!next && !knownEmail) return undefined;
    const frame = requestAnimationFrame(() => document.getElementById(knownEmail ? "auth-password" : "auth-email")?.focus());
    return () => cancelAnimationFrame(frame);
  }, [next, knownEmail, key]);

  const field = (name) => ({
    name,
    value: form[name],
    error: errors[name],
    onChange: (value) => {
      setForm((now) => ({ ...now, [name]: value }));
      setErrors((now) => ({ ...now, [name]: "" }));
    },
  });

  function clearMessages() {
    setErrors({});
    setFailure(null);
  }

  function findErrors() {
    const found = {};
    if (isNew && form.name.trim().length < 2) found.name = t("auth.nameError");
    if (!isEmail(form.email)) found.email = t("auth.emailError");
    if (!form.password) found.password = t("auth.passwordMissing");
    else if (isNew && form.password.length < MIN_PASSWORD) found.password = t("auth.passwordShort");
    return found;
  }

  /** Shows a tick on the button for a moment, so that it is clear that it worked. */
  function welcome() {
    setIsDone(true);
    return new Promise((resolve) => setTimeout(resolve, prefersReducedMotion() ? 0 : 650));
  }

  function fillIn(email) {
    setForm((now) => ({ ...now, email, password: DEMO_PASSWORD }));
    clearMessages();
    flash(document.getElementById("auth-email"));
    if (DEMO_PASSWORD) flash(document.getElementById("auth-password"));
    else document.getElementById("auth-password")?.focus();
  }

  function explain(err) {
    if (err.code === "WRONG_PORTAL") {
      return (
        <>
          {t(`login.${otherPortal}.wrongPage`)}{" "}
          <Link to={SIGN_IN_PATH[otherPortal]} state={{ email: form.email.trim() }}>
            {t("login.goTo", { page: t(`login.${otherPortal}.title`) })}
          </Link>
        </>
      );
    }
    if (err.status === 401) return t("auth.failed");
    if (err.status === 409) return t("auth.exists");
    return err.message || t("auth.failed");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    clearMessages();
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
        : await login({ email, password: form.password, portal }, welcome);
      navigate(next && user.role === "citizen" ? next : getRoleHome(user.role), { replace: true });
    } catch (err) {
      setFailure(explain(err));
      setIsBusy(false);
    }
  }

  return (
    <section className="sign-in" aria-label={t(`login.${portal}.title`)}>
      {isCitizen && (
        <FilterTabs
          className="sign-in__modes"
          label={t("auth.choose")}
          value={isNew ? "signup" : "login"}
          onChange={(mode) => {
            setIsNew(mode === "signup");
            clearMessages();
          }}
          options={[
            { value: "login", label: t("signIn") },
            { value: "signup", label: t("createAccount") },
          ]}
        />
      )}
      <div className="sign-in__body">
        {isReset && (
          <p className="banner banner--success" role="status">
            <CircleCheck size={18} strokeWidth={2} aria-hidden="true" />
            <span>{t("reset.done")}</span>
          </p>
        )}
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
                <Field type="text" label={t("fullName")} autoComplete="name" {...field("name")} />
              </m.div>
            )}
          </AnimatePresence>
          <Field type="email" label={t("email")} autoComplete="email" {...field("email")} />
          <Field isPassword label={t("password")} autoComplete={isNew ? "new-password" : "current-password"} {...field("password")} />
          {!isNew && (
            <Link to="/forgot-password" state={{ email: form.email.trim(), portal }} className="sign-in__forgot">
              {t("auth.forgot")}
            </Link>
          )}
          {failure && <Failure>{failure}</Failure>}
          <SubmitButton label={t(isNew ? "createAccount" : "signIn")} doneLabel={t("auth.done")} isBusy={isBusy} isDone={isDone} />
        </form>

        {SHOW_DEMO && !isNew && (
          <div className="demo">
            <p>
              <strong>{t("demo.title")}</strong> {t(DEMO_PASSWORD ? "demo.text" : "demo.textEmail")}
            </p>
            <div className="demo__roles">
              {DEMO_ACCOUNTS[portal].map(({ role, email }) => (
                <button key={role} type="button" aria-pressed={form.email === email} onClick={() => fillIn(email)}>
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

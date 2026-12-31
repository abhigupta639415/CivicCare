import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { CircleCheck, Info, Play } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { DEMO_EMAIL, DEMO_PASSWORD, SHOW_DEMO } from "../utils/demo";
import { SERVER_ROLE, SIGN_IN_PATH, getRoleHome, normalizeRoleKey } from "../utils/roles";
import { flash, prefersReducedMotion } from "../utils/transitions";
import { Failure, Field, MIN_PASSWORD, SubmitButton, isEmail } from "./AuthForm";
import FilterTabs from "./FilterTabs";

/**
 * The form of the login page of one role, to log in, to register and to open the demo. A visitor who
 * asked for a page behind it is taken there afterwards.
 */
export default function SignIn({ role }) {
  const { t } = useTranslation();
  const { login, signup } = useAuth();
  const navigate = useNavigate();
  const { state, key } = useLocation();
  const { next, email: knownEmail = "", isNew: startsNew = false, isReset = false } = state || {};
  const isStaff = role !== "citizen";
  // Officers get their code from whoever runs the site, all other staff from an officer
  const giver = role === "municipal" ? "officer" : "worker";
  const roleName = t(`roles.${role}`);
  const [isNew, setIsNew] = useState(startsNew);
  const [form, setForm] = useState({ name: "", email: knownEmail, password: "", code: "" });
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
    if (isNew && isStaff && !form.code.trim()) found.code = t("auth.codeMissing");
    return found;
  }

  /** Shows a tick on the button for a moment, so that it is clear that it worked. */
  function welcome() {
    setIsDone(true);
    return new Promise((resolve) => setTimeout(resolve, prefersReducedMotion() ? 0 : 650));
  }

  function explain(err) {
    if (err.code === "WRONG_ROLE") {
      const actual = normalizeRoleKey(err.role);
      const name = t(`roles.${actual}`);
      return (
        <>
          {t("login.wrongRole", { role: name })}{" "}
          <Link to={SIGN_IN_PATH[actual]} state={{ email: form.email.trim() }}>
            {t("login.goTo", { page: t("login.titleFor", { role: name }) })}
          </Link>
        </>
      );
    }
    if (err.code === "STAFF_CLOSED") return t("auth.staffClosed");
    if (err.code === "STAFF_CODE") return t(`auth.${giver}.codeWrong`);
    if (err.status === 401) return t("auth.failed");
    if (err.status === 409) return t("auth.exists");
    return err.message || t("auth.failed");
  }

  /** Runs `enter`, which logs in or registers, and opens the first page of the account. */
  async function open(enter) {
    setIsBusy(true);
    try {
      const user = await enter();
      navigate(next && user.role === "citizen" ? next : getRoleHome(user.role), { replace: true });
    } catch (err) {
      setFailure(explain(err));
      setIsBusy(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    clearMessages();
    const found = findErrors();
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      document.getElementById(`auth-${first}`)?.focus();
      return;
    }
    const details = { email: form.email.trim(), password: form.password, role: SERVER_ROLE[role] };
    open(() =>
      isNew
        ? signup({ ...details, name: form.name.trim(), staffCode: isStaff ? form.code.trim() : undefined }, welcome)
        : login(details, welcome)
    );
  }

  /** Fills in the form before the eyes of the visitor and logs in with it. */
  function openDemo() {
    const details = { email: DEMO_EMAIL[role], password: DEMO_PASSWORD };
    setForm((now) => ({ ...now, ...details }));
    clearMessages();
    flash(document.getElementById("auth-email"));
    flash(document.getElementById("auth-password"));
    open(() => login(details, welcome));
  }

  return (
    <section className="sign-in" aria-label={t("login.titleFor", { role: roleName })}>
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
                className="sign-in__more"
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
          <AnimatePresence initial={false}>
            {isNew && isStaff && (
              <m.div
                key="code"
                className="sign-in__more"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
              >
                <Field type="text" label={t("auth.code")} hint={t(`auth.${giver}.codeHint`)} autoComplete="off" {...field("code")} />
              </m.div>
            )}
          </AnimatePresence>
          {!isNew && (
            <Link to="/forgot-password" state={{ email: form.email.trim(), role }} className="sign-in__forgot">
              {t("auth.forgot")}
            </Link>
          )}
          {failure && <Failure>{failure}</Failure>}
          <SubmitButton label={t(isNew ? "createAccount" : "signIn")} doneLabel={t("auth.done")} isBusy={isBusy} isDone={isDone} />
        </form>

        {SHOW_DEMO && !isNew && (
          <div className="demo">
            <button type="button" className="btn btn-outline btn-wide" disabled={isBusy} onClick={openDemo}>
              <Play size={17} strokeWidth={2} aria-hidden="true" />
              {t("demo.openAs", { role: roleName })}
            </button>
            <p>
              {t("demo.seeText")} {t("demo.password")} <code>{DEMO_PASSWORD}</code>
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

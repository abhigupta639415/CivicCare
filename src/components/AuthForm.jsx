// The parts that signing in, registering and setting a new password have in common.
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { AlertCircle, Check, Eye, EyeOff } from "lucide-react";
import { useIsSlow } from "./States";

export const isEmail = (text) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text.trim());
export const MIN_PASSWORD = 6;

/** A labelled text field that shows what is wrong with it. `isPassword` adds the button that shows the letters. */
export function Field({ name, label, error, hint, isPassword = false, onChange, ...input }) {
  const { t } = useTranslation();
  const [isShown, setIsShown] = useState(false);
  const id = `auth-${name}`;
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  const box = (
    <input
      id={id}
      name={name}
      className="input"
      aria-invalid={Boolean(error)}
      aria-describedby={describedBy}
      onChange={(event) => onChange(event.target.value)}
      {...input}
      type={isPassword ? (isShown ? "text" : "password") : input.type}
    />
  );
  const Icon = isShown ? EyeOff : Eye;

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {isPassword ? (
        <span className="input-wrap">
          {box}
          <button
            type="button"
            className="input-wrap__btn"
            aria-label={t(isShown ? "hidePassword" : "showPassword")}
            aria-pressed={isShown}
            onClick={() => setIsShown((now) => !now)}
          >
            <Icon key={String(isShown)} className="fades-in" size={19} aria-hidden="true" />
          </button>
        </span>
      ) : (
        box
      )}
      {error ? (
        <span className="field__error" id={`${id}-error`} role="alert">
          {error}
        </span>
      ) : (
        hint && (
          <span className="field__hint" id={`${id}-hint`}>
            {hint}
          </span>
        )
      )}
    </div>
  );
}

export function Failure({ children }) {
  return (
    <p className="banner banner--danger" role="alert">
      <AlertCircle size={18} strokeWidth={2} aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

/** Says what it is doing, and why it can take a while when the free server has been asleep. */
export function SubmitButton({ label, doneLabel, isBusy, isDone = false }) {
  const { t } = useTranslation();
  const isSlow = useIsSlow(isBusy && !isDone);
  const text = isDone ? doneLabel : isBusy ? t("pleaseWait") : label;
  return (
    <>
      <button type="submit" className={`btn btn-primary btn-wide ${isDone ? "is-done" : isBusy ? "is-busy" : ""}`} disabled={isBusy}>
        {isDone && <Check size={19} strokeWidth={3} aria-hidden="true" />}
        <span key={text} className="fades-in">
          {text}
        </span>
      </button>
      <p className="field__hint" role="status">
        {isSlow ? `${t("loading.wakingTitle")} ${t("loading.wakingText")}` : ""}
      </p>
    </>
  );
}

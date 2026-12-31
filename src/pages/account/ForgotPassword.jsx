import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { MailCheck } from "lucide-react";
import { forgotPasswordApi } from "../../api";
import { Failure, Field, SubmitButton, isEmail } from "../../components/AuthForm";
import Page from "../../components/Page";
import { SIGN_IN_PATH } from "../../utils/roles";

const REASONS = { DEMO_ACCOUNT: "forgot.demo", NO_EMAIL: "forgot.noEmail" };

export default function ForgotPassword() {
  const { t } = useTranslation();
  const { state } = useLocation();
  const [email, setEmail] = useState(state?.email || "");
  const [error, setError] = useState("");
  const [failure, setFailure] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const back = (
    <Link to={SIGN_IN_PATH[state?.portal] || SIGN_IN_PATH.citizen} className="account-form__back">
      {t("forgot.back")}
    </Link>
  );

  async function handleSubmit(event) {
    event.preventDefault();
    setFailure("");
    if (!isEmail(email)) {
      setError(t("auth.emailError"));
      document.getElementById("auth-email").focus();
      return;
    }
    setIsBusy(true);
    try {
      await forgotPasswordApi(email.trim());
      setIsSent(true);
    } catch (err) {
      setFailure(REASONS[err.code] ? t(REASONS[err.code]) : err.message);
    }
    setIsBusy(false);
  }

  if (isSent) {
    return (
      <Page key="sent" title={t("forgot.sentTitle")} takesOver>
        <div className="panel account-form page-in">
          <MailCheck size={40} strokeWidth={1.5} aria-hidden="true" />
          <p>{t("forgot.sentText", { email: email.trim() })}</p>
          <p className="muted">{t("forgot.sentHint")}</p>
          {back}
        </div>
      </Page>
    );
  }

  return (
    <Page key="ask" title={t("forgot.title")} subtitle={t("forgot.text")}>
      <form className="panel account-form" onSubmit={handleSubmit} noValidate>
        <Field
          type="email"
          name="email"
          label={t("email")}
          autoComplete="email"
          value={email}
          error={error}
          onChange={(value) => {
            setEmail(value);
            setError("");
          }}
        />
        {failure && <Failure>{failure}</Failure>}
        <SubmitButton label={t("forgot.send")} isBusy={isBusy} />
        {back}
      </form>
    </Page>
  );
}

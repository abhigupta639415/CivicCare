import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { resetPasswordApi } from "../../api";
import { Failure, Field, MIN_PASSWORD, SubmitButton } from "../../components/AuthForm";
import Page from "../../components/Page";
import { useAuth } from "../../context/AuthContext";
import { SIGN_IN_PATH, normalizeRoleKey } from "../../utils/roles";

/** Opened from the link in the email, which carries its code after the # in the address. */
export default function ResetPassword() {
  const { t } = useTranslation();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const { hash } = useLocation();
  const token = hash.slice(1);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [failure, setFailure] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const [isBadLink, setIsBadLink] = useState(!/^[0-9a-f]{64}$/.test(token));

  async function handleSubmit(event) {
    event.preventDefault();
    setFailure("");
    if (password.length < MIN_PASSWORD) {
      setError(t("auth.passwordShort"));
      document.getElementById("auth-password").focus();
      return;
    }
    setIsBusy(true);
    try {
      const { email, role } = await resetPasswordApi(token, password);
      logout(); // The new password has ended every session, this one included
      navigate(SIGN_IN_PATH[normalizeRoleKey(role)], { replace: true, state: { email, isReset: true } });
    } catch (err) {
      if (err.code === "BAD_LINK") setIsBadLink(true);
      else setFailure(err.message);
      setIsBusy(false);
    }
  }

  if (isBadLink) {
    return (
      <Page key="bad" title={t("reset.badTitle")} subtitle={t("reset.badText")}>
        <Link to="/forgot-password" className="btn btn-primary">
          {t("reset.askAgain")}
        </Link>
      </Page>
    );
  }

  return (
    <Page key="ask" title={t("reset.title")} subtitle={t("reset.text")}>
      <form className="panel account-form" onSubmit={handleSubmit} noValidate>
        <Field
          isPassword
          name="password"
          label={t("reset.newPassword")}
          hint={t("auth.passwordShort")}
          autoComplete="new-password"
          value={password}
          error={error}
          onChange={(value) => {
            setPassword(value);
            setError("");
          }}
        />
        {failure && <Failure>{failure}</Failure>}
        <SubmitButton label={t("reset.save")} isBusy={isBusy} />
      </form>
    </Page>
  );
}

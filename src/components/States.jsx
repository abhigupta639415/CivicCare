import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { AlertCircle, ClipboardList, RotateCw } from "lucide-react";

/** True once we have waited longer than a healthy server needs. */
export function useIsSlow(isWaiting, after = 3500) {
  const [isSlow, setIsSlow] = useState(false);
  useEffect(() => {
    if (!isWaiting) {
      setIsSlow(false);
      return undefined;
    }
    const timer = setTimeout(() => setIsSlow(true), after);
    return () => clearTimeout(timer);
  }, [isWaiting, after]);
  return isSlow;
}

export const Spinner = () => <span className="spinner" aria-hidden="true" />;

/** Placeholders in the shape of what is coming. If the server is still waking up, it says so. */
export function Loading({ rows = 5 }) {
  const { t } = useTranslation();
  const isSlow = useIsSlow(true);
  return (
    <div className="loading" role="status">
      <span className="sr-only">{t("common.loading")}</span>
      {isSlow && (
        <div className="loading__slow">
          <Spinner />
          <p>
            <strong>{t("loading.wakingTitle")}</strong> {t("loading.wakingText")}
          </p>
        </div>
      )}
      <div className="skeleton" aria-hidden="true">
        {Array.from({ length: rows }, (_, i) => (
          <span key={i} />
        ))}
      </div>
    </div>
  );
}

export function EmptyState({ title, text, children }) {
  return (
    <div className="empty">
      <ClipboardList size={40} strokeWidth={1.5} aria-hidden="true" />
      <h2 className="empty__title">{title}</h2>
      {text && <p>{text}</p>}
      {children}
    </div>
  );
}

export function LoadError({ message, onRetry }) {
  const { t } = useTranslation();
  return (
    <div className="banner banner--danger" role="alert">
      <AlertCircle size={20} strokeWidth={2} aria-hidden="true" />
      <span>{message}</span>
      {onRetry && (
        <button type="button" className="btn btn-outline btn-sm" onClick={onRetry}>
          <RotateCw size={15} strokeWidth={2.25} aria-hidden="true" />
          {t("common.tryAgain")}
        </button>
      )}
    </div>
  );
}

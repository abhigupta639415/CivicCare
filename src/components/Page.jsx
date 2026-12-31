import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";

export function useDocumentTitle(title) {
  const { t } = useTranslation();
  const appName = t("appName");
  useEffect(() => {
    document.title = title ? `${title} | ${appName}` : appName;
  }, [title, appName]);
}

/** `takesOver` is for a screen that replaces another at the same address: it starts at the top and is read out. */
export default function Page({ title, subtitle, action, takesOver = false, children }) {
  const heading = useRef(null);
  useDocumentTitle(title);

  useEffect(() => {
    if (!takesOver) return;
    window.scrollTo({ top: 0, behavior: "instant" });
    heading.current.focus({ preventScroll: true });
  }, [takesOver]);

  return (
    <div className="wrap">
      <div className="page-head">
        <div>
          <h1 ref={heading} tabIndex={takesOver ? -1 : undefined}>
            {title}
          </h1>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

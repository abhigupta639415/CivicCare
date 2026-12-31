import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import * as m from "motion/react-m";
import { X } from "lucide-react";
import { easeOut } from "./Motion";

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]):not([hidden]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** A dialog that slides in from the side, or up from the bottom on a phone. Render it inside AnimatePresence. */
export default function Sheet({ title, kicker, onClose, children }) {
  const { t } = useTranslation();
  const panel = useRef(null);
  const titleId = useId();
  // Read through a ref, so a parent that re-renders does not restart the focus handling below.
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    const opener = document.activeElement;
    const node = panel.current;
    node.focus({ preventScroll: true });

    function onKeyDown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        close.current();
        return;
      }
      if (event.key !== "Tab") return;
      const items = [...node.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      const now = document.activeElement;
      if (!node.contains(now)) {
        // What had focus is gone, for example a form that was just sent
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && (now === first || now === node)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && now === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    const { overflow, paddingRight } = document.body.style;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`;

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
      opener?.focus?.({ preventScroll: true });
    };
  }, []);

  const isPhone = window.matchMedia("(max-width: 700px)").matches;
  const away = isPhone ? { y: "100%" } : { x: "100%" };

  return createPortal(
    <m.div
      className="sheet-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
      onPointerDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <m.section
        ref={panel}
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        initial={away}
        animate={{ x: 0, y: 0 }}
        exit={{ ...away, transition: { duration: 0.22, ease: [0.5, 0, 0.75, 0] } }}
        transition={{ duration: 0.45, ease: easeOut }}
      >
        <header className="sheet__head">
          <div>
            {kicker && <p className="sheet__kicker">{kicker}</p>}
            <h2 id={titleId} className="sheet__title">
              {title}
            </h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label={t("common.close")}>
            <X size={20} strokeWidth={2} aria-hidden="true" />
          </button>
        </header>
        <div className="sheet__body">{children}</div>
      </m.section>
    </m.div>,
    document.body
  );
}

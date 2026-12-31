import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { settle } from "./Motion";

const ICONS = { success: CheckCircle2, error: AlertCircle, info: Info };
const STAY_MS = { success: 4000, info: 4000, error: 8000 };

const ToastContext = createContext(() => {});

export const useToast = () => useContext(ToastContext);

/** Short confirmations at the edge of the screen, one at a time. */
export function ToastProvider({ children }) {
  const { t } = useTranslation();
  const [toast, setToast] = useState(null);
  const timer = useRef(null);

  const show = useCallback((message, type = "success") => {
    clearTimeout(timer.current);
    setToast({ message, type, id: Date.now() });
    timer.current = setTimeout(() => setToast(null), STAY_MS[type]);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  const Icon = ICONS[toast?.type] || Info;

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className="toast-area" role={toast?.type === "error" ? "alert" : "status"}>
        <AnimatePresence mode="popLayout">
          {toast && (
            <m.div
              key={toast.id}
              className={`toast toast--${toast.type}`}
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0, transition: { duration: 0.18 } }}
              transition={settle}
            >
              <Icon size={20} strokeWidth={2} aria-hidden="true" />
              <span>{toast.message}</span>
              <button type="button" onClick={() => setToast(null)} aria-label={t("common.close")}>
                <X size={16} strokeWidth={2} aria-hidden="true" />
              </button>
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

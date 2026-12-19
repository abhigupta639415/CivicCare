import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { WifiOff, RefreshCw } from "lucide-react";
import { createIssue } from "../api";
import { flushOfflineQueue, getOfflineQueue } from "../utils/offlineQueue";
import UtilityBar from "./UtilityBar";
import Header from "./Header";
import NavBar from "./NavBar";
import Breadcrumb from "./Breadcrumb";
import Footer from "./Footer";
import Toast from "./Toast";

export default function AppShell({
  title,
  subtitle = "",
  breadcrumbs = [],
  fullWidth = false,
  hideNav = false,
  children,
}) {
  const { t } = useTranslation();
  const [online, setOnline] = useState(typeof navigator !== "undefined" ? navigator.onLine : true);
  const [queueCount, setQueueCount] = useState(() => getOfflineQueue().length);
  const [syncMsg, setSyncMsg] = useState("");

  async function syncQueue() {
    if (!navigator.onLine) return;
    const res = await flushOfflineQueue(createIssue);
    setQueueCount(res.remaining);
    if (res.synced > 0) {
      setSyncMsg(`Synced ${res.synced} offline report(s).`);
      setTimeout(() => setSyncMsg(""), 4000);
    }
  }

  useEffect(() => {
    const onOnline = () => {
      setOnline(true);
      syncQueue();
    };
    const onOffline = () => setOnline(false);
    const onQueue = (e) => setQueueCount(e.detail ?? getOfflineQueue().length);

    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    window.addEventListener("civiccare:queue-updated", onQueue);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("civiccare:queue-updated", onQueue);
    };
  }, []);

  return (
    <div className="portal-shell">
      <UtilityBar />
      <Header />
      {!hideNav && <NavBar />}
      {breadcrumbs.length > 0 && <Breadcrumb items={breadcrumbs} />}

      {!online && (
        <div className="offline-banner" role="status" aria-live="polite">
          <div className="portal-container offline-inner">
            <span className="inline-icon-text">
              <WifiOff size={16} strokeWidth={1.75} aria-hidden="true" />
              {t("offlineBanner")}
            </span>
          </div>
        </div>
      )}
      {online && queueCount > 0 && (
        <div className="offline-banner info" role="status" aria-live="polite">
          <div className="portal-container offline-inner">
            <span className="inline-icon-text">
              <RefreshCw size={16} strokeWidth={1.75} aria-hidden="true" />
              {t("queuedCount", { count: queueCount })}
            </span>
            <button type="button" className="btn btn-primary btn-sm" style={{ width: "auto" }} onClick={syncQueue}>
              {t("syncNow")}
            </button>
          </div>
        </div>
      )}

      <main id="main-content" className={`portal-main ${fullWidth ? "is-full" : ""}`} tabIndex={-1}>
        <div className={fullWidth ? "portal-fluid" : "portal-container"}>
          {title && (
            <div className="page-heading">
              <h1>{title}</h1>
              {subtitle && <p className="page-subtitle">{subtitle}</p>}
            </div>
          )}
          {children}
        </div>
      </main>

      <Toast message={syncMsg} type="success" onClose={() => setSyncMsg("")} />
      <Footer />
    </div>
  );
}

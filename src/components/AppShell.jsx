import { Suspense, useCallback, useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { RefreshCw, WifiOff } from "lucide-react";
import { createIssue, isDemo } from "../api";
import { useAuth } from "../context/AuthContext";
import { getPortal } from "../utils/roles";
import { flushOfflineQueue, getOfflineQueue } from "../utils/offlineQueue";
import DemoBar from "./DemoBar";
import DisplayControls from "./DisplayControls";
import Footer from "./Footer";
import Header, { TabBar } from "./Header";
import { Loading } from "./States";
import { useToast } from "./Toast";

/** Reports written without a connection wait here and are sent once there is one. Not from the demo, which would swallow them. */
function OfflineQueue() {
  const { t } = useTranslation();
  const toast = useToast();
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [count, setCount] = useState(() => getOfflineQueue().length);
  const [isSending, setIsSending] = useState(false);

  const send = useCallback(async () => {
    if (!navigator.onLine || isDemo()) return;
    setIsSending(true);
    const { synced, remaining } = await flushOfflineQueue(createIssue);
    setIsSending(false);
    setCount(remaining);
    if (synced > 0) toast(t("offline.sent", { count: synced }));
  }, [t, toast]);

  useEffect(() => {
    const onOnline = () => {
      setIsOnline(true);
      send();
    };
    const onOffline = () => setIsOnline(false);
    const onQueue = (event) => setCount(event.detail ?? getOfflineQueue().length);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    window.addEventListener("civiccare:queue-updated", onQueue);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("civiccare:queue-updated", onQueue);
    };
  }, [send]);

  if (isDemo() || (isOnline && count === 0)) return null;
  const Icon = isOnline ? RefreshCw : WifiOff;

  return (
    <div className="queue" data-online={isOnline} role="status">
      <div className="wrap">
        <Icon size={18} strokeWidth={2} aria-hidden="true" />
        {isOnline ? t("offline.queued", { count }) : t("offline.banner")}
        {isOnline && (
          <button type="button" className={`btn btn-primary btn-sm ${isSending ? "is-busy" : ""}`} onClick={send} disabled={isSending}>
            {t(isSending ? "offline.sending" : "offline.sendNow")}
          </button>
        )}
      </div>
    </div>
  );
}

/** The frame that stays in place while pages change inside it. */
export default function AppShell() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { pathname } = useLocation();
  const isFlush = pathname === "/" || pathname.endsWith("/map");

  useEffect(() => {
    // In braces: newer browsers return a promise here, which React would take for a clean-up function.
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  return (
    <div className={`shell ${user ? "has-tabbar" : ""}`} data-portal={user ? getPortal(user.role) : undefined}>
      <a href="#main-content" className="skip-link">
        {t("skipToMain")}
      </a>
      <div className="strip">
        <div className="wrap">
          <span>{t("prototypeNote")}</span>
          <DisplayControls />
        </div>
      </div>
      <Header />
      <DemoBar />
      <OfflineQueue />
      <main id="main-content" className={`main ${isFlush ? "main--flush" : ""}`} tabIndex={-1}>
        <Suspense
          fallback={
            <div className="wrap" style={{ paddingBlock: "2rem" }}>
              <Loading />
            </div>
          }
        >
          {/* Keyed, so that every page fades in when it opens */}
          <div key={pathname} className="page-in">
            <Outlet />
          </div>
        </Suspense>
      </main>
      <Footer />
      {user && <TabBar />}
    </div>
  );
}

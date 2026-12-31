import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { Bell } from "lucide-react";
import Popover from "./Popover";
import { getNotifications, markAllNotificationsRead, markNotificationRead } from "../api";
import { useAuth } from "../context/AuthContext";
import { formatAgo } from "../utils/format";

/** Where each role reads a single report. */
const LIST_FOR = {
  citizen: "/citizen/complaints",
  municipal: "/municipal/issues",
  electrician: "/electrician",
  fieldworker: "/fieldworker",
};

export default function NotificationBell() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);

  const load = useCallback(() => {
    getNotifications()
      .then((list) => setItems(list || []))
      .catch(() => {}); // The bell simply keeps what it had
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(load, 45000);
    return () => clearInterval(timer);
  }, [load]);

  const unread = items.filter((item) => !item.read).length;

  function open(item) {
    setItems((list) => list.map((n) => (n.id === item.id ? { ...n, read: true } : n)));
    markNotificationRead(item.id).catch(() => {});
    if (item.issueId) navigate(`${LIST_FOR[user.role]}?issue=${encodeURIComponent(item.issueId)}`);
  }

  function readAll() {
    setItems((list) => list.map((n) => ({ ...n, read: true })));
    markAllNotificationsRead().catch(() => {});
  }

  return (
    <Popover
      onOpen={load}
      button={(props) => (
        <button type="button" className="icon-btn bell" data-new={unread > 0} aria-label={t("notes.label", { count: unread })} {...props}>
          <Bell size={20} strokeWidth={2} aria-hidden="true" />
          {unread > 0 && <span className="bell__count">{unread > 9 ? "9+" : unread}</span>}
        </button>
      )}
    >
      {(close) => (
        <>
          <div className="notes__head">
            <h2>{t("notes.title")}</h2>
            {unread > 0 && (
              <button type="button" className="link-btn small" onClick={readAll}>
                {t("notes.readAll")}
              </button>
            )}
          </div>
          {items.length === 0 ? (
            <p className="notes__empty">{t("notes.empty")}</p>
          ) : (
            <ul className="notes__list">
              {items.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    data-unread={!item.read}
                    onClick={() => {
                      open(item);
                      close();
                    }}
                  >
                    <strong>{item.title}</strong>
                    <span>{item.message}</span>
                    <span>{formatAgo(item.createdAt, i18n.language)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </Popover>
  );
}

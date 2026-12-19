import { useEffect, useRef, useState } from "react";
import { Bell } from "lucide-react";
import { getNotifications, markAllNotificationsRead, markNotificationRead } from "../api";

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const wrapRef = useRef(null);

  async function load() {
    setLoading(true);
    try {
      const list = await getNotifications();
      setItems(list || []);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    const timer = setInterval(load, 45000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    function onDocClick(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const unread = items.filter((n) => !n.read).length;

  async function handleRead(id) {
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    try {
      await markNotificationRead(id);
    } catch {
      // ignore
    }
  }

  async function handleReadAll() {
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    try {
      await markAllNotificationsRead();
    } catch {
      // ignore
    }
  }

  return (
    <div className="notif-wrap" ref={wrapRef}>
      <button
        type="button"
        className="notif-btn"
        aria-label={`Notifications (${unread} unread)`}
        aria-expanded={open}
        onClick={() => {
          setOpen((v) => !v);
          if (!open) load();
        }}
      >
        <Bell size={20} strokeWidth={1.75} aria-hidden="true" />
        {unread > 0 && <span className="notif-dot">{unread > 9 ? "9+" : unread}</span>}
      </button>

      {open && (
        <div className="notif-dropdown" role="menu" aria-label="Notifications list">
          <div className="notif-header">
            <strong>Notifications</strong>
            {unread > 0 && (
              <button type="button" className="link-btn" onClick={handleReadAll}>
                Mark all read
              </button>
            )}
          </div>
          {loading && items.length === 0 ? (
            <div className="notif-empty">Loading...</div>
          ) : items.length === 0 ? (
            <div className="notif-empty">You&apos;re all caught up.</div>
          ) : (
            <div className="notif-list">
              {items.map((n) => (
                <button
                  type="button"
                  key={n.id}
                  className={`notif-item ${n.read ? "" : "unread"}`}
                  onClick={() => handleRead(n.id)}
                >
                  <div className="notif-title">{n.title}</div>
                  <div className="notif-msg">{n.message}</div>
                  <div className="notif-time">{new Date(n.createdAt).toLocaleString()}</div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

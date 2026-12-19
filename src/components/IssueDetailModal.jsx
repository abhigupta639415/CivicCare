import { useState } from "react";
import { StatusBadge, PriorityBadge } from "./Badges";

export default function IssueDetailModal({ issue, onClose, statusOptions, onUpdateStatus, assignableWorkers, onAssign }) {
  const [note, setNote] = useState("");
  const [newStatus, setNewStatus] = useState(issue.status);
  const [worker, setWorker] = useState(issue.assignedTo || "");
  const [saving, setSaving] = useState(false);

  async function handleUpdate() {
    setSaving(true);
    try {
      await onUpdateStatus(issue.id, newStatus, note);
      setNote("");
    } finally {
      setSaving(false);
    }
  }

  async function handleAssign() {
    if (!worker) return;
    setSaving(true);
    try {
      await onAssign(issue.id, worker);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ position: "relative" }}>
        <button className="close-x" onClick={onClose}>✕</button>
        <img src={issue.images?.[0] || issue.image || "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=600&q=60"} alt={issue.title} className="preview-img" />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginTop: 14 }}>
          <h2 style={{ margin: 0, fontSize: 18 }}>{issue.title}</h2>
          <StatusBadge status={issue.status} />
        </div>
        <p style={{ color: "#6b7280", fontSize: 13, margin: "6px 0" }}>{issue.id} · {issue.department} Department</p>
        <p style={{ fontSize: 14 }}>{issue.description}</p>
        <p style={{ fontSize: 13, color: "#6b7280" }}>📍 {typeof issue.location === "string" ? issue.location : issue.location?.address || issue.locationText}</p>
        <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
          <PriorityBadge priority={issue.priority} />
          <span className="badge" style={{ background: "#f3f4f6", color: "#374151" }}>
            👤 {issue.reportedBy}
          </span>
          {issue.assignedTo && (
            <span className="badge" style={{ background: "#f3f4f6", color: "#374151" }}>
              🔧 {issue.assignedTo}
            </span>
          )}
        </div>

        {assignableWorkers && (
          <div className="panel" style={{ padding: 14, marginBottom: 14 }}>
            <p style={{ fontWeight: 600, fontSize: 13, marginBottom: 8 }}>Assign to worker</p>
            <div style={{ display: "flex", gap: 8 }}>
              <select value={worker} onChange={(e) => setWorker(e.target.value)} style={{ flex: 1 }}>
                <option value="">Select worker</option>
                {assignableWorkers.map((w) => (
                  <option key={w.id} value={w.name}>{w.name} ({w.role})</option>
                ))}
              </select>
              <button className="btn btn-primary btn-sm" disabled={saving || !worker} onClick={handleAssign}>
                Assign
              </button>
            </div>
          </div>
        )}

        {statusOptions && (
          <div className="panel" style={{ padding: 14, marginBottom: 14 }}>
            <p style={{ fontWeight: 600, fontSize: 13, marginBottom: 8 }}>Update status</p>
            <div className="field">
              <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
                {statusOptions.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="field">
              <textarea
                rows={2}
                placeholder="Add a note (optional)"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>
            <button className="btn btn-success btn-sm" disabled={saving} onClick={handleUpdate}>
              {saving ? "Updating..." : "Update Status"}
            </button>
          </div>
        )}

        <p style={{ fontWeight: 600, fontSize: 13, marginBottom: 10 }}>Activity Timeline</p>
        <div className="timeline">
          {issue.timeline.map((t, idx) => (
            <div className="timeline-item" key={idx}>
              <div className="timeline-dot" />
              <div className="timeline-content">
                <div className="t-status">{t.status}</div>
                <div className="t-note">{t.note}</div>
                <div className="t-time">{new Date(t.at).toLocaleString()}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from "react";
import { StatusBadge, PriorityBadge, SlaBadge } from "./Badges";
import { USE_MOCK, uploadImages } from "../api";
import { compressImage, fileToDataUrl } from "../utils/imageCompress";

const FALLBACK_IMG = "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=600&q=60";

export default function IssueDetailModal({
  issue,
  onClose,
  statusOptions,
  onUpdateStatus,
  assignableWorkers,
  onAssign,
  onConfirm,
  onUpvote,
  onFlag,
  onMerge,
  currentUser,
  isAdmin = false,
}) {
  const [note, setNote] = useState("");
  const [newStatus, setNewStatus] = useState(issue.status);
  const [worker, setWorker] = useState(issue.assignedToId || "");
  const [proofPhotos, setProofPhotos] = useState([]); // { file, preview }
  const [actionError, setActionError] = useState("");
  const [saving, setSaving] = useState(false);

  // Citizen confirm / reopen state
  const [confirmMode, setConfirmMode] = useState(null); // "confirm" | "reopen"
  const [rating, setRating] = useState(5);
  const [feedback, setFeedback] = useState("");

  // Admin merge / flag state
  const [mergeTargetId, setMergeTargetId] = useState("");
  const [flagReason, setFlagReason] = useState("");

  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const beforeImages = issue.images?.length ? issue.images : issue.image ? [issue.image] : [FALLBACK_IMG];
  const afterImages = issue.resolutionProof?.images || [];
  const locText = typeof issue.location === "string" ? issue.location : issue.location?.address || issue.locationText || "";
  const isOwner = currentUser && issue.reporterId === currentUser.id;
  const hasUpvoted = currentUser && issue.upvotes?.includes(currentUser.id);
  const canCitizenReview =
    onConfirm &&
    isOwner &&
    issue.status === "Resolved" &&
    !issue.citizenConfirmation?.confirmed;

  async function handleProofFiles(e) {
    const picked = Array.from(e.target.files || []).slice(0, 3 - proofPhotos.length);
    if (!picked.length) return;
    const processed = await Promise.all(
      picked.map(async (file) => {
        const compressed = await compressImage(file);
        const preview = await fileToDataUrl(compressed);
        return { file: compressed, preview };
      })
    );
    setProofPhotos((prev) => [...prev, ...processed]);
    e.target.value = "";
  }

  async function handleUpdate() {
    setActionError("");
    if (newStatus === "Resolved" && proofPhotos.length === 0 && afterImages.length === 0) {
      setActionError("Please attach at least one 'after' photo as proof of resolution.");
      return;
    }
    setSaving(true);
    try {
      let proofUrls = [];
      if (proofPhotos.length > 0) {
        if (USE_MOCK) {
          proofUrls = proofPhotos.map((p) => p.preview);
        } else {
          proofUrls = await uploadImages(proofPhotos.map((p) => p.file));
        }
      }
      await onUpdateStatus(issue.id, newStatus, note, {
        proofImages: proofUrls,
        proofNote: note,
        actorName: currentUser?.name,
      });
      setNote("");
      setProofPhotos([]);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleAssign() {
    if (!worker) return;
    setActionError("");
    setSaving(true);
    try {
      await onAssign(issue.id, worker);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleCitizenDecision() {
    setActionError("");
    if (confirmMode === "reopen" && !feedback.trim()) {
      setActionError("Please tell us why the issue needs to be reopened.");
      return;
    }
    setSaving(true);
    try {
      await onConfirm(issue.id, {
        action: confirmMode,
        rating: confirmMode === "confirm" ? rating : undefined,
        feedback: feedback.trim(),
        reason: confirmMode === "reopen" ? feedback.trim() : undefined,
      });
      setConfirmMode(null);
      setFeedback("");
    } catch (err) {
      setActionError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleFlag(hide) {
    setActionError("");
    setSaving(true);
    try {
      await onFlag(issue.id, { reason: flagReason || "Flagged via review", hide });
      setFlagReason("");
    } catch (err) {
      setActionError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleMerge() {
    if (!mergeTargetId.trim()) return;
    setActionError("");
    setSaving(true);
    try {
      await onMerge(mergeTargetId.trim(), issue.id);
      setMergeTargetId("");
    } catch (err) {
      setActionError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-box"
        role="dialog"
        aria-modal="true"
        aria-label={`Issue details: ${issue.title}`}
        onClick={(e) => e.stopPropagation()}
        style={{ position: "relative", maxWidth: 620 }}
      >
        <button type="button" className="close-x" aria-label="Close modal" onClick={onClose}>✕</button>

        {/* Before / After comparison when resolution proof exists */}
        {afterImages.length > 0 ? (
          <div className="before-after-grid">
            <div>
              <div className="ba-label">Before</div>
              <img src={beforeImages[0]} alt="Before resolution" className="preview-img" />
            </div>
            <div>
              <div className="ba-label ba-after">After (Proof)</div>
              <img src={afterImages[0]} alt="After resolution proof" className="preview-img" />
            </div>
          </div>
        ) : (
          <div className="modal-img-strip">
            {beforeImages.map((src, idx) => (
              <img key={idx} src={src} alt={`${issue.title} photo ${idx + 1}`} className="preview-img" />
            ))}
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10, marginTop: 14 }}>
          <h2 style={{ margin: 0, fontSize: 18 }}>{issue.title}</h2>
          <StatusBadge status={issue.status} />
        </div>

        <p style={{ color: "#6b7280", fontSize: 13, margin: "6px 0" }}>
          <b>{issue.id}</b> · {issue.department} Department · {issue.category}
        </p>
        <p style={{ fontSize: 14, lineHeight: 1.5 }}>{issue.description}</p>
        {issue.voiceNoteText && (
          <div className="info-hint" style={{ marginBottom: 10 }}>
            🎤 Voice note transcript: “{issue.voiceNoteText}”
          </div>
        )}
        <p style={{ fontSize: 13, color: "#6b7280" }}>
          📍 {locText}
          {issue.location?.ward ? ` · ${issue.location.ward}` : ""}
          {issue.location?.zone ? ` (${issue.location.zone})` : ""}
        </p>

        <div className="badge-row">
          <PriorityBadge priority={issue.priority} />
          <SlaBadge issue={issue} />
          <span className="badge badge-neutral">👤 {issue.reportedBy}</span>
          {issue.assignedTo && <span className="badge badge-neutral">🔧 {issue.assignedTo}</span>}
          {issue.isFlagged && <span className="badge badge-overdue">🚩 Flagged</span>}
          {onUpvote && (
            <button
              type="button"
              className={`btn btn-sm ${hasUpvoted ? "btn-primary" : "btn-outline"}`}
              style={{ width: "auto", padding: "3px 10px", fontSize: 12 }}
              onClick={() => onUpvote(issue.id)}
            >
              ▲ {issue.upvoteCount ?? issue.upvotes?.length ?? 0} {hasUpvoted ? "Upvoted" : "Upvote"}
            </button>
          )}
        </div>

        {issue.priorityReason && (
          <p className="muted-sm" style={{ marginTop: -4, marginBottom: 12 }}>
            Auto-triage reason: {issue.priorityReason}
          </p>
        )}

        {issue.resolutionProof?.note && (
          <div className="proof-note-box">
            <strong>Resolution Note:</strong> {issue.resolutionProof.note}
            {issue.resolutionProof.resolvedAt && (
              <div className="muted-sm">Resolved on {new Date(issue.resolutionProof.resolvedAt).toLocaleString()}</div>
            )}
          </div>
        )}

        {issue.citizenConfirmation?.confirmed && (
          <div className="proof-note-box confirmed">
            <strong>✅ Citizen Confirmed Resolution</strong>
            {issue.citizenConfirmation.rating && <span> · {"⭐".repeat(issue.citizenConfirmation.rating)} ({issue.citizenConfirmation.rating}/5)</span>}
            {issue.citizenConfirmation.feedback && <div className="muted-sm" style={{ marginTop: 4 }}>“{issue.citizenConfirmation.feedback}”</div>}
          </div>
        )}

        {actionError && <div className="error-banner" role="alert">{actionError}</div>}

        {/* Citizen confirm or reopen workflow */}
        {canCitizenReview && (
          <div className="panel" style={{ padding: 14, marginBottom: 14, background: "#f0fdf4", border: "1px solid #bbf7d0" }}>
            <p style={{ fontWeight: 600, fontSize: 13, margin: "0 0 8px" }}>Was this issue properly resolved?</p>
            {!confirmMode ? (
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button type="button" className="btn btn-success btn-sm" onClick={() => setConfirmMode("confirm")}>
                  ✅ Confirm &amp; Rate
                </button>
                <button type="button" className="btn btn-danger btn-sm" onClick={() => setConfirmMode("reopen")}>
                  🔁 Reopen Issue
                </button>
              </div>
            ) : (
              <div>
                {confirmMode === "confirm" && (
                  <div className="field" style={{ marginBottom: 10 }}>
                    <label>Rating</label>
                    <div className="star-row">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          type="button"
                          key={star}
                          className={`star-btn ${star <= rating ? "active" : ""}`}
                          onClick={() => setRating(star)}
                          aria-label={`${star} star${star > 1 ? "s" : ""}`}
                        >
                          ★
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <div className="field" style={{ marginBottom: 10 }}>
                  <textarea
                    rows={2}
                    placeholder={
                      confirmMode === "reopen"
                        ? "Explain why the issue needs to be reopened (required)"
                        : "Share brief feedback (optional)"
                    }
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                  />
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button type="button" className="btn btn-primary btn-sm" style={{ width: "auto" }} disabled={saving} onClick={handleCitizenDecision}>
                    {saving ? "Saving..." : confirmMode === "confirm" ? "Submit Confirmation" : "Reopen Report"}
                  </button>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setConfirmMode(null)}>
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Admin worker assignment */}
        {assignableWorkers && onAssign && (
          <div className="panel" style={{ padding: 14, marginBottom: 14 }}>
            <p style={{ fontWeight: 600, fontSize: 13, margin: "0 0 8px" }}>Assign / reassign worker</p>
            <div style={{ display: "flex", gap: 8 }}>
              <select value={worker} onChange={(e) => setWorker(e.target.value)} style={{ flex: 1 }}>
                <option value="">Select worker</option>
                {assignableWorkers.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name} ({w.role}) — {w.department || w.area}
                  </option>
                ))}
              </select>
              <button type="button" className="btn btn-primary btn-sm" style={{ width: "auto" }} disabled={saving || !worker} onClick={handleAssign}>
                Assign
              </button>
            </div>
          </div>
        )}

        {/* Staff status update + mandatory after photo for Resolved */}
        {statusOptions && onUpdateStatus && (
          <div className="panel" style={{ padding: 14, marginBottom: 14 }}>
            <p style={{ fontWeight: 600, fontSize: 13, margin: "0 0 8px" }}>Update status</p>
            <div className="field">
              <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
                {statusOptions.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            {newStatus === "Resolved" && (
              <div className="field">
                <label>After Photo (Proof of Resolution) *</label>
                <div className="upload-actions">
                  <label className="btn btn-outline btn-sm" style={{ margin: 0 }}>
                    📷 Capture / Upload After Photo
                    <input type="file" accept="image/*" capture="environment" multiple onChange={handleProofFiles} hidden />
                  </label>
                  <span className="muted-sm">{proofPhotos.length} selected</span>
                </div>
                {proofPhotos.length > 0 && (
                  <div className="photo-grid">
                    {proofPhotos.map((p, idx) => (
                      <div className="photo-thumb" key={idx}>
                        <img src={p.preview} alt={`Proof ${idx + 1}`} />
                        <button
                          type="button"
                          className="photo-remove"
                          onClick={() => setProofPhotos((prev) => prev.filter((_, i) => i !== idx))}
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="field">
              <textarea
                rows={2}
                placeholder="Add a status note or resolution details"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>
            <button type="button" className="btn btn-success btn-sm" disabled={saving} onClick={handleUpdate}>
              {saving ? "Updating..." : "Update Status"}
            </button>
          </div>
        )}

        {/* Admin moderation: Merge duplicate or hide/flag spam */}
        {isAdmin && (onMerge || onFlag) && (
          <div className="panel" style={{ padding: 14, marginBottom: 14, background: "#f8fafc" }}>
            <p style={{ fontWeight: 600, fontSize: 13, margin: "0 0 8px" }}>Admin Moderation</p>
            {onMerge && (
              <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
                <input
                  value={mergeTargetId}
                  onChange={(e) => setMergeTargetId(e.target.value)}
                  placeholder="Merge into Primary Issue ID (e.g. CC-202501)"
                  style={{ flex: 1, padding: "7px 10px", borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 13 }}
                />
                <button type="button" className="btn btn-outline btn-sm" disabled={saving || !mergeTargetId.trim()} onClick={handleMerge}>
                  Merge
                </button>
              </div>
            )}
            {onFlag && (
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <input
                  value={flagReason}
                  onChange={(e) => setFlagReason(e.target.value)}
                  placeholder="Reason (e.g. spam / duplicate)"
                  style={{ flex: 1, minWidth: 160, padding: "7px 10px", borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 13 }}
                />
                <button
                  type="button"
                  className={`btn btn-sm ${issue.isHidden ? "btn-success" : "btn-danger"}`}
                  disabled={saving}
                  onClick={() => handleFlag(!issue.isHidden)}
                >
                  {issue.isHidden ? "Restore Report" : "Hide as Spam"}
                </button>
              </div>
            )}
          </div>
        )}

        <p style={{ fontWeight: 600, fontSize: 13, marginBottom: 10 }}>Activity Timeline</p>
        <div className="timeline">
          {(issue.timeline || []).map((t, idx) => (
            <div className="timeline-item" key={idx}>
              <div className="timeline-dot" />
              <div className="timeline-content">
                <div className="t-status">
                  {t.status} {t.by ? <span className="muted-sm">· by {t.by}</span> : null}
                </div>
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

import { useState } from "react";
import Modal from "./Modal";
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
  const [proofPhotos, setProofPhotos] = useState([]);
  const [actionError, setActionError] = useState("");
  const [saving, setSaving] = useState(false);

  const [confirmMode, setConfirmMode] = useState(null);
  const [rating, setRating] = useState(5);
  const [feedback, setFeedback] = useState("");

  const [mergeTargetId, setMergeTargetId] = useState("");
  const [flagReason, setFlagReason] = useState("");

  const beforeImages = issue.images?.length ? issue.images : issue.image ? [issue.image] : [FALLBACK_IMG];
  const afterImages = issue.resolutionProof?.images || [];
  const locText = typeof issue.location === "string" ? issue.location : issue.location?.address || issue.locationText || "";
  const isOwner = currentUser && issue.reporterId === currentUser.id;
  const hasUpvoted = currentUser && issue.upvotes?.includes(currentUser.id);
  const canCitizenReview =
    onConfirm && isOwner && issue.status === "Resolved" && !issue.citizenConfirmation?.confirmed;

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
        proofUrls = USE_MOCK
          ? proofPhotos.map((p) => p.preview)
          : await uploadImages(proofPhotos.map((p) => p.file));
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
      setActionError("Please explain why the issue needs to be reopened.");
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
    <Modal title={`${issue.id} — ${issue.title}`} onClose={onClose} maxWidth={680}>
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

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginTop: 16 }}>
        <span className="muted-sm">
          {issue.department} Department · {issue.category}
        </span>
        <StatusBadge status={issue.status} />
      </div>

      <p style={{ fontSize: "0.95rem", margin: "10px 0" }}>{issue.description}</p>
      {issue.voiceNoteText && (
        <div className="info-hint" style={{ marginBottom: 12 }}>
          Voice note transcript: &ldquo;{issue.voiceNoteText}&rdquo;
        </div>
      )}

      <p className="muted-sm" style={{ margin: "0 0 12px" }}>
        Location: <strong>{locText}</strong>
        {issue.location?.ward ? ` · ${issue.location.ward}` : ""}
        {issue.location?.zone ? ` (${issue.location.zone})` : ""}
      </p>

      <div className="badge-row">
        <PriorityBadge priority={issue.priority} />
        <SlaBadge issue={issue} />
        <span className="badge badge-neutral">Reported by: {issue.reportedBy}</span>
        {issue.assignedTo && <span className="badge badge-neutral">Assigned: {issue.assignedTo}</span>}
        {issue.isFlagged && <span className="badge status-danger">Flagged</span>}
        {onUpvote && (
          <button
            type="button"
            className={`upvote-chip ${hasUpvoted ? "active" : ""}`}
            onClick={() => onUpvote(issue.id)}
          >
            ▲ {issue.upvoteCount ?? issue.upvotes?.length ?? 0} {hasUpvoted ? "Upvoted" : "Upvote"}
          </button>
        )}
      </div>

      {issue.priorityReason && (
        <p className="muted-sm" style={{ marginTop: -6, marginBottom: 12 }}>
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
          <strong>Citizen Confirmed Resolution</strong>
          {issue.citizenConfirmation.rating && <span> · {issue.citizenConfirmation.rating}/5</span>}
          {issue.citizenConfirmation.feedback && (
            <div className="muted-sm" style={{ marginTop: 4 }}>&ldquo;{issue.citizenConfirmation.feedback}&rdquo;</div>
          )}
        </div>
      )}

      {actionError && <div className="error-banner" role="alert">{actionError}</div>}

      {canCitizenReview && (
        <div className="proof-note-box confirmed" style={{ padding: 14 }}>
          <p style={{ fontWeight: 700, fontSize: "0.9rem", margin: "0 0 8px" }}>
            Was this issue properly resolved?
          </p>
          {!confirmMode ? (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button type="button" className="btn btn-success btn-sm" onClick={() => setConfirmMode("confirm")}>
                ✓ Confirm &amp; Rate
              </button>
              <button type="button" className="btn btn-danger btn-sm" onClick={() => setConfirmMode("reopen")}>
                ↻ Reopen Issue
              </button>
            </div>
          ) : (
            <div>
              {confirmMode === "confirm" && (
                <div className="field">
                  <label>Rating</label>
                  <div className="star-row" role="group" aria-label="Resolution rating">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        className={`star-btn ${star <= rating ? "active" : ""}`}
                        onClick={() => setRating(star)}
                        aria-label={`${star} star${star > 1 ? "s" : ""}`}
                        aria-pressed={star === rating}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div className="field">
                <label htmlFor="citizen-decision-note">
                  {confirmMode === "reopen" ? "Reason for reopening *" : "Feedback (optional)"}
                </label>
                <textarea
                  id="citizen-decision-note"
                  rows={2}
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

      {assignableWorkers && onAssign && (
        <div className="form-section">
          <div className="form-section-title" style={{ paddingLeft: 0 }}>Assign / Reassign Worker</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <label htmlFor="modal-assign-worker" className="sr-only">Select worker</label>
            <select
              id="modal-assign-worker"
              value={worker}
              onChange={(e) => setWorker(e.target.value)}
              style={{ flex: 1, minWidth: 180 }}
            >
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

      {statusOptions && onUpdateStatus && (
        <div className="form-section">
          <div className="form-section-title" style={{ paddingLeft: 0 }}>Update Status</div>
          <div className="field">
            <label htmlFor="modal-status-select">Status</label>
            <select id="modal-status-select" value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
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
                  Capture / Upload After Photo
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
                        aria-label={`Remove proof photo ${idx + 1}`}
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
            <label htmlFor="modal-status-note">Note / Resolution Details</label>
            <textarea
              id="modal-status-note"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>
          <button type="button" className="btn btn-success btn-sm" disabled={saving} onClick={handleUpdate}>
            {saving ? "Updating..." : "Update Status"}
          </button>
        </div>
      )}

      {isAdmin && (onMerge || onFlag) && (
        <div className="form-section" style={{ background: "var(--surface-alt)" }}>
          <div className="form-section-title" style={{ paddingLeft: 0 }}>Admin Moderation</div>
          {onMerge && (
            <div className="field" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <label htmlFor="modal-merge-id" className="sr-only">Primary Issue ID</label>
              <input
                id="modal-merge-id"
                value={mergeTargetId}
                onChange={(e) => setMergeTargetId(e.target.value)}
                placeholder="Primary Issue ID to merge into (e.g. CC-202501)"
                style={{ flex: 1, minWidth: 200 }}
              />
              <button type="button" className="btn btn-outline btn-sm" disabled={saving || !mergeTargetId.trim()} onClick={handleMerge}>
                Merge Duplicate
              </button>
            </div>
          )}
          {onFlag && (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <label htmlFor="modal-flag-reason" className="sr-only">Moderation reason</label>
              <input
                id="modal-flag-reason"
                value={flagReason}
                onChange={(e) => setFlagReason(e.target.value)}
                placeholder="Reason (e.g. spam / duplicate)"
                style={{ flex: 1, minWidth: 180 }}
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

      <h3 style={{ fontSize: "1rem", margin: "16px 0 8px", color: "var(--text)" }}>Activity Timeline</h3>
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
    </Modal>
  );
}

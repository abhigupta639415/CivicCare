import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../components/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import {
  CATEGORIES,
  USE_MOCK,
  checkDuplicates,
  classifyPreview,
  createIssue,
  toggleUpvote,
  uploadImages,
} from "../../api";
import LocationPickerMap from "../../components/LocationPickerMap";
import VoiceInputButton from "../../components/VoiceInputButton";
import { PriorityBadge } from "../../components/Badges";
import { compressImage, fileToDataUrl } from "../../utils/imageCompress";
import { enqueueReport } from "../../utils/offlineQueue";
import { RANCHI_CENTER } from "../../utils/leafletIcons";

const MAX_IMAGES = 3;

export default function ReportIssue() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    category: CATEGORIES[0],
    description: "",
    address: "",
    ward: "",
    zone: "",
    lat: RANCHI_CENTER[0],
    lng: RANCHI_CENTER[1],
    voiceNoteText: "",
  });

  const [photos, setPhotos] = useState([]); // { file, preview }
  const [prediction, setPrediction] = useState(null);
  const [duplicates, setDuplicates] = useState([]);
  const [ignoreDupes, setIgnoreDupes] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(null);
  const [queuedNotice, setQueuedNotice] = useState(false);
  const [error, setError] = useState("");

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  // Live server-side/rule-based classification preview (debounced)
  useEffect(() => {
    const combined = `${form.title} ${form.description}`.trim();
    if (combined.length < 6) {
      setPrediction(null);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await classifyPreview({
          title: form.title,
          description: form.description,
          category: form.category,
        });
        setPrediction(res);
      } catch {
        // Silent — server will still classify on submit
      }
    }, 450);
    return () => clearTimeout(timer);
  }, [form.title, form.description, form.category]);

  // Pre-submit duplicate check when user has typed details & location
  useEffect(() => {
    if (form.title.trim().length < 5 || ignoreDupes) return;
    const timer = setTimeout(async () => {
      try {
        const res = await checkDuplicates({
          category: prediction?.category || form.category,
          lat: form.lat,
          lng: form.lng,
          title: form.title,
          description: form.description,
        });
        setDuplicates(res || []);
      } catch {
        // ignore offline errors
      }
    }, 700);
    return () => clearTimeout(timer);
  }, [form.title, form.description, form.category, form.lat, form.lng, prediction?.category, ignoreDupes]);

  async function handleFiles(e) {
    const selected = Array.from(e.target.files || []);
    if (!selected.length) return;
    setError("");

    const remaining = MAX_IMAGES - photos.length;
    if (remaining <= 0) {
      setError(`You can attach up to ${MAX_IMAGES} photos.`);
      return;
    }

    const picked = selected.slice(0, remaining);
    const processed = await Promise.all(
      picked.map(async (file) => {
        const compressed = await compressImage(file);
        const preview = await fileToDataUrl(compressed);
        return { file: compressed, preview };
      })
    );
    setPhotos((prev) => [...prev, ...processed]);
    e.target.value = "";
  }

  function removePhoto(idx) {
    setPhotos((prev) => prev.filter((_, i) => i !== idx));
  }

  function handleVoiceTranscript(text) {
    setForm((f) => ({
      ...f,
      description: f.description ? `${f.description} ${text}` : text,
      voiceNoteText: f.voiceNoteText ? `${f.voiceNoteText} ${text}` : text,
    }));
  }

  function handleLocationChange(loc) {
    setForm((f) => ({
      ...f,
      lat: loc.lat ?? f.lat,
      lng: loc.lng ?? f.lng,
      address: loc.address !== undefined ? loc.address : f.address,
      ward: loc.ward !== undefined ? loc.ward : f.ward,
      zone: loc.zone !== undefined ? loc.zone : f.zone,
    }));
  }

  async function handleUpvoteExisting(issueId) {
    try {
      await toggleUpvote(issueId, user.id);
      navigate("/citizen/map");
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!form.address.trim()) {
      setError("Please select a pin on the map or enter a street address / landmark.");
      return;
    }

    setSubmitting(true);
    try {
      let imageUrls = [];
      if (photos.length > 0) {
        if (!navigator.onLine) {
          imageUrls = photos.map((p) => p.preview);
        } else if (USE_MOCK) {
          imageUrls = photos.map((p) => p.preview);
        } else {
          imageUrls = await uploadImages(photos.map((p) => p.file));
        }
      }

      const payload = {
        title: form.title.trim(),
        category: prediction?.category || form.category,
        description: form.description.trim(),
        voiceNoteText: form.voiceNoteText,
        images: imageUrls,
        location: {
          lat: form.lat,
          lng: form.lng,
          address: form.address.trim(),
          ward: form.ward,
          zone: form.zone,
        },
        reportedBy: user.name,
        reporterId: user.id,
      };

      if (!navigator.onLine) {
        enqueueReport(payload);
        setQueuedNotice(true);
        return;
      }

      const issue = await createIssue(payload);
      setSuccess(issue);
    } catch (err) {
      if (err.isNetworkError) {
        enqueueReport({
          title: form.title.trim(),
          category: prediction?.category || form.category,
          description: form.description.trim(),
          voiceNoteText: form.voiceNoteText,
          images: photos.map((p) => p.preview),
          location: {
            lat: form.lat,
            lng: form.lng,
            address: form.address.trim(),
            ward: form.ward,
            zone: form.zone,
          },
          reportedBy: user.name,
          reporterId: user.id,
        });
        setQueuedNotice(true);
      } else {
        setError(err.message);
      }
    } finally {
      setSubmitting(false);
    }
  }

  function resetForm() {
    setSuccess(null);
    setQueuedNotice(false);
    setDuplicates([]);
    setIgnoreDupes(false);
    setPrediction(null);
    setPhotos([]);
    setForm({
      title: "",
      category: CATEGORIES[0],
      description: "",
      address: "",
      ward: "",
      zone: "",
      lat: RANCHI_CENTER[0],
      lng: RANCHI_CENTER[1],
      voiceNoteText: "",
    });
  }

  if (queuedNotice) {
    return (
      <DashboardLayout title="Report an Issue">
        <div className="panel" style={{ textAlign: "center", padding: 48 }}>
          <div style={{ fontSize: 44 }}>📶</div>
          <h2>Saved Offline — Will Sync Automatically</h2>
          <p className="muted-p">
            You appear to be offline. Your report has been saved locally and will be submitted automatically when you reconnect.
          </p>
          <div className="btn-row-center">
            <button className="btn btn-outline" onClick={resetForm}>Report Another</button>
            <button className="btn btn-primary" style={{ width: "auto" }} onClick={() => navigate("/citizen/complaints")}>
              Go to My Complaints
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (success) {
    return (
      <DashboardLayout title="Report an Issue">
        <div className="panel" style={{ textAlign: "center", padding: 48 }}>
          <div style={{ fontSize: 44 }}>✅</div>
          <h2>Issue Reported Successfully!</h2>
          <p style={{ color: "var(--muted)", maxWidth: 460, margin: "8px auto 14px" }}>
            Your complaint <b>{success.id}</b> has been routed to the <b>{success.department}</b> department
            {success.assignedTo ? ` (${success.assignedTo})` : ""}.
          </p>
          <div style={{ display: "inline-flex", gap: 8, alignItems: "center", marginBottom: 16 }}>
            <PriorityBadge priority={success.priority} />
            {success.priorityReason && <span className="muted-sm">{success.priorityReason}</span>}
          </div>
          <div className="btn-row-center">
            <button className="btn btn-outline" onClick={resetForm}>Report Another</button>
            <button className="btn btn-primary" style={{ width: "auto" }} onClick={() => navigate("/citizen/complaints")}>
              View My Complaints
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title="Report an Issue"
      subtitle="Attach a photo, pin the exact GPS location, or speak your complaint in English or Hindi"
    >
      <div className="panel" style={{ maxWidth: 780 }}>
        {error && <div className="error-banner" role="alert">{error}</div>}

        <form onSubmit={handleSubmit}>
          <fieldset className="form-section">
            <legend>1. Issue Details</legend>
            <div className="field">
              <label htmlFor="issue-title">Issue Title <span className="req-mark">*</span></label>
              <input
                id="issue-title"
                required
                minLength={4}
                maxLength={160}
                value={form.title}
                onChange={(e) => update("title", e.target.value)}
                placeholder="e.g. Open manhole near station / सड़क पर बड़ा गड्ढा"
              />
            </div>

            <div className="form-row-2">
              <div className="field">
                <label htmlFor="issue-category">Category</label>
                <select
                  id="issue-category"
                  value={form.category}
                  onChange={(e) => update("category", e.target.value)}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="issue-ward">Ward / Zone (auto-detected)</label>
                <input
                  id="issue-ward"
                  value={[form.ward, form.zone].filter(Boolean).join(" · ")}
                  onChange={(e) => update("ward", e.target.value)}
                  placeholder="e.g. Ward 12 · Zone B - Central"
                />
              </div>
            </div>

            {prediction && (
              <div
                className={`classifier-banner ${prediction.priority === "Critical" ? "critical" : ""}`}
                role="status"
                aria-live="polite"
              >
                <div>
                  <strong>Auto-Triage:</strong> {prediction.category} → <b>{prediction.department}</b>
                  <div className="muted-sm">{prediction.reason}</div>
                </div>
                <PriorityBadge priority={prediction.priority} />
              </div>
            )}
          </fieldset>

          <fieldset className="form-section">
            <legend>2. Location &amp; Map Pin</legend>
            <div className="field">
              <LocationPickerMap lat={form.lat} lng={form.lng} onChange={handleLocationChange} />
            </div>

            <div className="field">
              <label htmlFor="issue-address">Address / Landmark <span className="req-mark">*</span></label>
              <input
                id="issue-address"
                required
                value={form.address}
                onChange={(e) => update("address", e.target.value)}
                placeholder="e.g. Lalpur Chowk, near Axis Bank, Ranchi"
              />
            </div>
          </fieldset>

          <fieldset className="form-section">
            <legend>3. Description &amp; Voice Note</legend>
            <div className="field">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 6 }}>
                <label htmlFor="issue-desc" style={{ margin: 0 }}>Description <span className="req-mark">*</span></label>
                <VoiceInputButton onTranscript={handleVoiceTranscript} disabled={submitting} />
              </div>
              <textarea
                id="issue-desc"
                required
                minLength={8}
                rows={4}
                value={form.description}
                onChange={(e) => update("description", e.target.value)}
                placeholder="Describe what happened, landmarks nearby, or safety risk..."
              />
              {form.voiceNoteText && (
                <div className="info-hint">Captured from voice note: &ldquo;{form.voiceNoteText}&rdquo;</div>
              )}
            </div>
          </fieldset>

          {duplicates.length > 0 && !ignoreDupes && (
            <div className="duplicate-alert" role="region" aria-label="Possible duplicate reports">
              <div className="dup-header">
                <strong>Possible duplicate report found nearby</strong>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setIgnoreDupes(true)}
                >
                  Submit new anyway
                </button>
              </div>
              <p className="muted-sm" style={{ margin: "4px 0 10px" }}>
                Upvoting an existing report raises its priority and avoids duplicate work.
              </p>
              {duplicates.map(({ issue, distanceMeters }) => (
                <div className="dup-item" key={issue.id}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: "0.875rem" }}>{issue.title}</div>
                    <div className="muted-sm">
                      {issue.id} · {distanceMeters}m away · {issue.status} · ▲ {issue.upvoteCount || 0} upvotes
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    style={{ width: "auto" }}
                    onClick={() => handleUpvoteExisting(issue.id)}
                  >
                    ▲ Upvote Instead
                  </button>
                </div>
              ))}
            </div>
          )}

          <fieldset className="form-section">
            <legend>4. Photo Evidence</legend>
            <div className="field" style={{ marginBottom: 0 }}>
              <div className="upload-actions">
                <label className="btn btn-outline btn-sm" style={{ margin: 0 }}>
                  Take Photo
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleFiles}
                    hidden
                    disabled={photos.length >= MAX_IMAGES}
                  />
                </label>
                <label className="btn btn-outline btn-sm" style={{ margin: 0 }}>
                  Upload Photos
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFiles}
                    hidden
                    disabled={photos.length >= MAX_IMAGES}
                  />
                </label>
                <span className="muted-sm">{photos.length}/{MAX_IMAGES} attached (max 3, auto-compressed)</span>
              </div>
              {photos.length > 0 && (
                <div className="photo-grid">
                  {photos.map((p, idx) => (
                    <div className="photo-thumb" key={idx}>
                      <img src={p.preview} alt={`Attachment ${idx + 1}`} />
                      <button
                        type="button"
                        className="photo-remove"
                        onClick={() => removePhoto(idx)}
                        aria-label={`Remove photo ${idx + 1}`}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </fieldset>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? "Submitting Report..." : "Submit Report"}
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
}

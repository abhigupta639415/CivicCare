import { useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../components/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { createIssue, CATEGORIES } from "../../api";

const PLACEHOLDER_IMAGES = {
  "Pothole / Roads": "https://images.unsplash.com/photo-1604871000636-074fa5117945?w=600&q=60",
  "Garbage / Sanitation": "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=600&q=60",
  "Water Leakage": "https://images.unsplash.com/photo-1591926092569-e0f0c1660c4f?w=600&q=60",
  "Streetlight / Electrical": "https://images.unsplash.com/photo-1542401886-65d6c61db217?w=600&q=60",
  Drainage: "https://images.unsplash.com/photo-1620121478247-ec786b9be2fa?w=600&q=60",
  Other: "https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=600&q=60",
};

export default function ReportIssue() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "",
    category: CATEGORIES[0],
    description: "",
    location: "",
    priority: "Medium",
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState("");

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const issue = await createIssue({
        ...form,
        reportedBy: user.name,
        reporterId: user.id,
        image: PLACEHOLDER_IMAGES[form.category],
        lat: 28.6139,
        lng: 77.209,
      });
      setSuccess(issue);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    return (
      <DashboardLayout title="Report an Issue">
        <div className="panel" style={{ textAlign: "center", padding: 50 }}>
          <div style={{ fontSize: 44 }}>✅</div>
          <h2>Issue Reported Successfully!</h2>
          <p style={{ color: "#6b7280" }}>
            Your complaint <b>{success.id}</b> has been routed to the <b>{success.department}</b> department.
          </p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: 18 }}>
            <button className="btn btn-outline" onClick={() => { setSuccess(null); setForm({ title: "", category: CATEGORIES[0], description: "", location: "", priority: "Medium" }); }}>
              Report Another
            </button>
            <button className="btn btn-primary" onClick={() => navigate("/citizen/complaints")}>
              View My Complaints
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Report an Issue" subtitle="Help us keep your neighborhood safe and clean">
      <div className="panel" style={{ maxWidth: 640 }}>
        {error && <div className="error-banner">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Issue Title</label>
            <input required value={form.title} onChange={(e) => update("title", e.target.value)} placeholder="e.g. Pothole near main market" />
          </div>

          <div className="form-row-2">
            <div className="field">
              <label>Category</label>
              <select value={form.category} onChange={(e) => update("category", e.target.value)}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Priority</label>
              <select value={form.priority} onChange={(e) => update("priority", e.target.value)}>
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
            </div>
          </div>

          <div className="field">
            <label>Location</label>
            <input required value={form.location} onChange={(e) => update("location", e.target.value)} placeholder="e.g. Sector 12, near bus stop" />
          </div>

          <div className="field">
            <label>Description</label>
            <textarea required rows={4} value={form.description} onChange={(e) => update("description", e.target.value)} placeholder="Describe the issue in detail..." />
          </div>

          <div className="field">
            <label>Photo (preview only — demo)</label>
            <input type="file" accept="image/*" />
            <img src={PLACEHOLDER_IMAGES[form.category]} alt="preview" className="preview-img" />
          </div>

          <button className="btn btn-primary" disabled={submitting}>
            {submitting ? "Submitting..." : "Submit Report"}
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
}

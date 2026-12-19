import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MapContainer, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet.markercluster";
import "leaflet.heat";
import DashboardLayout from "../components/DashboardLayout";
import { useAuth } from "../context/AuthContext";
import { CATEGORIES, DEPARTMENTS, getPublicIssues, toggleUpvote } from "../api";
import { RANCHI_CENTER, getIssueMarkerIcon } from "../utils/leafletIcons";
import { EmptyState, Loading } from "../components/IssueCard";

function ClusterLayer({ issues, onSelect }) {
  const map = useMap();

  useEffect(() => {
    const group = L.markerClusterGroup({ showCoverageOnHover: false, maxClusterRadius: 48 });
    issues.forEach((issue) => {
      const lat = issue.location?.lat ?? issue.lat;
      const lng = issue.location?.lng ?? issue.lng;
      if (typeof lat !== "number" || typeof lng !== "number") return;

      const marker = L.marker([lat, lng], { icon: getIssueMarkerIcon(issue) });
      const popupEl = document.createElement("div");
      popupEl.style.minWidth = "190px";
      popupEl.innerHTML = `
        <div style="font-weight:700;font-size:13px;margin-bottom:4px;">${escapeHtml(issue.title)}</div>
        <div style="font-size:12px;color:#6b7280;margin-bottom:4px;">${escapeHtml(issue.category)} · ${escapeHtml(issue.status)}</div>
        <div style="font-size:12px;margin-bottom:6px;">Priority: <b>${escapeHtml(issue.priority)}</b> · ▲ ${issue.upvoteCount ?? issue.upvotes?.length ?? 0}</div>
      `;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = "Inspect / Upvote";
      btn.className = "btn btn-primary btn-sm";
      btn.style.width = "100%";
      btn.onclick = () => onSelect(issue);
      popupEl.appendChild(btn);

      marker.bindPopup(popupEl);
      group.addLayer(marker);
    });

    map.addLayer(group);
    return () => {
      map.removeLayer(group);
    };
  }, [issues, map, onSelect]);

  return null;
}

function HeatLayer({ issues }) {
  const map = useMap();

  useEffect(() => {
    const points = issues
      .filter((i) => typeof (i.location?.lat ?? i.lat) === "number" && typeof (i.location?.lng ?? i.lng) === "number")
      .map((i) => {
        const weight = i.priority === "Critical" ? 1.0 : i.priority === "High" ? 0.8 : i.priority === "Medium" ? 0.55 : 0.35;
        return [i.location?.lat ?? i.lat, i.location?.lng ?? i.lng, weight];
      });

    const layer = L.heatLayer(points, {
      radius: 28,
      blur: 18,
      maxZoom: 16,
      gradient: { 0.25: "#2563eb", 0.55: "#f59e0b", 0.85: "#dc2626", 1.0: "#7f1d1d" },
    });
    layer.addTo(map);
    return () => {
      map.removeLayer(layer);
    };
  }, [issues, map]);

  return null;
}

function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export default function PublicMap() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [issues, setIssues] = useState(null);
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");
  const [department, setDepartment] = useState("All");
  const [priority, setPriority] = useState("All");
  const [mode, setMode] = useState("cluster"); // "cluster" | "heat"
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");

  const isAdmin = user?.role === "municipal";

  useEffect(() => {
    setError("");
    getPublicIssues({ category, status, department, priority })
      .then(setIssues)
      .catch((err) => {
        setError(err.message);
        setIssues([]);
      });
  }, [category, status, department, priority]);

  async function handleUpvote(id) {
    if (!user) {
      navigate("/login");
      return;
    }
    try {
      const updated = await toggleUpvote(id, user.id);
      setIssues((prev) => prev.map((i) => (i.id === id ? updated : i)));
      if (selected?.id === id) setSelected(updated);
    } catch (err) {
      setError(err.message);
    }
  }

  const content = (
    <>
      {error && <div className="error-banner" role="alert">{error}</div>}
      <div className="panel" style={{ padding: 16 }}>
        <div className="filters-row" style={{ marginBottom: 12, alignItems: "center" }}>
          <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category">
            <option value="All">All Categories</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={department} onChange={(e) => setDepartment(e.target.value)} aria-label="Filter by department">
            <option value="All">All Departments</option>
            {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>
          <select value={priority} onChange={(e) => setPriority(e.target.value)} aria-label="Filter by priority">
            <option value="All">All Priorities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          <div style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
            <button
              type="button"
              className={`btn btn-sm ${mode === "cluster" ? "btn-primary" : "btn-outline"}`}
              style={{ width: "auto" }}
              onClick={() => setMode("cluster")}
            >
              📍 Clusters
            </button>
            {isAdmin && (
              <button
                type="button"
                className={`btn btn-sm ${mode === "heat" ? "btn-primary" : "btn-outline"}`}
                style={{ width: "auto" }}
                onClick={() => setMode("heat")}
              >
                🔥 Heatmap
              </button>
            )}
          </div>
        </div>

        {!issues ? (
          <Loading label="Loading Ranchi issue map..." />
        ) : (
          <div className="map-box" style={{ height: 480 }}>
            <MapContainer center={RANCHI_CENTER} zoom={12} style={{ height: "100%", width: "100%" }}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {mode === "heat" ? (
                <HeatLayer issues={issues} />
              ) : (
                <ClusterLayer issues={issues} onSelect={setSelected} />
              )}
            </MapContainer>
          </div>
        )}

        <div className="map-legend">
          <span><i style={{ background: "#7f1d1d" }} /> Critical</span>
          <span><i style={{ background: "#dc2626" }} /> High</span>
          <span><i style={{ background: "#f59e0b" }} /> Medium</span>
          <span><i style={{ background: "#2563eb" }} /> Low</span>
          <span><i style={{ background: "#16a34a" }} /> Resolved</span>
          <span className="muted-sm" style={{ marginLeft: "auto" }}>
            Showing {issues ? issues.length : 0} public reports
          </span>
        </div>
      </div>

      {selected && (
        <div className="panel" style={{ borderLeft: "4px solid #2563eb" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
            <div>
              <h3 style={{ margin: "0 0 4px" }}>{selected.title}</h3>
              <div className="muted-sm">
                {selected.id} · {selected.category} · {selected.department} · {selected.status}
              </div>
              <p style={{ fontSize: 13.5, margin: "8px 0" }}>{selected.description}</p>
              <div className="muted-sm">
                📍 {typeof selected.location === "string" ? selected.location : selected.location?.address || selected.locationText}
              </div>
            </div>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setSelected(null)}>✕</button>
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 12, alignItems: "center", flexWrap: "wrap" }}>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              style={{ width: "auto" }}
              onClick={() => handleUpvote(selected.id)}
            >
              ▲ {user ? "Upvote Issue" : "Sign in to Upvote"} ({selected.upvoteCount ?? selected.upvotes?.length ?? 0})
            </button>
            <span className="muted-sm">Upvotes boost issue priority for faster resolution.</span>
          </div>
        </div>
      )}

      {issues && issues.length === 0 && <EmptyState text="No public issues match these filters." />}
    </>
  );

  if (user) {
    return (
      <DashboardLayout
        title="Public Issue Map"
        subtitle={isAdmin ? "Live clustered view and priority heatmap across Ranchi" : "Explore civic issues reported nearby and upvote to prioritize"}
      >
        {content}
      </DashboardLayout>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <header className="public-topbar">
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span className="dot" style={{ width: 10, height: 10, borderRadius: "50%", background: "#2563eb", display: "inline-block" }} />
          <strong>CivicCare · Ranchi Public Issue Map</strong>
        </div>
        <Link to="/login" className="btn btn-primary btn-sm" style={{ width: "auto" }}>Sign In / Report Issue</Link>
      </header>
      <main style={{ maxWidth: 1180, margin: "0 auto", padding: "22px 20px" }}>{content}</main>
    </div>
  );
}

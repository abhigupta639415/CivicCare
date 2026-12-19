import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapContainer, TileLayer, useMap } from "react-leaflet";
import L, { createClusterGroup, createHeatLayer } from "../lib/leaflet";
import AppShell from "../components/AppShell";
import { useAuth } from "../context/AuthContext";
import { CATEGORIES, DEPARTMENTS, getPublicIssues, toggleUpvote } from "../api";
import { RANCHI_CENTER, getIssueMarkerIcon, getMapPalette } from "../utils/leafletIcons";
import { EmptyState, Loading } from "../components/IssueCard";
import { StatusBadge, PriorityBadge } from "../components/Badges";
import { getRoleHome } from "../utils/roles";

function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function ClusterLayer({ issues, onSelect }) {
  const map = useMap();

  useEffect(() => {
    const group = createClusterGroup({ showCoverageOnHover: false, maxClusterRadius: 48 });
    issues.forEach((issue) => {
      const lat = issue.location?.lat ?? issue.lat;
      const lng = issue.location?.lng ?? issue.lng;
      if (typeof lat !== "number" || typeof lng !== "number") return;

      const marker = L.marker([lat, lng], { icon: getIssueMarkerIcon(issue) });
      const popupEl = document.createElement("div");
      popupEl.style.minWidth = "190px";
      popupEl.innerHTML = `
        <div style="font-weight:700;font-size:13px;margin-bottom:4px;">${escapeHtml(issue.title)}</div>
        <div style="font-size:12px;opacity:0.8;margin-bottom:4px;">${escapeHtml(issue.category)} · ${escapeHtml(issue.status)}</div>
        <div style="font-size:12px;margin-bottom:8px;">Priority: <b>${escapeHtml(issue.priority)}</b> · ▲ ${issue.upvoteCount ?? issue.upvotes?.length ?? 0}</div>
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
      if (map.hasLayer(group)) {
        map.removeLayer(group);
      }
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

    const palette = getMapPalette();
    const layer = createHeatLayer(points, {
      radius: 34,
      blur: 22,
      minOpacity: 0.38,
      maxZoom: 13,
      gradient: { 0.25: palette.progress, 0.55: palette.medium, 0.85: palette.high, 1.0: palette.critical },
    });
    map.addLayer(layer);
    return () => {
      if (map.hasLayer(layer)) {
        map.removeLayer(layer);
      }
    };
  }, [issues, map]);

  return null;
}

export default function PublicMap() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [issues, setIssues] = useState(null);
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");
  const [department, setDepartment] = useState("All");
  const [priority, setPriority] = useState("All");
  const [mode, setMode] = useState("cluster");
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

  const breadcrumbs = user
    ? [{ label: "Dashboard", to: getRoleHome(user.role) }, { label: "Public Issue Map" }]
    : [{ label: "Home", to: "/login" }, { label: "Public Issue Map" }];

  return (
    <AppShell
      title="Public Issue Map"
      subtitle={
        isAdmin
          ? "Clustered geographic view and priority heatmap across Ranchi"
          : "Explore reported civic issues across Ranchi and upvote to prioritize resolution"
      }
      breadcrumbs={breadcrumbs}
      fullWidth
    >
      {error && <div className="error-banner" role="alert">{error}</div>}
      <div className="panel" style={{ padding: 16 }}>
        <div className="filters-row" style={{ marginBottom: 12 }}>
          <label htmlFor="map-cat" className="sr-only">Category</label>
          <select id="map-cat" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="All">All Categories</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <label htmlFor="map-dept" className="sr-only">Department</label>
          <select id="map-dept" value={department} onChange={(e) => setDepartment(e.target.value)}>
            <option value="All">All Departments</option>
            {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <label htmlFor="map-status" className="sr-only">Status</label>
          <select id="map-status" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>
          <label htmlFor="map-priority" className="sr-only">Priority</label>
          <select id="map-priority" value={priority} onChange={(e) => setPriority(e.target.value)}>
            <option value="All">All Priorities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          <div className="pill-group" role="group" aria-label="Map view mode" style={{ marginLeft: "auto" }}>
            <button
              type="button"
              className={`pill-btn ${mode === "cluster" ? "active" : ""}`}
              aria-pressed={mode === "cluster"}
              onClick={() => setMode("cluster")}
            >
              Clusters
            </button>
            {isAdmin && (
              <button
                type="button"
                className={`pill-btn ${mode === "heat" ? "active" : ""}`}
                aria-pressed={mode === "heat"}
                onClick={() => setMode("heat")}
              >
                Heatmap
              </button>
            )}
          </div>
        </div>

        {!issues ? (
          <Loading label="Loading Ranchi issue map..." />
        ) : (
          <div className="map-box" style={{ height: "70vh", minHeight: 500 }}>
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

        <div className="map-legend" aria-label="Map marker legend">
          <span><i className="legend-swatch legend-critical" /> Critical</span>
          <span><i className="legend-swatch legend-high" /> High</span>
          <span><i className="legend-swatch legend-medium" /> Medium / Pending</span>
          <span><i className="legend-swatch legend-progress" /> In Progress</span>
          <span><i className="legend-swatch legend-resolved" /> Resolved</span>
          <span className="muted-sm" style={{ marginLeft: "auto" }}>
            Showing {issues ? issues.length : 0} public reports
          </span>
        </div>
      </div>

      {selected && (
        <section className="panel" aria-label="Selected issue details">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
            <div>
              <h2 style={{ margin: "0 0 6px", fontSize: "1.15rem" }}>{selected.title}</h2>
              <div className="badge-row" style={{ marginBottom: 8 }}>
                <StatusBadge status={selected.status} />
                <PriorityBadge priority={selected.priority} />
                <span className="badge badge-neutral">{selected.id}</span>
                <span className="badge badge-neutral">{selected.department}</span>
              </div>
              <p style={{ fontSize: "0.95rem", margin: "6px 0" }}>{selected.description}</p>
              <div className="muted-sm">
                Location: {typeof selected.location === "string" ? selected.location : selected.location?.address || selected.locationText}
              </div>
            </div>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setSelected(null)} aria-label="Close selected issue panel">
              ✕
            </button>
          </div>
          <div style={{ display: "flex", gap: 12, marginTop: 14, alignItems: "center", flexWrap: "wrap" }}>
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
        </section>
      )}

      {issues && issues.length === 0 && <EmptyState icon="□" text="No public issues match these filters." />}
    </AppShell>
  );
}

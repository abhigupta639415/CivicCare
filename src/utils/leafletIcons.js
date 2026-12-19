import L from "../lib/leaflet";

const PRIORITY_COLORS = {
  Critical: "#7F1D1D",
  High: "#B91C1C",
  Medium: "#B45309",
  Low: "#0E5E6F",
};

const STATUS_COLORS = {
  Pending: "#B45309",
  "In Progress": "#1D4ED8",
  Resolved: "#15803D",
};

// SVG DivIcon avoids Vite broken-asset issues with Leaflet's default PNG markers.
export function createPinIcon(color = "#0E5E6F", size = 28) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${color}" stroke="#ffffff" stroke-width="1.8">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/>
    </svg>
  `;
  return L.divIcon({
    className: "civic-pin-icon",
    html: svg,
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -size + 2],
  });
}

export function getIssueMarkerIcon(issue) {
  const color = issue.status === "Resolved" ? STATUS_COLORS.Resolved : PRIORITY_COLORS[issue.priority] || "#0E5E6F";
  return createPinIcon(color, issue.priority === "Critical" ? 34 : 28);
}

export const RANCHI_CENTER = [23.3441, 85.3096];

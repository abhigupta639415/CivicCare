import L from "../lib/leaflet";

function readToken(name) {
  if (typeof window === "undefined" || typeof document === "undefined") return "";
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

export function getMapPalette() {
  return {
    critical: readToken("--map-critical") || "currentColor",
    high: readToken("--map-high") || "currentColor",
    medium: readToken("--map-medium") || "currentColor",
    progress: readToken("--map-progress") || "currentColor",
    resolved: readToken("--map-resolved") || "currentColor",
    primary: readToken("--primary") || "currentColor",
  };
}

// SVG DivIcon avoids Vite broken-asset issues with Leaflet's default PNG markers.
export function createPinIcon(color, size = 28) {
  const fill = color || readToken("--primary");
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill}" stroke="#ffffff" stroke-width="1.8">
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
  const palette = getMapPalette();
  let color = palette.progress;
  if (issue.status === "Resolved") {
    color = palette.resolved;
  } else if (issue.status === "Pending") {
    color = palette.medium;
  } else if (issue.priority === "Critical") {
    color = palette.critical;
  } else if (issue.priority === "High") {
    color = palette.high;
  }
  return createPinIcon(color, issue.priority === "Critical" ? 34 : 28);
}

export const RANCHI_CENTER = [23.3441, 85.3096];

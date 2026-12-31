import L from "../lib/leaflet";
import { getCategory, urgencyColor } from "./categories";

export const RANCHI_CENTER = [23.3441, 85.3096];

export const TILES = {
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
};

const CHECK = ["M5 12.5l4.5 4.5L19 7.5"];

const drawing = (paths) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths
    .map((d) => `<path d="${d}"/>`)
    .join("")}</svg>`;

/** A pin with the kind of problem on it. `delay` staggers the drop when many land at once. */
export function createPinIcon({ category, color, size = 38, isFixed = false, isUrgent = false, delay = 0 }) {
  const paths = isFixed ? CHECK : getCategory(category).icon;
  return L.divIcon({
    className: "map-pin",
    html: `<span class="map-pin__drop" data-urgent="${isUrgent}" style="--pin:${color};--delay:${delay}ms"><span class="map-pin__body">${drawing(paths)}</span></span>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size * 1.2],
  });
}

export function getIssueMarkerIcon(issue, options = {}) {
  const isFixed = issue.status === "Resolved";
  const isUrgent = !isFixed && issue.priority === "Critical";
  return createPinIcon({
    category: issue.category,
    color: urgencyColor(issue),
    size: isUrgent ? 44 : 38,
    isFixed,
    isUrgent,
    ...options,
  });
}

const RANK = { Critical: 4, High: 3, Medium: 2, Low: 1 };

/** A group of pins takes the colour of the most urgent open report inside it. */
export function createClusterIcon(cluster) {
  const issues = cluster.getAllChildMarkers().map((marker) => marker.options.issue);
  const rank = (issue) => (issue.status === "Resolved" ? 0 : RANK[issue.priority] || 2);
  const worst = issues.reduce((a, b) => (rank(b) > rank(a) ? b : a));
  const size = 40 + Math.min(issues.length, 20);
  return L.divIcon({
    className: "map-pin",
    html: `<span class="map-cluster" style="--pin:${urgencyColor(worst)};width:${size}px;height:${size}px">${issues.length}</span>`,
    iconSize: [size, size],
  });
}

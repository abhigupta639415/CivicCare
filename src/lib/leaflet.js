import L from "./leaflet-global";
import { MarkerClusterGroup } from "leaflet.markercluster";
import { HeatLayer } from "leaflet.heat";
// leaflet.markercluster v2.0.0 ships MarkerCluster.Default.css (no separate MarkerCluster.css)
import "leaflet.markercluster/dist/MarkerCluster.Default.css";

// leaflet.markercluster@2.0.0 and leaflet.heat@1.0.1 are pure ESM modules that export
// classes instead of mutating global L. Attach factory helpers once so production builds
// never throw "L.markerClusterGroup is not a function" or "L.heatLayer is not a function".
if (typeof MarkerClusterGroup === "function" && typeof L.markerClusterGroup !== "function") {
  L.MarkerClusterGroup = MarkerClusterGroup;
  L.markerClusterGroup = (options) => new MarkerClusterGroup(options);
}

if (typeof HeatLayer === "function" && typeof L.heatLayer !== "function") {
  L.HeatLayer = HeatLayer;
  L.heatLayer = (latlngs, options) => new HeatLayer(latlngs, options);
}

export function createClusterGroup(options = {}) {
  if (typeof L.markerClusterGroup === "function") {
    return L.markerClusterGroup(options);
  }
  if (typeof MarkerClusterGroup === "function") {
    return new MarkerClusterGroup(options);
  }
  console.warn("[CivicCare] MarkerClusterGroup unavailable; falling back to L.layerGroup().");
  return L.layerGroup();
}

export function createHeatLayer(points = [], options = {}) {
  if (typeof L.heatLayer === "function") {
    return L.heatLayer(points, options);
  }
  if (typeof HeatLayer === "function") {
    return new HeatLayer(points, options);
  }
  console.warn("[CivicCare] HeatLayer unavailable; falling back to L.layerGroup().");
  return L.layerGroup();
}

export { MarkerClusterGroup, HeatLayer };
export default L;

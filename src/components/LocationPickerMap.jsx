import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from "react-leaflet";
import { Crosshair } from "lucide-react";
import { createPinIcon, RANCHI_CENTER } from "../utils/leafletIcons";
import { reverseGeocode } from "../api";

const pinIcon = createPinIcon("#0E5E6F", 34);

function MapRecenter({ center }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, Math.max(map.getZoom(), 15), { animate: true });
  }, [center, map]);
  return null;
}

function ClickHandler({ onPick }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export default function LocationPickerMap({ lat, lng, onChange }) {
  const [locating, setLocating] = useState(false);
  const [geoStatus, setGeoStatus] = useState("");
  const position = [
    typeof lat === "number" && !Number.isNaN(lat) ? lat : RANCHI_CENTER[0],
    typeof lng === "number" && !Number.isNaN(lng) ? lng : RANCHI_CENTER[1],
  ];

  async function resolveAndUpdate(newLat, newLng) {
    onChange({ lat: newLat, lng: newLng });
    setGeoStatus("Looking up address...");
    try {
      const geo = await reverseGeocode(newLat, newLng);
      onChange({
        lat: newLat,
        lng: newLng,
        address: geo.address || "",
        ward: geo.ward || "",
        zone: geo.zone || "",
      });
      setGeoStatus(geo.fallback ? "Approximate coords saved (enter address manually if needed)." : "");
    } catch {
      setGeoStatus("Could not reverse-geocode address. You can type it manually below.");
    }
  }

  function handleUseMyLocation() {
    if (!navigator.geolocation) {
      setGeoStatus("Geolocation is not supported by your browser.");
      return;
    }
    setLocating(true);
    setGeoStatus("Detecting GPS location...");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        setLocating(false);
        await resolveAndUpdate(pos.coords.latitude, pos.coords.longitude);
      },
      (err) => {
        setLocating(false);
        setGeoStatus(
          err.code === 1
            ? "Location permission denied. Drag the pin or type your address manually."
            : "Unable to get GPS fix. You can drag the pin or type your address."
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  return (
    <div className="location-picker">
      <div className="location-picker-toolbar">
        <button type="button" className="btn btn-outline btn-sm" onClick={handleUseMyLocation} disabled={locating}>
          <Crosshair size={15} strokeWidth={1.75} aria-hidden="true" />
          <span>{locating ? "Locating..." : "Use my location"}</span>
        </button>
        <span className="muted-sm">
          {position[0].toFixed(5)}, {position[1].toFixed(5)} · Tap map or drag pin
        </span>
      </div>
      {geoStatus && <div className="info-hint">{geoStatus}</div>}
      <div className="map-box" style={{ height: 240 }}>
        <MapContainer center={position} zoom={13} style={{ height: "100%", width: "100%" }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapRecenter center={position} />
          <ClickHandler onPick={resolveAndUpdate} />
          <Marker
            position={position}
            icon={pinIcon}
            draggable
            eventHandlers={{
              dragend(e) {
                const pt = e.target.getLatLng();
                resolveAndUpdate(pt.lat, pt.lng);
              },
            }}
          />
        </MapContainer>
      </div>
    </div>
  );
}

import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import { LocateFixed } from "lucide-react";
import "../lib/leaflet";
import { TILES, createPinIcon } from "../utils/leafletIcons";
import { reverseGeocode } from "../api";
import { prefersReducedMotion } from "../utils/transitions";

/** Moves the map when the pin has moved, and only then. */
function Follow({ lat, lng, isPicked }) {
  const map = useMap();
  useEffect(() => {
    if (!isPicked) return;
    const zoom = Math.max(map.getZoom(), 16);
    if (prefersReducedMotion()) map.setView([lat, lng], zoom, { animate: false });
    else map.flyTo([lat, lng], zoom, { duration: 0.6 });
  }, [lat, lng, isPicked, map]);
  return null;
}

function TapToPick({ onPick }) {
  useMapEvents({ click: (event) => onPick(event.latlng.lat, event.latlng.lng) });
  return null;
}

export default function LocationPickerMap({ lat, lng, category, onChange }) {
  const { t } = useTranslation();
  const [isLocating, setIsLocating] = useState(false);
  const [isPicked, setIsPicked] = useState(false);
  const [status, setStatus] = useState("");
  const icon = useMemo(() => createPinIcon({ category, color: "var(--pin-high)", size: 40 }), [category]);

  async function pick(newLat, newLng) {
    setIsPicked(true);
    onChange({ lat: newLat, lng: newLng });
    setStatus(t("location.lookingUp"));
    try {
      const place = await reverseGeocode(newLat, newLng);
      onChange({ address: place.address || "", ward: place.ward || "", zone: place.zone || "" });
      setStatus(t(place.fallback ? "location.approximate" : "location.found"));
    } catch {
      setStatus(t("location.typeIt"));
    }
  }

  function useMyLocation() {
    if (!navigator.geolocation) {
      setStatus(t("location.unsupported"));
      return;
    }
    setIsLocating(true);
    setStatus(t("location.locating"));
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setIsLocating(false);
        pick(coords.latitude, coords.longitude);
      },
      (error) => {
        setIsLocating(false);
        setStatus(t(error.code === 1 ? "location.denied" : "location.failed"));
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  return (
    <div className="locate">
      <div className="map locate__map" role="group" aria-label={t("location.mapLabel")}>
        <MapContainer center={[lat, lng]} zoom={13} scrollWheelZoom={false}>
          <TileLayer {...TILES} />
          <Follow lat={lat} lng={lng} isPicked={isPicked} />
          <TapToPick onPick={pick} />
          <Marker
            position={[lat, lng]}
            icon={icon}
            draggable
            title={t("location.pin")}
            eventHandlers={{
              dragend: (event) => {
                const point = event.target.getLatLng();
                pick(point.lat, point.lng);
              },
            }}
          />
        </MapContainer>
        <button type="button" className="btn btn-primary btn-sm locate__btn" onClick={useMyLocation} disabled={isLocating}>
          <LocateFixed size={17} strokeWidth={2.25} aria-hidden="true" />
          {t(isLocating ? "location.locating" : "location.useMine")}
        </button>
      </div>
      <p className="field__hint" role="status">
        {status || t("location.hint")}
      </p>
    </div>
  );
}

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { MapContainer, TileLayer, useMap } from "react-leaflet";
import { MapPin, X } from "lucide-react";
import L, { createClusterGroup, createHeatLayer } from "../lib/leaflet";
import { useAuth } from "../context/AuthContext";
import { CATEGORIES, getPublicIssues, toggleUpvote } from "../api";
import { RANCHI_CENTER, TILES, createClusterIcon, getIssueMarkerIcon } from "../utils/leafletIcons";
import { getCategory, urgencyColor } from "../utils/categories";
import { getAddress, getPosition, getVotes } from "../utils/journey";
import useIssues from "../hooks/useIssues";
import CategoryIcon from "../components/CategoryIcon";
import FilterTabs from "../components/FilterTabs";
import IssuePhoto from "../components/IssuePhoto";
import Roller from "../components/Roller";
import UpvoteButton from "../components/UpvoteButton";
import { JourneyLine } from "../components/Journey";
import { PriorityBadge, SlaBadge, StatusBadge } from "../components/Badges";
import { LoadError, useIsSlow } from "../components/States";
import { prefersReducedMotion, settle } from "../components/Motion";
import { useDocumentTitle } from "../components/Page";

const STATUSES = ["Pending", "In Progress", "Resolved"];
const PRIORITIES = ["Critical", "High", "Medium", "Low"];
// The server sends at most this many. Only then is it worth asking it again for each filter.
const SERVER_LIMIT = 500;

const isNearRanchi = ([lat, lng]) => Math.hypot(lat - RANCHI_CENTER[0], lng - RANCHI_CENTER[1]) < 0.4;

function Pins({ issues, selected, onSelect }) {
  const map = useMap();
  const markers = useRef(new Map());
  const group = useRef(null);
  const hasFitted = useRef(false);

  useEffect(() => {
    const cluster = createClusterGroup({
      showCoverageOnHover: false,
      maxClusterRadius: 44,
      iconCreateFunction: createClusterIcon,
      animate: !prefersReducedMotion(),
    });
    const shown = new Map();
    issues.forEach((issue, index) => {
      const position = getPosition(issue);
      if (!position) return;
      const marker = L.marker(position, {
        icon: getIssueMarkerIcon(issue, { delay: hasFitted.current ? 0 : Math.min(index, 14) * 60 }),
        title: issue.title,
        alt: issue.title,
        issue,
      });
      marker.on("click", () => onSelect(issue.id));
      shown.set(issue.id, marker);
      cluster.addLayer(marker);
    });
    map.addLayer(cluster);
    markers.current = shown;
    group.current = cluster;

    if (!hasFitted.current && shown.size) {
      const near = issues.map(getPosition).filter((position) => position && isNearRanchi(position));
      if (near.length) map.fitBounds(near, { padding: [56, 56], maxZoom: 14, animate: false });
      hasFitted.current = true;
    }
    return () => map.removeLayer(cluster);
  }, [issues, map, onSelect]);

  useEffect(() => {
    const marker = markers.current.get(selected);
    if (!marker) return undefined;
    const mark = (isOn) => marker.getElement()?.classList.toggle("is-active", isOn);
    const show = () => mark(true);
    const position = marker.getLatLng();
    const zoom = Math.max(map.getZoom(), 15);
    // The pin may be inside a group until the map has moved close enough.
    map.on("zoomend moveend", show);
    group.current.on("animationend", show);
    if (prefersReducedMotion()) map.setView(position, zoom, { animate: false });
    else map.flyTo(position, zoom, { duration: 0.8 });
    show();
    return () => {
      map.off("zoomend moveend", show);
      group.current?.off("animationend", show);
      mark(false);
    };
  }, [selected, issues, map]);

  return null;
}

const HEAT = { Critical: 1, High: 0.8, Medium: 0.55, Low: 0.35 };

function Heat({ issues }) {
  const map = useMap();
  useEffect(() => {
    const points = issues.flatMap((issue) => {
      const position = getPosition(issue);
      return position ? [[...position, HEAT[issue.priority] || 0.35]] : [];
    });
    const layer = createHeatLayer(points, {
      radius: 38,
      blur: 26,
      maxZoom: 11,
      minOpacity: 0.3,
      gradient: { 0.2: "#2b52cc", 0.5: "#ffc420", 0.8: "#cb3a1b", 1: "#7e1023" },
    });
    map.addLayer(layer);
    return () => map.removeLayer(layer);
  }, [issues, map]);
  return null;
}

function SelectedCard({ issue, user, onUpvote, onClose }) {
  const { t } = useTranslation();
  return (
    <m.article
      className="map-card"
      initial={{ y: 40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 30, opacity: 0, transition: { duration: 0.15 } }}
      transition={settle}
      aria-label={issue.title}
    >
      <IssuePhoto issue={issue} className="map-card__photo" />
      <div className="map-card__body">
        <h2>{issue.title}</h2>
        <p className="issue-card__place">
          <MapPin size={14} strokeWidth={2} aria-hidden="true" />
          <span>{getAddress(issue) || t("issue.noAddress")}</span>
        </p>
        <JourneyLine issue={issue} />
        <div className="sheet__badges" style={{ marginTop: 0 }}>
          <PriorityBadge priority={issue.priority} />
          <SlaBadge issue={issue} />
          <UpvoteButton issue={issue} currentUserId={user?.id} onUpvote={onUpvote} withLabel />
        </div>
      </div>
      <button type="button" className="icon-btn map-card__close" onClick={onClose} aria-label={t("common.close")}>
        <X size={18} strokeWidth={2} aria-hidden="true" />
      </button>
    </m.article>
  );
}

function Legend({ mode }) {
  const { t } = useTranslation();
  if (mode === "heat") {
    return (
      <p className="legend legend--heat">
        {t("map.fewer")} <i aria-hidden="true" /> {t("map.more")}
      </p>
    );
  }
  return (
    <ul className="legend" aria-label={t("map.legend")}>
      {PRIORITIES.map((priority) => (
        <li key={priority}>
          <i style={{ background: urgencyColor({ priority }) }} /> {t(`priority.${priority}`)}
        </li>
      ))}
      <li>
        <i style={{ background: "var(--pin-fixed)" }} /> {t("status.Resolved")}
      </li>
    </ul>
  );
}

export default function PublicMap() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");
  const [priority, setPriority] = useState("All");
  const [mode, setMode] = useState("pins");
  const [selectedId, setSelectedId] = useState(null);
  const [isPartial, setIsPartial] = useState(false);
  const mapBox = useRef(null);
  const isAdmin = user?.role === "municipal";
  const title = t(isAdmin ? "nav.heatmap" : "nav.publicMap");
  useDocumentTitle(title);

  const filterKey = isPartial ? JSON.stringify({ category, status, priority }) : "";
  const fetchIssues = useCallback(async () => {
    const list = await getPublicIssues(filterKey ? JSON.parse(filterKey) : {});
    if (list.length >= SERVER_LIMIT) setIsPartial(true);
    return list;
  }, [filterKey]);
  const { issues, error, refresh, replace } = useIssues(fetchIssues);
  const isSlow = useIsSlow(!issues && !error);

  const shown = useMemo(
    () =>
      (issues || []).filter(
        (issue) =>
          (category === "All" || issue.category === category) &&
          (status === "All" || issue.status === status) &&
          (priority === "All" || issue.priority === priority)
      ),
    [issues, category, status, priority]
  );
  const selected = shown.find((issue) => issue.id === selectedId) || null;

  function selectFromList(id) {
    setSelectedId(id);
    // On a phone the map is above the list, so bring it back into view.
    if (window.matchMedia("(max-width: 900px)").matches) {
      mapBox.current.scrollIntoView({ block: "center", behavior: prefersReducedMotion() ? "auto" : "smooth" });
    }
  }

  async function handleUpvote(id) {
    if (!user) {
      navigate("/login");
      return;
    }
    replace(await toggleUpvote(id, user.id));
  }

  return (
    <div className="map-page">
      <section className="map-page__panel" aria-labelledby="map-title">
        <header>
          <h1 id="map-title">{title}</h1>
          <p className="muted" role="status">
            {issues ? t("map.count", { count: shown.length }) : error ? "" : t("map.loading")}
          </p>
        </header>

        <div className="map-page__filters">
          <div className="kinds" role="group" aria-label={t("map.kind")}>
            {CATEGORIES.map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={category === name}
                onClick={() => setCategory(category === name ? "All" : name)}
              >
                <CategoryIcon category={name} size={18} />
                {t(`category.${getCategory(name).slug}`)}
              </button>
            ))}
          </div>
          <div className="map-page__selects">
            <label className="sr-only" htmlFor="map-status">
              {t("issue.status")}
            </label>
            <select id="map-status" className="select" value={status} onChange={(event) => setStatus(event.target.value)}>
              <option value="All">{t("map.anyStatus")}</option>
              {STATUSES.map((name) => (
                <option key={name} value={name}>
                  {t(`status.${name}`)}
                </option>
              ))}
            </select>
            <label className="sr-only" htmlFor="map-priority">
              {t("issue.urgency")}
            </label>
            <select id="map-priority" className="select" value={priority} onChange={(event) => setPriority(event.target.value)}>
              <option value="All">{t("map.anyUrgency")}</option>
              {PRIORITIES.map((name) => (
                <option key={name} value={name}>
                  {t(`priority.${name}`)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && <LoadError message={error} onRetry={refresh} />}
        {issues && shown.length === 0 && (
          <div className="map-page__none">
            <p>{t("map.none")}</p>
            <button
              type="button"
              className="link-btn"
              onClick={() => {
                setCategory("All");
                setStatus("All");
                setPriority("All");
              }}
            >
              {t("map.clear")}
            </button>
          </div>
        )}

        <ul className="map-list">
          {shown.map((issue) => (
            <li key={issue.id}>
              <button type="button" aria-pressed={issue.id === selectedId} onClick={() => selectFromList(issue.id)}>
                <span className="map-list__icon" style={{ background: urgencyColor(issue) }}>
                  <CategoryIcon category={issue.category} size={18} />
                </span>
                <span className="map-list__text">
                  <strong>{issue.title}</strong>
                  <span>{getAddress(issue)}</span>
                  <span className="map-list__meta">
                    <StatusBadge status={issue.status} />
                    {getVotes(issue) > 0 && <span>{t("map.votes", { count: getVotes(issue) })}</span>}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <div className="map map-page__map" ref={mapBox} role="region" aria-label={t("map.regionLabel")}>
        <MapContainer center={RANCHI_CENTER} zoom={12} zoomControl>
          <TileLayer {...TILES} />
          {mode === "heat" ? <Heat issues={shown} /> : <Pins issues={shown} selected={selected?.id} onSelect={setSelectedId} />}
        </MapContainer>

        {isAdmin && (
          <div className="map-page__mode">
            <FilterTabs
              label={t("map.view")}
              value={mode}
              onChange={setMode}
              options={[
                { value: "pins", label: t("map.pins") },
                { value: "heat", label: t("map.heat") },
              ]}
            />
          </div>
        )}

        <AnimatePresence>
          {isSlow && (
            <m.div key="slow" className="map-page__slow" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <Roller />
              <p>
                <strong>{t("loading.wakingTitle")}</strong> {t("map.waking")}
              </p>
            </m.div>
          )}
          {selected && (
            <SelectedCard key={selected.id} issue={selected} user={user} onUpvote={handleUpvote} onClose={() => setSelectedId(null)} />
          )}
        </AnimatePresence>
        <Legend mode={mode} />
      </div>
    </div>
  );
}

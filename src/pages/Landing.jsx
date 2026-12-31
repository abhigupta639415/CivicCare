import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Check, ChevronRight, Info } from "lucide-react";
import { CATEGORIES, getPublicIssues } from "../api";
import useIssues from "../hooks/useIssues";
import useReveal from "../hooks/useReveal";
import { SLA_HOURS, countByStatus } from "../utils/journey";
import { getCategory } from "../utils/categories";
import { SIGN_IN_PATH } from "../utils/roles";
import { REPORT_PATH } from "../components/navigation";
import { LodgeButton } from "../components/Header";
import CategoryIcon from "../components/CategoryIcon";
import DataTable from "../components/DataTable";
import Figures from "../components/Figures";
import LoginDoors from "../components/LoginDoors";
import Progress from "../components/Progress";
import RoadMap from "../components/RoadMap";
import complaintColumns from "../components/complaintColumns";
import { PriorityBadge } from "../components/Badges";
import { LoadError, Loading } from "../components/States";
import { useDocumentTitle } from "../components/Page";

const fetchPublic = () => getPublicIssues();
const RECENT = 5;

function Banner() {
  const { t } = useTranslation();
  return (
    <section className="hero">
      <RoadMap />
      <div className="wrap hero__wrap">
        <div>
          <h1>{t("hero.title")}</h1>
          <p className="hero__lead">{t("hero.text")}</p>
          <div className="hero__links">
            <LodgeButton />
            <Link to="/map" className="btn btn-outline">
              {t("exploreMap")}
            </Link>
          </div>
          <ul className="hero__points">
            {["language", "voice", "offline"].map((point) => (
              <li key={point}>
                <Check size={17} strokeWidth={2.75} aria-hidden="true" />
                {t(`hero.points.${point}`)}
              </li>
            ))}
          </ul>
        </div>
        <LoginDoors />
      </div>
    </section>
  );
}

function Services() {
  const { t } = useTranslation();
  return (
    <ul className="services">
      {CATEGORIES.map((name) => {
        const { slug } = getCategory(name);
        return (
          <li key={name} data-reveal="">
            <Link to={SIGN_IN_PATH.citizen} state={{ next: `${REPORT_PATH}?kind=${slug}` }} className="service">
              <span className="service__icon">
                <CategoryIcon category={name} size={24} />
              </span>
              <span>
                <strong>{t(`category.${slug}`)}</strong>
                <span>{t(`services.${slug}`)}</span>
              </span>
              <ChevronRight size={18} strokeWidth={2} aria-hidden="true" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** How long a repair may take. The same limits the server sets on every complaint. */
function TimeLimits() {
  const { t } = useTranslation();
  const columns = [
    { key: "urgency", header: t("issue.urgency"), render: ({ priority }) => <PriorityBadge priority={priority} /> },
    { key: "examples", header: t("limits.examples"), render: ({ priority }) => t(`limits.${priority}`) },
    {
      key: "limit",
      header: t("issue.due"),
      className: "nowrap",
      render: ({ hours }) => <strong>{hours > 48 ? t("limits.days", { count: hours / 24 }) : t("limits.hours", { count: hours })}</strong>,
    },
  ];
  const rows = Object.entries(SLA_HOURS).map(([priority, hours]) => ({ id: priority, priority, hours }));
  return <DataTable columns={columns} rows={rows} caption={t("limits.title")} />;
}

function Recent({ issues }) {
  const translation = useTranslation();
  const { title, department, lodged, status } = complaintColumns(translation);
  const newest = useMemo(() => [...issues].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, RECENT), [issues]);
  return <DataTable columns={[title, department, lodged, status]} rows={newest} caption={translation.t("recent.title")} />;
}

export default function Landing() {
  const { t } = useTranslation();
  useDocumentTitle(t("nav.home"));
  // Also wakes the free server, so that it is ready by the time someone signs in
  const { issues, error, refresh } = useIssues(fetchPublic);
  const page = useReveal();

  return (
    <div ref={page}>
      <Banner />
      <div className="notice">
        <div className="wrap">
          <Info size={18} strokeWidth={2} aria-hidden="true" />
          <p>
            <strong>{t("notice.title")}</strong> {t("notice.text")} <Link to="/terms">{t("notice.more")}</Link>
          </p>
        </div>
      </div>

      <section className="wrap section" aria-labelledby="glance">
        <div className="panel" data-reveal="">
          <div className="panel__head">
            <h2 id="glance">{t("glance.title")}</h2>
            <Link to="/map">{t("glance.link")}</Link>
          </div>
          <Figures counts={issues && countByStatus(issues)} show={["total", "pending", "inProgress", "resolved"]} />
        </div>
      </section>

      <section className="section section--tint" aria-labelledby="services">
        <div className="wrap">
          <div className="section__head">
            <h2 id="services">{t("services.title")}</h2>
            <p>{t("services.text")}</p>
          </div>
          <Services />
        </div>
      </section>

      <section className="wrap section" aria-labelledby="way">
        <div className="section__head">
          <h2 id="way">{t("way.title")}</h2>
        </div>
        <div data-reveal="">
          <Progress />
        </div>
      </section>

      <section className="section section--tint">
        <div className="wrap two">
          <section className="panel" aria-labelledby="recent" data-reveal="">
            <div className="panel__head">
              <h2 id="recent">{t("recent.title")}</h2>
              <Link to="/map">{t("common.viewAll")}</Link>
            </div>
            {issues?.length > 0 && <Recent issues={issues} />}
            {!issues?.length && (
              <div className="panel__body">
                {error ? <LoadError message={error} onRetry={refresh} /> : issues ? <p className="muted">{t("recent.none")}</p> : <Loading />}
              </div>
            )}
          </section>
          <section className="panel" aria-labelledby="limits" data-reveal="">
            <div className="panel__head">
              <h2 id="limits">{t("limits.title")}</h2>
            </div>
            <TimeLimits />
          </section>
        </div>
      </section>
    </div>
  );
}

import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { AlertCircle, Check, CheckCircle2, CopyCheck, Info, WifiOff } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { CATEGORIES, checkDuplicates, classifyPreview, createIssue, isDemo, toggleUpvote } from "../../api";
import CategoryIcon from "../../components/CategoryIcon";
import LocationPickerMap from "../../components/LocationPickerMap";
import Page from "../../components/Page";
import PhotoPicker from "../../components/PhotoPicker";
import Progress from "../../components/Progress";
import VoiceInputButton from "../../components/VoiceInputButton";
import { PriorityBadge } from "../../components/Badges";
import { useIsSlow } from "../../components/States";
import { useToast } from "../../components/Toast";
import usePhotos from "../../hooks/usePhotos";
import { SLA_HOURS } from "../../utils/journey";
import { findCategory, getCategory } from "../../utils/categories";
import { enqueueReport } from "../../utils/offlineQueue";
import { RANCHI_CENTER } from "../../utils/leafletIcons";

const EMPTY = {
  title: "",
  category: "",
  description: "",
  address: "",
  ward: "",
  zone: "",
  lat: RANCHI_CENTER[0],
  lng: RANCHI_CENTER[1],
  voiceNoteText: "",
};

/** Calls `ask` once the typing has stopped, and drops answers that arrive too late. */
function useDebounced(ask, key, delay, isOn) {
  const [answer, setAnswer] = useState(null);
  useEffect(() => {
    if (!isOn) {
      setAnswer(null);
      return undefined;
    }
    let isCurrent = true;
    const timer = setTimeout(() => {
      ask()
        .then((result) => isCurrent && setAnswer(result))
        .catch(() => {}); // Only a preview: the server decides again when the report is sent
    }, delay);
    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
    // `key` holds everything `ask` reads
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, delay, isOn]);
  return answer;
}

function Step({ number, title, isDone, children }) {
  return (
    <section className="panel step" data-done={isDone} aria-label={title}>
      <div className="step__head">
        <span className="step__number" aria-hidden="true">
          {isDone ? <Check size={16} strokeWidth={3} /> : number}
        </span>
        <h2>{title}</h2>
      </div>
      <div className="panel__body">{children}</div>
    </section>
  );
}

const Required = () => (
  <span className="required" aria-hidden="true">
    {" *"}
  </span>
);

/** What the department will read, filled in while the citizen writes. */
function Summary({ form, prediction, category }) {
  const { t } = useTranslation();
  const facts = [
    { label: "report.slipWhat", value: form.title.trim() },
    { label: "report.slipWhere", value: form.address.trim() },
    { label: "issue.department", value: category && t(`department.${prediction?.department || getCategory(category).department}`) },
    { label: "issue.urgency", value: prediction && <PriorityBadge priority={prediction.priority} />, empty: "report.slipUrgency" },
    { label: "issue.due", value: prediction && t("limits.hours", { count: SLA_HOURS[prediction.priority] }), empty: "report.slipUrgency" },
  ];
  return (
    <div className="panel summary" aria-live="polite">
      <div className="panel__head">
        <h2>{t("report.slipTitle")}</h2>
      </div>
      <dl className="facts">
        {facts.map(({ label, value, empty = "report.slipEmpty" }) => (
          <div key={label}>
            <dt>{t(label)}</dt>
            <dd data-empty={!value}>{value || t(empty)}</dd>
          </div>
        ))}
      </dl>
      {prediction?.reason && (
        <p className="summary__reason">
          <Info size={15} strokeWidth={2} aria-hidden="true" />
          {prediction.reason}
        </p>
      )}
    </div>
  );
}

function Duplicates({ items, onUpvote, onIgnore }) {
  const { t } = useTranslation();
  return (
    <m.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      style={{ overflow: "hidden" }}
    >
      <div className="dupes" role="region" aria-label={t("dupes.title")}>
        <h2>
          <CopyCheck size={20} strokeWidth={2} aria-hidden="true" />
          {t("dupes.title")}
        </h2>
        <p>{t("dupes.text")}</p>
        <ul>
          {items.map(({ issue, distanceMeters }) => (
            <li key={issue.id}>
              <span>
                <strong>{issue.title}</strong>
                <span className="muted small">{t("dupes.away", { count: distanceMeters, status: t(`status.${issue.status}`) })}</span>
              </span>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => onUpvote(issue.id)}>
                {t("dupes.upvote")}
              </button>
            </li>
          ))}
        </ul>
        <button type="button" className="link-btn" onClick={onIgnore}>
          {t("dupes.ignore")}
        </button>
      </div>
    </m.div>
  );
}

function Sent({ issue, onAgain }) {
  const { t } = useTranslation();
  return (
    <Page takesOver title={t("report.sentTitle")} subtitle={t("report.sentText", { id: issue.id, department: t(`department.${issue.department}`, issue.department) })}>
      <div className="panel sent">
        <p className="sent__ok">
          <CheckCircle2 size={22} strokeWidth={2} aria-hidden="true" />
          {t("report.sentOk", { id: issue.id })}
        </p>
        <div className="panel__body">
          <Progress issue={issue} />
          <p className="sent__due">
            <PriorityBadge priority={issue.priority} /> {t("report.sentDue", { count: SLA_HOURS[issue.priority] || SLA_HOURS.Medium })}
          </p>
          <div className="box__row">
            <Link to={`/citizen/complaints?issue=${encodeURIComponent(issue.id)}`} className="btn btn-primary">
              {t("report.follow")}
            </Link>
            <button type="button" className="btn btn-outline" onClick={onAgain}>
              {t("report.another")}
            </button>
          </div>
        </div>
      </div>
    </Page>
  );
}

function Saved({ onAgain }) {
  const { t } = useTranslation();
  return (
    <Page takesOver title={t("report.savedTitle")} subtitle={t("report.savedText")}>
      <div className="panel sent">
        <div className="panel__body">
          <WifiOff size={36} strokeWidth={1.6} aria-hidden="true" />
          <div className="box__row">
            <Link to="/citizen/complaints" className="btn btn-primary">
              {t("nav.myComplaints")}
            </Link>
            <button type="button" className="btn btn-outline" onClick={onAgain}>
              {t("report.another")}
            </button>
          </div>
        </div>
      </div>
    </Page>
  );
}

export default function ReportIssue() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const { photos, add, remove, clear, upload, isFull } = usePhotos();

  // /citizen/report?kind=water, from the list of services on the first page
  const [params] = useSearchParams();
  const [form, setForm] = useState(() => ({ ...EMPTY, category: findCategory(params.get("kind")) }));
  const [isIgnoringDupes, setIsIgnoringDupes] = useState(false);
  const [errors, setErrors] = useState({});
  const [failure, setFailure] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [sent, setSent] = useState(null);
  const [isSaved, setIsSaved] = useState(false);
  const isSlow = useIsSlow(isSending);

  const update = (changes) => {
    setForm((now) => ({ ...now, ...changes }));
    setErrors((now) => {
      const left = { ...now };
      Object.keys(changes).forEach((key) => delete left[key]);
      return left;
    });
  };

  const text = { title: form.title, description: form.description, category: form.category };
  const textKey = JSON.stringify(text);
  const hasText = `${form.title} ${form.description}`.trim().length >= 6;
  const prediction = useDebounced(() => classifyPreview(text), textKey, 450, hasText);

  // What the citizen picked wins; until then, the kind the text points to.
  const category = form.category || (prediction && prediction.category !== "Other" ? prediction.category : "");
  const place = JSON.stringify([category, form.lat, form.lng]);
  const duplicates = useDebounced(
    () => checkDuplicates({ ...text, category, lat: form.lat, lng: form.lng }),
    textKey + place,
    700,
    form.title.trim().length >= 5 && Boolean(category) && !isIgnoringDupes
  );

  const done = useMemo(
    () => ({
      what: form.title.trim().length >= 4 && form.description.trim().length >= 8 && Boolean(category),
      where: Boolean(form.address.trim()),
      photo: photos.length > 0,
    }),
    [form, category, photos.length]
  );

  function findErrors() {
    const found = {};
    if (!category) found.category = t("report.categoryError");
    if (form.title.trim().length < 4) found.title = t("report.titleError");
    if (form.description.trim().length < 8) found.description = t("report.descriptionError");
    if (!form.address.trim()) found.address = t("report.addressError");
    return found;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFailure("");
    const found = findErrors();
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      document.getElementById(`issue-${first}`)?.focus();
      return;
    }

    const report = {
      title: form.title.trim(),
      category,
      description: form.description.trim(),
      voiceNoteText: form.voiceNoteText,
      images: photos.map((photo) => photo.preview),
      location: { lat: form.lat, lng: form.lng, address: form.address.trim(), ward: form.ward, zone: form.zone },
      reportedBy: user.name,
      reporterId: user.id,
    };
    const saveForLater = () => {
      enqueueReport(report);
      setIsSaved(true);
    };

    if (!navigator.onLine && !isDemo()) {
      saveForLater();
      return;
    }
    setIsSending(true);
    try {
      const images = await upload();
      setSent(await createIssue({ ...report, images, priority: prediction?.priority }));
    } catch (err) {
      if (err.isNetworkError) saveForLater();
      else setFailure(err.message);
    } finally {
      setIsSending(false);
    }
  }

  async function handleUpvoteExisting(id) {
    try {
      await toggleUpvote(id, user.id);
      toast(t("dupes.done"));
      navigate("/citizen/map");
    } catch (err) {
      toast(err.message, "error");
    }
  }

  function startAgain() {
    setForm(EMPTY);
    clear();
    setIsIgnoringDupes(false);
    setErrors({});
    setSent(null);
    setIsSaved(false);
  }

  if (sent) return <Sent issue={sent} onAgain={startAgain} />;
  if (isSaved) return <Saved onAgain={startAgain} />;

  const errorProps = (name) => ({
    id: `issue-${name}`,
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `issue-${name}-error` : undefined,
  });
  const errorText = (name) =>
    errors[name] && (
      <span id={`issue-${name}-error`} className="field__error" role="alert">
        {errors[name]}
      </span>
    );

  return (
    <Page title={t("nav.reportIssue")} subtitle={t("report.subtitle")}>
      <form className="report" onSubmit={handleSubmit} noValidate>
        <div className="stack">
          <Step number={1} title={t("report.what")} isDone={done.what}>
            <div className="field">
              <label htmlFor="issue-title">
                {t("report.title")}
                <Required />
              </label>
              <input
                className="input"
                maxLength={160}
                value={form.title}
                placeholder={t("report.titleExample")}
                onChange={(event) => update({ title: event.target.value })}
                {...errorProps("title")}
              />
              {errorText("title")}
            </div>
            <div className="field">
              <div className="field__row">
                <label htmlFor="issue-description" className="field__label">
                  {t("report.description")}
                  <Required />
                </label>
                <VoiceInputButton
                  disabled={isSending}
                  onTranscript={(words) =>
                    setForm((now) => ({
                      ...now,
                      description: [now.description, words].filter(Boolean).join(" "),
                      voiceNoteText: [now.voiceNoteText, words].filter(Boolean).join(" "),
                    }))
                  }
                />
              </div>
              <textarea
                className="textarea"
                rows={4}
                maxLength={2000}
                value={form.description}
                placeholder={t("report.descriptionExample")}
                onChange={(event) => update({ description: event.target.value })}
                {...errorProps("description")}
              />
              {errorText("description")}
            </div>
            <fieldset className="choices choices--kinds">
              <legend>
                {t("report.category")}
                <Required />
              </legend>
              {CATEGORIES.map((name, index) => (
                <label className="choice" key={name}>
                  <input
                    type="radio"
                    name="category"
                    value={name}
                    checked={category === name}
                    onChange={() => update({ category: name })}
                    {...(index === 0 ? errorProps("category") : {})}
                  />
                  <span className="choice__box">
                    <CategoryIcon category={name} size={22} />
                    {t(`category.${getCategory(name).slug}`)}
                  </span>
                </label>
              ))}
            </fieldset>
            {errorText("category")}
          </Step>

          <AnimatePresence initial={false}>
            {duplicates?.length > 0 && !isIgnoringDupes && (
              <Duplicates key="dupes" items={duplicates} onUpvote={handleUpvoteExisting} onIgnore={() => setIsIgnoringDupes(true)} />
            )}
          </AnimatePresence>

          <Step number={2} title={t("report.where")} isDone={done.where}>
            <LocationPickerMap lat={form.lat} lng={form.lng} category={category} onChange={update} />
            <div className="field" style={{ marginTop: "1rem" }}>
              <label htmlFor="issue-address">
                {t("report.address")}
                <Required />
              </label>
              <input
                className="input"
                value={form.address}
                placeholder={t("report.addressExample")}
                onChange={(event) => update({ address: event.target.value })}
                {...errorProps("address")}
              />
              {errorText("address")}
              {(form.ward || form.zone) && (
                <span className="field__hint">{t("report.ward", { place: [form.ward, form.zone].filter(Boolean).join(", ") })}</span>
              )}
            </div>
          </Step>

          <Step number={3} title={t("report.photo")} isDone={done.photo}>
            <PhotoPicker photos={photos} isFull={isFull} onAdd={add} onRemove={remove} />
            <p className="field__hint" style={{ marginTop: "0.625rem" }}>
              {t("report.photoHint")}
            </p>
          </Step>
        </div>

        <aside className="report__side">
          <Summary form={form} prediction={prediction} category={category} />
          {failure && (
            <p className="banner banner--danger" role="alert">
              <AlertCircle size={18} strokeWidth={2} aria-hidden="true" />
              <span>{failure}</span>
            </p>
          )}
          <button type="submit" className={`btn btn-signal btn-wide ${isSending ? "is-busy" : ""}`} disabled={isSending}>
            {t(isSending ? "report.sending" : "report.send")}
          </button>
          <p className="field__hint" role="status">
            {isSlow ? `${t("loading.wakingTitle")} ${t("loading.wakingText")}` : ""}
          </p>
        </aside>
      </form>
    </Page>
  );
}

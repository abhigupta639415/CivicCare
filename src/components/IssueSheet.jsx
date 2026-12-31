import { useState } from "react";
import { useTranslation } from "react-i18next";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { CheckCheck, CheckCircle2, Hourglass, RotateCcw, Star, Wrench } from "lucide-react";
import Sheet from "./Sheet";
import Journey from "./Journey";
import Milestone from "./Milestone";
import CompareSlider from "./CompareSlider";
import IssuePhoto from "./IssuePhoto";
import PhotoPicker from "./PhotoPicker";
import UpvoteButton from "./UpvoteButton";
import { PriorityBadge, StatusBadge } from "./Badges";
import { useToast } from "./Toast";
import usePhotos from "../hooks/usePhotos";
import { getAddress, getDeadline, needsConfirmation } from "../utils/journey";
import { getCategory, urgencyColor } from "../utils/categories";
import { formatDateTime } from "../utils/format";

const STATUS_CHOICES = [
  { value: "Pending", icon: Hourglass },
  { value: "In Progress", icon: Wrench },
  { value: "Resolved", icon: CheckCircle2 },
];
const LOG_COLOR = { Pending: "var(--paint)", "In Progress": "var(--info)", Resolved: "var(--success)" };

/** Runs an action, holds the buttons while it does, and says so if it fails. */
function useAction() {
  const toast = useToast();
  const [isBusy, setIsBusy] = useState(false);
  async function run(action, done) {
    setIsBusy(true);
    try {
      await action();
      if (done) toast(done);
      return true;
    } catch (err) {
      toast(err.message, "error");
      return false;
    } finally {
      setIsBusy(false);
    }
  }
  return [isBusy, run];
}

function Reveal({ children }) {
  return (
    <m.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      style={{ overflow: "hidden" }}
    >
      {children}
    </m.div>
  );
}

/** The citizen has the last word: does the repair hold? */
function CitizenCheck({ issue, onConfirm }) {
  const { t } = useTranslation();
  const [isBusy, run] = useAction();
  const [answer, setAnswer] = useState(null);
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const isReopening = answer === "reopen";

  function submit(event) {
    event.preventDefault();
    const words = text.trim();
    if (isReopening && !words) {
      setError(t("check.reasonNeeded"));
      return;
    }
    run(
      () =>
        onConfirm(issue.id, {
          action: answer,
          rating: isReopening ? undefined : rating,
          feedback: words,
          reason: isReopening ? words : undefined,
        }),
      t(isReopening ? "check.reopened" : "check.confirmed")
    );
  }

  return (
    <form className="box box--ask" onSubmit={submit} noValidate>
      <h3>{t("check.title")}</h3>
      <div className="box__row">
        <button type="button" className={`btn ${answer === "confirm" ? "btn-primary" : "btn-outline"}`} aria-pressed={answer === "confirm"} onClick={() => setAnswer("confirm")}>
          <CheckCheck size={18} strokeWidth={2.25} aria-hidden="true" />
          {t("check.yes")}
        </button>
        <button type="button" className={`btn ${isReopening ? "btn-primary" : "btn-outline"}`} aria-pressed={isReopening} onClick={() => setAnswer("reopen")}>
          <RotateCcw size={17} strokeWidth={2.25} aria-hidden="true" />
          {t("check.no")}
        </button>
      </div>
      <AnimatePresence initial={false}>
        {answer && (
          <Reveal key="more">
            <div style={{ paddingTop: "1rem" }}>
              {!isReopening && (
                <fieldset className="stars">
                  <legend>{t("check.rating")}</legend>
                  {[1, 2, 3, 4, 5].map((value) => (
                    <label key={value} className="star" data-on={value <= rating} style={{ "--i": value }}>
                      <input type="radio" name="rating" value={value} checked={rating === value} onChange={() => setRating(value)} aria-label={t("check.stars", { count: value })} />
                      <Star size={26} strokeWidth={1.75} aria-hidden="true" />
                    </label>
                  ))}
                </fieldset>
              )}
              <div className="field">
                <label htmlFor="check-text">{t(isReopening ? "check.reason" : "check.feedback")}</label>
                <textarea
                  id="check-text"
                  className="textarea"
                  rows={3}
                  value={text}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? "check-error" : undefined}
                  onChange={(event) => {
                    setText(event.target.value);
                    setError("");
                  }}
                />
                {error && (
                  <span id="check-error" className="field__error" role="alert">
                    {error}
                  </span>
                )}
              </div>
              <button type="submit" className="btn btn-primary" disabled={isBusy}>
                {t(isBusy ? "common.saving" : isReopening ? "check.sendReopen" : "check.sendConfirm")}
              </button>
            </div>
          </Reveal>
        )}
      </AnimatePresence>
    </form>
  );
}

function StatusForm({ issue, onUpdateStatus }) {
  const { t } = useTranslation();
  const [isBusy, run] = useAction();
  const { photos, add, remove, clear, upload, isFull } = usePhotos();
  const [status, setStatus] = useState(issue.status === "Pending" ? "In Progress" : issue.status);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const isFixed = status === "Resolved";
  const hasProof = photos.length > 0 || issue.resolutionProof?.images?.length > 0;

  function submit(event) {
    event.preventDefault();
    if (isFixed && !hasProof) {
      setError(t("work.photoNeeded"));
      return;
    }
    run(async () => {
      const proofImages = await upload();
      await onUpdateStatus(issue.id, status, note.trim(), { proofImages, proofNote: note.trim() });
      clear();
      setNote("");
    }, t("work.saved"));
  }

  return (
    <form className="box" onSubmit={submit} noValidate>
      <h3>{t("work.title")}</h3>
      <fieldset className="choices">
        <legend className="sr-only">{t("work.status")}</legend>
        {STATUS_CHOICES.map(({ value, icon: Icon }) => (
          <label className="choice" key={value}>
            <input type="radio" name="status" value={value} checked={status === value} onChange={() => setStatus(value)} />
            <span className="choice__box">
              <Icon size={18} strokeWidth={2} aria-hidden="true" />
              {t(`status.${value}`)}
            </span>
          </label>
        ))}
      </fieldset>
      <AnimatePresence initial={false}>
        {isFixed && (
          <Reveal key="proof">
            <div className="field">
              <span className="field__label">{t("work.photo")}</span>
              <PhotoPicker
                photos={photos}
                isFull={isFull}
                onRemove={remove}
                onAdd={(files) => {
                  setError("");
                  add(files);
                }}
              />
              {error && (
                <span className="field__error" role="alert">
                  {error}
                </span>
              )}
            </div>
          </Reveal>
        )}
      </AnimatePresence>
      <div className="field">
        <label htmlFor="work-note">{t("work.note")}</label>
        <textarea id="work-note" className="textarea" rows={2} value={note} onChange={(event) => setNote(event.target.value)} />
      </div>
      <button type="submit" className="btn btn-primary" disabled={isBusy}>
        {t(isBusy ? "common.saving" : "work.save")}
      </button>
    </form>
  );
}

export function WorkerPicker({ issue, workers, onAssign, id = "worker" }) {
  const { t } = useTranslation();
  const [isBusy, run] = useAction();
  const [workerId, setWorkerId] = useState(issue.assignedToId || "");
  const chosen = workers.find((worker) => worker.id === workerId);

  return (
    <form
      className="box__row"
      onSubmit={(event) => {
        event.preventDefault();
        if (chosen) run(() => onAssign(issue.id, workerId), t("assign.done", { name: chosen.name }));
      }}
    >
      <label htmlFor={`${id}-${issue.id}`} className="sr-only">
        {t("assign.choose")}
      </label>
      <select id={`${id}-${issue.id}`} className="select" value={workerId} onChange={(event) => setWorkerId(event.target.value)}>
        <option value="">{t("assign.choose")}</option>
        {workers.map((worker) => (
          <option key={worker.id} value={worker.id}>
            {worker.name}, {t(`roles.${worker.role}`)}
          </option>
        ))}
      </select>
      <button type="submit" className="btn btn-primary" disabled={isBusy || !workerId || workerId === issue.assignedToId}>
        {t(isBusy ? "common.saving" : "assign.button")}
      </button>
    </form>
  );
}

function Moderation({ issue, onMerge, onFlag }) {
  const { t } = useTranslation();
  const [isBusy, run] = useAction();
  const [primaryId, setPrimaryId] = useState("");
  const [reason, setReason] = useState("");

  return (
    <div className="box">
      <h3>{t("moderate.title")}</h3>
      <form
        className="box__row"
        style={{ marginBottom: "0.75rem" }}
        onSubmit={(event) => {
          event.preventDefault();
          run(() => onMerge(primaryId.trim(), issue.id), t("moderate.merged"));
        }}
      >
        <label htmlFor="merge-id" className="sr-only">
          {t("moderate.mergeInto")}
        </label>
        <input id="merge-id" className="input" value={primaryId} placeholder={t("moderate.mergeInto")} onChange={(event) => setPrimaryId(event.target.value)} />
        <button type="submit" className="btn btn-outline" disabled={isBusy || !primaryId.trim()}>
          {t("moderate.merge")}
        </button>
      </form>
      <form
        className="box__row"
        onSubmit={(event) => {
          event.preventDefault();
          run(
            () => onFlag(issue.id, { reason: reason || "Flagged via review", hide: !issue.isHidden }),
            t(issue.isHidden ? "moderate.restored" : "moderate.hidden")
          );
        }}
      >
        <label htmlFor="flag-reason" className="sr-only">
          {t("moderate.reason")}
        </label>
        <input id="flag-reason" className="input" value={reason} placeholder={t("moderate.reason")} onChange={(event) => setReason(event.target.value)} />
        <button type="submit" className={`btn ${issue.isHidden ? "btn-outline" : "btn-danger"}`} disabled={isBusy}>
          {t(issue.isHidden ? "moderate.restore" : "moderate.hide")}
        </button>
      </form>
    </div>
  );
}

/** One report, in full. What each role may do with it depends on which handlers it is given. */
export default function IssueSheet({ issue, currentUser, workers, onClose, onUpdateStatus, onAssign, onConfirm, onUpvote, onFlag, onMerge }) {
  const { t, i18n } = useTranslation();
  const photos = issue.images?.length ? issue.images : [issue.image || ""];
  const repair = issue.resolutionProof?.images?.[0];
  const proofNote = issue.resolutionProof?.note;
  const confirmation = issue.citizenConfirmation;
  const deadline = getDeadline(issue);
  const isMine = currentUser && issue.reporterId === currentUser.id;
  const place = [getAddress(issue), issue.location?.ward, issue.location?.zone].filter(Boolean).join(", ");

  return (
    <Sheet title={issue.title} kicker={`${issue.id}, ${t(`category.${getCategory(issue.category).slug}`)}`} onClose={onClose}>
      {repair ? (
        <CompareSlider issue={issue} before={photos[0]} after={repair} />
      ) : (
        <div className="sheet__photos">
          {photos.map((src, index) => (
            <IssuePhoto key={src || index} issue={issue} src={src} alt={t("photo.ofIssue", { title: issue.title, number: index + 1 })} />
          ))}
        </div>
      )}

      <Journey issue={issue} />

      {onConfirm && isMine && needsConfirmation(issue) && <CitizenCheck issue={issue} onConfirm={onConfirm} />}

      {confirmation?.reopened && issue.status !== "Resolved" && (
        <div className="banner banner--warning">
          <RotateCcw size={18} strokeWidth={2} aria-hidden="true" />
          <span>
            <strong>{t("issue.reopened")}</strong> {confirmation.feedback}
          </span>
        </div>
      )}

      <div className="sheet__lead">
        <div>
          <p>{issue.description}</p>
          {issue.voiceNoteText && <p className="muted small">{t("issue.voiceNote", { text: issue.voiceNoteText })}</p>}
          <div className="sheet__badges">
            <StatusBadge status={issue.status} />
            <PriorityBadge priority={issue.priority} />
            {issue.isFlagged && <span className="badge pill-danger">{t("moderate.flagged")}</span>}
            {onUpvote && <UpvoteButton issue={issue} currentUserId={currentUser?.id} onUpvote={onUpvote} withLabel />}
          </div>
        </div>
        {deadline && (
          <Milestone
            color={deadline.isLate ? "var(--pin-high)" : urgencyColor(issue)}
            value={deadline.value}
            unit={t(`sla.stone.${deadline.isLate ? "late" : "left"}.${deadline.unit}`, { count: deadline.value })}
          />
        )}
      </div>

      <dl className="facts">
        <div>
          <dt>{t("issue.place")}</dt>
          <dd>{place || t("issue.noAddress")}</dd>
        </div>
        <div>
          <dt>{t("issue.department")}</dt>
          <dd>{t(`department.${issue.department}`, issue.department)}</dd>
        </div>
        <div>
          <dt>{t("issue.assignedTo")}</dt>
          <dd>{issue.assignedTo || t("issue.nobody")}</dd>
        </div>
        <div>
          <dt>{t("issue.reportedBy")}</dt>
          <dd>{issue.reportedBy}</dd>
        </div>
        {issue.priorityReason && (
          <div>
            <dt>{t("issue.whyUrgent")}</dt>
            <dd>{issue.priorityReason}</dd>
          </div>
        )}
      </dl>

      {proofNote && (
        <div className="box box--done">
          <h3>{t("issue.repairNote")}</h3>
          <p>{proofNote}</p>
          {confirmation?.confirmed && (
            <p className="small" style={{ marginTop: "0.5rem" }}>
              <strong>{t("issue.citizenConfirmed")}</strong>
              {confirmation.rating ? ` ${t("check.stars", { count: confirmation.rating })}.` : ""} {confirmation.feedback}
            </p>
          )}
        </div>
      )}

      {onAssign && (
        <div className="box">
          <h3>{t("assign.title")}</h3>
          <WorkerPicker issue={issue} workers={workers || []} onAssign={onAssign} id="sheet-worker" />
        </div>
      )}
      {onUpdateStatus && <StatusForm key={issue.status} issue={issue} onUpdateStatus={onUpdateStatus} />}
      {onMerge && onFlag && <Moderation issue={issue} onMerge={onMerge} onFlag={onFlag} />}

      <section>
        <h3 style={{ marginBottom: "0.875rem", fontSize: "1.1875rem" }}>{t("issue.log")}</h3>
        <ol className="log">
          {(issue.timeline || []).map((entry, index) => (
            <li key={index} style={{ "--dot": LOG_COLOR[entry.status] || "var(--paint)" }}>
              <strong>{entry.note || t(`status.${entry.status}`, entry.status)}</strong>
              <span>
                {[entry.by, formatDateTime(entry.at, i18n.language)].filter(Boolean).join(", ")}
              </span>
            </li>
          ))}
        </ol>
      </section>
    </Sheet>
  );
}

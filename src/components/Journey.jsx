import { useTranslation } from "react-i18next";
import { Camera, CheckCheck, Send, UserCheck } from "lucide-react";
import Milestone from "./Milestone";
import { STAGES, getJourney } from "../utils/journey";
import { formatDate } from "../utils/format";

const ICONS = { reported: Send, assigned: UserCheck, fixed: Camera, confirmed: CheckCheck };

/** The municipal truck, which has got as far as the report has. */
function Truck() {
  return (
    <svg className="truck" viewBox="0 0 74 40" aria-hidden="true">
      <path d="M3 9h36l4 21H3z" fill="var(--paint)" />
      <path d="M3 9h36l1 5H3z" fill="#fff" opacity=".45" />
      <path d="M11 9v21M20 9v21M29 9v21" stroke="#241a00" strokeOpacity=".22" strokeWidth="1.6" />
      <path d="M45 12h13c2 0 3 .7 4 2.3L68 23v7H43z" fill="var(--art-blue)" />
      <path d="M50 15.5h7.5c1 0 1.5.4 2 1.2L63 22.5H50z" fill="#dff1f3" />
      <path d="M66 25h3v3h-3z" fill="#ffe9a8" />
      <path d="M1 30h70v3H1z" fill="var(--asphalt-edge)" />
      {[14, 28, 58].map((x) => (
        <g key={x} className="truck__wheel">
          <circle cx={x} cy="33" r="6" fill="#1a2428" />
          <circle cx={x} cy="33" r="2.4" fill="#c9d3d1" />
        </g>
      ))}
    </svg>
  );
}

/** The whole way a report goes, with a milestone for each stage. Without an issue it explains the way. */
export default function Journey({ issue, notes }) {
  const { t, i18n } = useTranslation();
  const journey = issue ? getJourney(issue) : null;
  const steps = journey ? journey.steps : STAGES.map((key) => ({ key, isDone: true, at: null }));
  const stage = journey ? journey.stage : STAGES.length - 1;

  return (
    <div className="journey" style={{ "--stage": stage }} data-explains={!issue}>
      <ol className="journey__steps">
        {steps.map((step, index) => (
          <li key={step.key} className="journey__step" data-done={step.isDone} data-now={journey ? index === stage : undefined} style={{ "--i": index }}>
            <Milestone
              size="sm"
              icon={ICONS[step.key]}
              color={step.isDone ? (step.key === "reported" || step.key === "assigned" ? "var(--paint)" : "var(--pin-fixed)") : "var(--stone-edge)"}
              value={index + 1}
            />
            <span className="journey__label">
              {t(`journey.${step.key}`)}
              {step.isDone && issue && <span className="sr-only"> ({t("journey.done")})</span>}
            </span>
            {step.at && <span className="journey__at">{formatDate(step.at, i18n.language)}</span>}
            {notes && <span className="journey__note">{notes[step.key]}</span>}
          </li>
        ))}
      </ol>
      <div className="road journey__road" aria-hidden="true">
        <Truck />
      </div>
    </div>
  );
}

/** The same way, small enough for a card. */
export function JourneyLine({ issue }) {
  const { t } = useTranslation();
  const { steps, stage, isReopened } = getJourney(issue);
  const current = steps[stage].key;
  const text = isReopened
    ? t("journey.nowReopened")
    : current === "assigned" && issue.assignedTo
      ? t("journey.nowWith", { name: issue.assignedTo })
      : t(`journey.now.${current}`);

  return (
    <div className="journey-line">
      <span className="journey-line__track" aria-hidden="true">
        {steps.map((step, index) => (
          <i key={step.key} data-done={step.isDone} data-next={index === stage + 1} data-kind={step.key} />
        ))}
      </span>
      <span className="journey-line__text">{text}</span>
    </div>
  );
}

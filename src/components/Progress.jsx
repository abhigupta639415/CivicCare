import { useTranslation } from "react-i18next";
import { Check } from "lucide-react";
import { STAGES, getJourney } from "../utils/journey";
import { formatDate } from "../utils/format";

/** The four stages of a complaint. With an issue it shows how far that one has got. */
export default function Progress({ issue }) {
  const { t, i18n } = useTranslation();

  if (!issue) {
    return (
      <ol className="progress progress--guide">
        {STAGES.map((key, index) => (
          <li key={key}>
            <span className="progress__mark" aria-hidden="true">
              {index + 1}
            </span>
            <span className="progress__label">{t(`journey.${key}`)}</span>
            <span className="progress__note">{t(`way.${key}`)}</span>
          </li>
        ))}
      </ol>
    );
  }

  return (
    <ol className="progress">
      {getJourney(issue).steps.map(({ key, isDone, at }, index) => (
        <li key={key} data-done={isDone}>
          <span className="progress__mark" aria-hidden="true">
            {isDone ? <Check size={18} strokeWidth={3} /> : index + 1}
          </span>
          <span className="progress__label">
            {t(`journey.${key}`)}
            {isDone && <span className="sr-only"> ({t("journey.done")})</span>}
          </span>
          {at && <span className="progress__at">{formatDate(at, i18n.language)}</span>}
        </li>
      ))}
    </ol>
  );
}

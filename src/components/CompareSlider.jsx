import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ChevronsLeftRight } from "lucide-react";
import IssuePhoto from "./IssuePhoto";

/** Before and after in one frame. Drag, tap or use the arrow keys to uncover the repair. */
export default function CompareSlider({ issue, before, after }) {
  const { t } = useTranslation();
  const [at, setAt] = useState(100);
  const [isDragging, setIsDragging] = useState(false);

  // Starts on the problem, then pulls back halfway to show that there is something to uncover.
  useEffect(() => {
    const timer = setTimeout(() => setAt(50), 550);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="compare" data-dragging={isDragging} style={{ "--at": `${at}%` }}>
      <IssuePhoto issue={issue} src={after} alt={t("issue.afterAlt")} className="compare__after" />
      <IssuePhoto issue={issue} src={before} alt={t("issue.beforeAlt")} className="compare__before" />
      <span className="compare__tag compare__tag--before" style={{ opacity: at > 16 ? 1 : 0 }}>
        {t("issue.before")}
      </span>
      <span className="compare__tag compare__tag--after" style={{ opacity: at < 84 ? 1 : 0 }}>
        {t("issue.after")}
      </span>
      <span className="compare__line" aria-hidden="true">
        <span>
          <ChevronsLeftRight size={20} strokeWidth={2.25} />
        </span>
      </span>
      <input
        type="range"
        min="0"
        max="100"
        value={at}
        aria-label={t("issue.compareLabel")}
        aria-valuetext={t("issue.compareValue", { count: Math.round(100 - at) })}
        onChange={(event) => setAt(Number(event.target.value))}
        onPointerDown={() => setIsDragging(true)}
        onPointerUp={() => setIsDragging(false)}
        onPointerCancel={() => setIsDragging(false)}
      />
    </div>
  );
}

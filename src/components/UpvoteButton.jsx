import { useState } from "react";
import { useTranslation } from "react-i18next";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { ArrowBigUp } from "lucide-react";
import { useToast } from "./Toast";
import { getVotes } from "../utils/journey";

/** "This affects me too." The count rolls up or down, so it is clear the vote was counted. */
export default function UpvoteButton({ issue, currentUserId, onUpvote, withLabel = false }) {
  const { t } = useTranslation();
  const toast = useToast();
  const [isBusy, setIsBusy] = useState(false);
  const votes = getVotes(issue);
  const isMine = Boolean(currentUserId && issue.upvotes?.includes(currentUserId));

  async function handleClick() {
    if (isBusy) return;
    setIsBusy(true);
    try {
      await onUpvote(issue.id);
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <button
      type="button"
      className="upvote"
      data-mine={isMine}
      aria-pressed={isMine}
      aria-label={withLabel ? undefined : t("issue.upvoteLabel", { title: issue.title, count: votes })}
      /* Not `disabled`, which would throw a keyboard user off the button */
      aria-busy={isBusy}
      onClick={handleClick}
    >
      <ArrowBigUp size={18} strokeWidth={2} aria-hidden="true" />
      <span className="upvote__count">
        <AnimatePresence initial={false} mode="popLayout">
          <m.span
            key={votes}
            initial={{ y: isMine ? 14 : -14, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: isMine ? -14 : 14, opacity: 0 }}
            transition={{ duration: 0.22 }}
          >
            {votes}
          </m.span>
        </AnimatePresence>
      </span>
      {withLabel && <span> {t("issue.upvote")}</span>}
    </button>
  );
}

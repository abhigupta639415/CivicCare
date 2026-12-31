import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ThumbsUp } from "lucide-react";
import { useToast } from "./Toast";
import { getVotes } from "../utils/journey";

/** "This affects me too." */
export default function UpvoteButton({ issue, currentUserId, onUpvote }) {
  const { t } = useTranslation();
  const toast = useToast();
  const [isBusy, setIsBusy] = useState(false);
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
      /* Not `disabled`, which would throw a keyboard user off the button */
      aria-busy={isBusy}
      onClick={handleClick}
    >
      <ThumbsUp size={16} strokeWidth={2} aria-hidden="true" />
      <span>{t("issue.upvote")}</span> <span className="upvote__count">({getVotes(issue)})</span>
    </button>
  );
}

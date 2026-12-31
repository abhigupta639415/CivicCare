import { useTranslation } from "react-i18next";
import { MapPin } from "lucide-react";
import CategoryIcon from "./CategoryIcon";
import IssuePhoto from "./IssuePhoto";
import UpvoteButton from "./UpvoteButton";
import { JourneyLine } from "./Journey";
import { PriorityBadge, SlaBadge } from "./Badges";
import { getAddress } from "../utils/journey";
import { getCategory } from "../utils/categories";

export default function IssueCard({ issue, onOpen, onUpvote, currentUserId, children }) {
  const { t } = useTranslation();
  const address = getAddress(issue);

  return (
    <article className="issue-card">
      <div className="issue-card__photo">
        <IssuePhoto issue={issue} loading="lazy" />
        <span className="issue-card__kind">
          <CategoryIcon category={issue.category} size={16} />
          {t(`category.${getCategory(issue.category).slug}`)}
        </span>
      </div>
      <div className="issue-card__body">
        <h3 className="issue-card__title">
          {onOpen ? (
            <button type="button" onClick={() => onOpen(issue)}>
              {issue.title}
            </button>
          ) : (
            issue.title
          )}
        </h3>
        <p className="issue-card__place">
          <MapPin size={14} strokeWidth={2} aria-hidden="true" />
          <span>{address || t("issue.noAddress")}</span>
        </p>
        <JourneyLine issue={issue} />
        <div className="issue-card__foot">
          <PriorityBadge priority={issue.priority} />
          <SlaBadge issue={issue} />
          {onUpvote && <UpvoteButton issue={issue} currentUserId={currentUserId} onUpvote={onUpvote} />}
        </div>
        {children}
      </div>
    </article>
  );
}

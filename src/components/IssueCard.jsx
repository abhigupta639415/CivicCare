import { Inbox, MapPin } from "lucide-react";
import { StatusBadge, PriorityBadge, SlaBadge } from "./Badges";

const FALLBACK_IMG = "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=600&q=60";

export function IssueCard({ issue, onClick, onUpvote, currentUserId }) {
  const imgSrc = issue.images?.[0] || issue.image || FALLBACK_IMG;
  const locText = typeof issue.location === "string" ? issue.location : issue.location?.address || issue.locationText || "Location pending";
  const hasUpvoted = currentUserId && issue.upvotes?.includes(currentUserId);

  return (
    <article className="issue-card">
      {onClick ? (
        <button type="button" className="issue-card-media-btn" onClick={onClick} aria-label={`Open issue ${issue.id}: ${issue.title}`}>
          <img src={imgSrc} alt={issue.title} loading="lazy" />
        </button>
      ) : (
        <img src={imgSrc} alt={issue.title} loading="lazy" />
      )}
      <div className="body">
        <div className="top-row">
          <h4>
            {onClick ? (
              <button type="button" className="issue-card-title-btn" onClick={onClick}>
                {issue.title}
              </button>
            ) : (
              issue.title
            )}
          </h4>
          <StatusBadge status={issue.status} />
        </div>
        <div className="loc">
          <MapPin size={13} strokeWidth={1.75} aria-hidden="true" />
          <span>{locText}</span>
        </div>
        <p className="desc">{issue.description}</p>
        <div className="meta-row">
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
            <PriorityBadge priority={issue.priority} />
            <SlaBadge issue={issue} />
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            {onUpvote ? (
              <button
                type="button"
                className={`upvote-chip ${hasUpvoted ? "active" : ""}`}
                onClick={() => onUpvote(issue.id)}
                aria-label={`Upvote issue ${issue.id}`}
                aria-pressed={Boolean(hasUpvoted)}
              >
                ▲ {issue.upvoteCount ?? issue.upvotes?.length ?? 0}
              </button>
            ) : (
              <span className="muted-sm">▲ {issue.upvoteCount ?? issue.upvotes?.length ?? 0}</span>
            )}
            <span className="mono-id">{issue.id}</span>
          </div>
        </div>
      </div>
    </article>
  );
}

export function Loading({ label = "Loading..." }) {
  return (
    <div className="skeleton-wrap" role="status" aria-live="polite" aria-label={label}>
      <div className="skeleton-row">
        <div className="skeleton-card" />
        <div className="skeleton-card" />
        <div className="skeleton-card" />
      </div>
      <div className="muted-sm" style={{ textAlign: "center", marginTop: 12 }}>{label}</div>
    </div>
  );
}

export function EmptyState({ text = "Nothing here yet" }) {
  return (
    <div className="empty-state">
      <div className="empty-icon-wrap" aria-hidden="true">
        <Inbox size={24} strokeWidth={1.75} />
      </div>
      <p>{text}</p>
    </div>
  );
}

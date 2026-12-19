import { StatusBadge, PriorityBadge, SlaBadge } from "./Badges";

const FALLBACK_IMG = "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=600&q=60";

export function IssueCard({ issue, onClick, onUpvote, currentUserId }) {
  const imgSrc = issue.images?.[0] || issue.image || FALLBACK_IMG;
  const locText = typeof issue.location === "string" ? issue.location : issue.location?.address || issue.locationText || "Location pending";
  const hasUpvoted = currentUserId && issue.upvotes?.includes(currentUserId);
  return (
    <div
      className="issue-card"
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onClick(); } } : undefined}
      style={{ cursor: onClick ? "pointer" : "default" }}
    >
      <img src={imgSrc} alt={issue.title} loading="lazy" />
      <div className="body">
        <div className="top-row">
          <h4>{issue.title}</h4>
          <StatusBadge status={issue.status} />
        </div>
        <div className="loc">📍 {locText}</div>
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
                onClick={(e) => {
                  e.stopPropagation();
                  onUpvote(issue.id);
                }}
                aria-label={`Upvote issue ${issue.id}`}
              >
                ▲ {issue.upvoteCount ?? issue.upvotes?.length ?? 0}
              </button>
            ) : (
              <span className="muted-sm">▲ {issue.upvoteCount ?? issue.upvotes?.length ?? 0}</span>
            )}
            <span>{issue.id}</span>
          </div>
        </div>
      </div>
    </div>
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
      <div className="muted-sm" style={{ textAlign: "center", marginTop: 10 }}>{label}</div>
    </div>
  );
}

export function EmptyState({ icon = "📭", text = "Nothing here yet" }) {
  return (
    <div className="empty-state">
      <div className="icon">{icon}</div>
      <p>{text}</p>
    </div>
  );
}

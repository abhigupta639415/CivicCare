import { StatusBadge, PriorityBadge } from "./Badges";

const FALLBACK_IMG = "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=600&q=60";

export function IssueCard({ issue, onClick }) {
  const imgSrc = issue.images?.[0] || issue.image || FALLBACK_IMG;
  const locText = typeof issue.location === "string" ? issue.location : issue.location?.address || issue.locationText || "Location pending";
  return (
    <div className="issue-card" onClick={onClick} style={{ cursor: onClick ? "pointer" : "default" }}>
      <img src={imgSrc} alt={issue.title} loading="lazy" />
      <div className="body">
        <div className="top-row">
          <h4>{issue.title}</h4>
          <StatusBadge status={issue.status} />
        </div>
        <div className="loc">📍 {locText}</div>
        <p className="desc">{issue.description}</p>
        <div className="meta-row">
          <PriorityBadge priority={issue.priority} />
          <span>{issue.id}</span>
        </div>
      </div>
    </div>
  );
}

export function Loading({ label = "Loading..." }) {
  return <div className="loading-screen">{label}</div>;
}

export function EmptyState({ icon = "📭", text = "Nothing here yet" }) {
  return (
    <div className="empty-state">
      <div className="icon">{icon}</div>
      <p>{text}</p>
    </div>
  );
}

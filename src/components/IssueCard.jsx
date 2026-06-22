import { StatusBadge, PriorityBadge } from "./Badges";

export function IssueCard({ issue, onClick }) {
  return (
    <div className="issue-card" onClick={onClick} style={{ cursor: onClick ? "pointer" : "default" }}>
      <img src={issue.image} alt={issue.title} />
      <div className="body">
        <div className="top-row">
          <h4>{issue.title}</h4>
          <StatusBadge status={issue.status} />
        </div>
        <div className="loc">📍 {issue.location}</div>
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

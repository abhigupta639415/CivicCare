export default function StatCard({ label, value, variant = "default", subtext = "" }) {
  return (
    <div className={`stat-card stat-${variant}`}>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      {subtext && <div className="stat-sub">{subtext}</div>}
    </div>
  );
}

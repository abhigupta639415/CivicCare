import { useTranslation } from "react-i18next";

const PARTS = [
  { key: "resolved", color: "var(--success)" },
  { key: "onTime", color: "var(--info)" },
  { key: "overdue", color: "var(--danger)" },
];

/** Reports per department, split into fixed, in time and late. The table below it has every figure. */
export default function DepartmentBars({ rows }) {
  const { t } = useTranslation();
  const data = rows
    .filter((row) => row.total > 0)
    .map((row) => ({
      ...row,
      overdue: row.overdueCount || 0,
      onTime: Math.max(0, row.total - row.resolved - (row.overdueCount || 0)),
    }))
    .sort((a, b) => b.overdue - a.overdue || b.total - a.total);
  const longest = Math.max(1, ...data.map((row) => row.total));

  return (
    <figure className="bars">
      <figcaption className="bars__legend">
        {PARTS.map(({ key, color }) => (
          <span key={key}>
            <i style={{ background: color }} /> {t(`chart.${key}`)}
          </span>
        ))}
      </figcaption>
      <ul>
        {data.map((row, index) => {
          const name = t(`department.${row.department}`, row.department);
          const summary = PARTS.map(({ key }) => `${t(`chart.${key}`)}: ${row[key]}`).join(", ");
          return (
            <li key={row.department} style={{ "--i": index }}>
              <span className="bars__name">{name}</span>
              <span className="bars__track" tabIndex={0} role="img" aria-label={`${name}. ${summary}`}>
                <span className="bars__bar" style={{ width: `${(row.total / longest) * 100}%` }}>
                  {PARTS.filter(({ key }) => row[key] > 0).map(({ key, color }) => (
                    <i key={key} style={{ flexGrow: row[key], background: color }} />
                  ))}
                </span>
                <span className="bars__total">{row.total}</span>
                <span className="bars__tip" aria-hidden="true">
                  {PARTS.map(({ key, color }) => (
                    <span key={key}>
                      <i style={{ background: color }} /> {t(`chart.${key}`)} <strong>{row[key]}</strong>
                    </span>
                  ))}
                </span>
              </span>
            </li>
          );
        })}
      </ul>
    </figure>
  );
}

export default function DataTable({ columns, rows, rowKey = "id", caption = "", emptyText = "No records found." }) {
  if (!rows || rows.length === 0) {
    return <div className="empty-state"><p>{emptyText}</p></div>;
  }

  return (
    <div className="table-wrap" role="region" aria-label={caption || "Data table"} tabIndex={0}>
      <table className="data-table">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key} scope="col">{col.header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, idx) => (
            <tr key={row[rowKey] ?? idx}>
              {columns.map((col) => (
                <td key={col.key} data-label={col.header}>
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

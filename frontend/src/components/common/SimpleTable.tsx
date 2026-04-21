type SimpleTableProps = {
  headers: Array<string | number>;
  rows: Array<Array<string | number | null>>;
};

export function SimpleTable({ headers, rows }: SimpleTableProps) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>{headers.map((header) => <th key={String(header)}>{header}</th>)}</tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr><td colSpan={headers.length} className="empty">Chưa có dữ liệu.</td></tr>
          ) : rows.map((row, index) => (
            <tr key={index}>{row.map((cell, cellIndex) => <td key={`${index}-${cellIndex}`}>{cell ?? '-'}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

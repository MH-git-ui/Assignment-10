import "./bar-chart.css";

export function BarChart({ id, title, description, rows, empty, format }: {
  id: string;
  title: string;
  description: string;
  rows: { key?: string; label: string; value: number }[];
  empty: string;
  format: (value: number) => string;
}) {
  const max = rows.reduce((largest, row) => Math.max(largest, row.value), 0);
  return (
    <section className="dashboard-chart" aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      <p>{description}</p>
      {max === 0 && <p className="dashboard-empty">{empty}</p>}
      {rows.length > 0 && (
        <ul className="dashboard-bars">
          {rows.map(({ key, label, value }) => (
            <li key={key ?? label}>
              <div><span>{label}</span><strong>{format(value)}</strong></div>
              <span className="dashboard-track" aria-hidden="true">
                <span style={{ width: `${max > 0 ? 100 * value / max : 0}%` }} />
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

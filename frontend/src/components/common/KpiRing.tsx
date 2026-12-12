export function KpiRing({ index }: { index: number }) {
  const values = [76, 38, 64, 52];
  const percentage = values[index % values.length] ?? 50;
  return (
    <div className={`kpi-ring kpi-ring-${index % 4}`} aria-hidden="true">
      <svg viewBox="0 0 52 52">
        <circle className="ring-track" cx="26" cy="26" r="22" />
        <circle
          className="ring-value"
          cx="26"
          cy="26"
          r="22"
          pathLength="100"
          strokeDasharray={`${percentage} 100`}
        />
      </svg>
      <span>{percentage}%</span>
    </div>
  );
}

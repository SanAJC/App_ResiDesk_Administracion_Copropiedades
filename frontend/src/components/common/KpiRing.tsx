export function KpiRing({ index, porcentaje }: { index: number; porcentaje: number }) {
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
          strokeDasharray={`${porcentaje} 100`}
        />
      </svg>
      <span>{porcentaje}%</span>
    </div>
  );
}

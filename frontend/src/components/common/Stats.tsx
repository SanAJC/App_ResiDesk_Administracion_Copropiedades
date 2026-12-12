import { Building2 } from "lucide-react";
import { KpiRing } from "@/components/common/KpiRing";

export function Stats({
  items,
}: {
  items: { label: string; value: string; note: string; icon: typeof Building2 }[];
}) {
  return (
    <div className="stats-grid">
      {items.map(({ label, value, note, icon: Icon }, index) => (
        <article className="stat-item" key={label}>
          <div className="kpi-heading">
            <span>{label}</span>
            <Icon className="size-4" />
          </div>
          <div className="kpi-main">
            <div>
              <strong>{value}</strong>
              <p>{note}</p>
            </div>
            <KpiRing index={index} />
          </div>
        </article>
      ))}
    </div>
  );
}

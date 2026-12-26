import { Building2 } from "lucide-react";
import { KpiRing } from "@/components/common/KpiRing";

export function Stats({
  items,
}: {
  items: {
    label: string;
    value: string;
    note: string;
    icon: typeof Building2;
    /** El círculo solo se muestra si hay un porcentaje real. */
    porcentaje?: number | null;
  }[];
}) {
  return (
    <div className="stats-grid">
      {items.map(({ label, value, note, icon: Icon, porcentaje }, index) => (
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
            {porcentaje != null && <KpiRing index={index} porcentaje={porcentaje} />}
          </div>
        </article>
      ))}
    </div>
  );
}

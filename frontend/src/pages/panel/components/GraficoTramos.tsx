import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { money } from "@/lib/residesk";
import type { CarteraPanel } from "@/types/panel";

const config = { valor: { label: "Saldo", color: "var(--chart-neutral)" } };
const compacto = new Intl.NumberFormat("es-CO", { notation: "compact" });

export function GraficoTramos({ tramos }: { tramos: CarteraPanel["tramos"] }) {
  const unidades = tramos.reduce((total, t) => total + t.unidades, 0);

  return (
    <section className="dashboard-chart-surface">
      <div className="section-header">
        <div>
          <h2>Cartera por días de mora</h2>
          <p className="chart-subtitle">Cartera vigente · COP</p>
        </div>
      </div>
      <div className="chart-total">
        <strong>{unidades}</strong>
        <span>{unidades === 1 ? "unidad en mora" : "unidades en mora"}</span>
      </div>
      {!unidades ? (
        <p className="empty-state">No hay unidades en mora.</p>
      ) : (
        <ChartContainer
          config={config}
          className="dashboard-area-chart"
          aria-label="Saldo en mora por tramos de días"
        >
          <BarChart
            accessibilityLayer
            data={tramos}
            margin={{ top: 12, right: 0, left: 0, bottom: 0 }}
          >
            <CartesianGrid vertical={false} stroke="var(--chart-grid)" strokeDasharray="3 6" />
            <XAxis dataKey="nombre" tickLine={false} axisLine={false} tickMargin={12} />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={48}
              tickFormatter={(v) => compacto.format(Number(v))}
            />
            <ChartTooltip
              cursor={{ fill: "var(--chart-grid)" }}
              content={
                <ChartTooltipContent
                  formatter={(value, _nombre, item) => (
                    <span>
                      {money(Number(value))} · {item.payload.unidades} unidades
                    </span>
                  )}
                />
              }
            />
            <Bar dataKey="valor" fill="var(--chart-neutral)" radius={1} isAnimationActive={false} />
          </BarChart>
        </ChartContainer>
      )}
      <div className="chart-footnote">
        <span>Cada unidad cuenta con todo su saldo en el tramo de su mora más antigua.</span>
      </div>
    </section>
  );
}

import { useId } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { money } from "@/lib/residesk";
import type { CarteraPanel } from "@/types/panel";

const config = { valor: { label: "Cartera en mora", color: "var(--emerald)" } };
const compacto = new Intl.NumberFormat("es-CO", { notation: "compact" });
const nombreMes = (mes: string) =>
  new Intl.DateTimeFormat("es-CO", { month: "short", year: "2-digit", timeZone: "UTC" }).format(
    new Date(`${mes}-01T00:00:00Z`),
  );

export function GraficoEvolucion({
  evolucion,
  saldo,
}: {
  evolucion: CarteraPanel["evolucion"];
  saldo: number;
}) {
  const relleno = useId().replace(/:/g, "");
  const datos = evolucion.map((punto) => ({ ...punto, etiqueta: nombreMes(punto.mes) }));

  return (
    <section className="dashboard-chart-surface">
      <div className="section-header">
        <div>
          <h2>Evolución de cartera</h2>
          <p className="chart-subtitle">Saldo en mora · COP</p>
        </div>
        <Button variant="ghost" size="icon" asChild title="Ver cartera">
          <Link to="/cartera" aria-label="Ver cartera">
            <ArrowUpRight />
          </Link>
        </Button>
      </div>
      <div className="chart-total">
        <strong>{money(saldo)}</strong>
        <span>Saldo actual</span>
      </div>
      {!datos.length ? (
        <p className="empty-state">Sin cargas de cartera en los últimos 12 meses.</p>
      ) : (
        <ChartContainer
          config={config}
          className="dashboard-area-chart"
          aria-label="Saldo en mora por mes"
        >
          <AreaChart
            accessibilityLayer
            data={datos}
            margin={{ top: 12, right: 12, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id={relleno} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--emerald)" stopOpacity={0.28} />
                <stop offset="100%" stopColor="var(--emerald)" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="var(--chart-grid)" strokeDasharray="3 6" />
            <XAxis
              dataKey="etiqueta"
              tickLine={false}
              axisLine={false}
              tickMargin={12}
              minTickGap={18}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={48}
              tickFormatter={(v) => compacto.format(Number(v))}
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  indicator="line"
                  formatter={(value, _nombre, item) => (
                    <span>
                      {money(Number(value))} · {item.payload.copropiedades} con carga
                    </span>
                  )}
                />
              }
            />
            <Area
              dataKey="valor"
              stroke="var(--emerald)"
              strokeWidth={1.5}
              fill={`url(#${relleno})`}
              dot
              isAnimationActive={false}
            />
          </AreaChart>
        </ChartContainer>
      )}
      <div className="chart-footnote">
        <span>Solo los meses con carga; cada uno suma las copropiedades que cargaron.</span>
      </div>
    </section>
  );
}

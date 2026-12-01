import { useId, useState } from 'react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { money } from '@/lib/residesk';

const chartConfig = {
  amount: { label: 'Cartera', color: 'var(--emerald)' },
  collected: { label: 'Recaudo', color: 'var(--chart-neutral)' },
};
const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

export function DashboardCharts({ debt }: { debt: number }) {
  const gradientId = useId().replace(/:/g, '');
  const [period, setPeriod] = useState('2026');
  const factor = period === '2026' ? 1 : 0.86;
  const data = months.map((month, i) => ({ month, amount: Math.round(debt * (0.68 + (i % 4) * 0.08) * factor), collected: Math.round(debt * (0.24 + ((i * 7) % 9) * 0.065) * factor) }));
  return <div className="dashboard-chart-grid">
    <section className="dashboard-chart-surface">
      <div className="section-header"><div><h2>Evolución de cartera</h2><p className="chart-subtitle">Saldo en mora · COP</p></div><Button variant="ghost" size="icon" asChild title="Ver cartera"><Link to="/cartera" aria-label="Ver cartera"><ArrowUpRight /></Link></Button></div>
      <div className="chart-total"><strong>{money(debt)}</strong><span>Saldo actual</span></div>
      <ChartContainer config={chartConfig} className="dashboard-area-chart" aria-label="Gráfico de área escalonada de cartera">
        <AreaChart accessibilityLayer data={data} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
          <defs><linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--emerald)" stopOpacity={0.28}/><stop offset="100%" stopColor="var(--emerald)" stopOpacity={0.02}/></linearGradient></defs>
          <CartesianGrid vertical={false} stroke="var(--chart-grid)" strokeDasharray="3 6" />
          <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={12} minTickGap={18}/>
          <YAxis tickLine={false} axisLine={false} width={42} tickFormatter={v => `${Math.round(Number(v) / 1000000)}m`}/>
          <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="line" formatter={value => <span>{money(Number(value))}</span>}/>}/>
          <Area type="step" dataKey="amount" stroke="var(--emerald)" strokeWidth={1.5} fill={`url(#${gradientId})`} isAnimationActive={false}/>
        </AreaChart>
      </ChartContainer>
      <div className="chart-footnote"><span className="chart-key"><i/>Cartera en mora</span><span>Datos de ejemplo</span></div>
    </section>
    <section className="dashboard-chart-surface">
      <div className="section-header"><div><h2>Recaudo de administración</h2><p className="chart-subtitle">Resumen mensual · COP</p></div><div className="chart-period"><select aria-label="Año del gráfico" value={period} onChange={e => setPeriod(e.target.value)}><option value="2026">2026</option><option value="2025">2025</option></select><ChevronDown className="size-3"/></div></div>
      <div className="chart-total"><strong>{money(data.reduce((sum, item) => sum + item.collected, 0))}</strong><span>Acumulado de ejemplo</span></div>
      <ChartContainer config={chartConfig} className="dashboard-area-chart" aria-label="Gráfico de barras de recaudo mensual">
        <BarChart accessibilityLayer data={data} margin={{ top: 12, right: 0, left: 0, bottom: 0 }} barCategoryGap="15%">
          <CartesianGrid vertical={false} stroke="var(--chart-grid)" strokeDasharray="3 6"/>
          <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={12} minTickGap={18}/>
          <ChartTooltip cursor={{ fill: 'var(--chart-grid)' }} content={<ChartTooltipContent formatter={value => <span>{money(Number(value))}</span>}/>}/>
          <Bar dataKey="collected" fill="var(--chart-neutral)" radius={1} isAnimationActive={false}/>
        </BarChart>
      </ChartContainer>
      <div className="chart-footnote"><span className="chart-key neutral-key"><i/>Recaudo mensual</span><span>Datos de ejemplo</span></div>
    </section>
  </div>;
}

export function KpiRing({ index }: { index: number }) {
  const values = [76, 38, 64, 52];
  const percentage = values[index % values.length] ?? 50;
  return <div className={`kpi-ring kpi-ring-${index % 4}`} aria-hidden="true"><svg viewBox="0 0 52 52"><circle className="ring-track" cx="26" cy="26" r="22"/><circle className="ring-value" cx="26" cy="26" r="22" pathLength="100" strokeDasharray={`${percentage} 100`}/></svg><span>{percentage}%</span></div>;
}
import { useCallback } from "react";
import { Building2, CalendarDays, MessageSquare, Wallet } from "lucide-react";
import { verPanel } from "@/api/panel";
import { Stats } from "@/components/common/Stats";
import { useConsulta } from "@/hooks/use-consulta";
import { money } from "@/lib/residesk";
import type { CarteraPanel } from "@/types/panel";
import { GraficoEvolucion } from "./GraficoEvolucion";
import { GraficoTramos } from "./GraficoTramos";
import { ProximaAsamblea } from "./ProximaAsamblea";
import { ProximasReservas } from "./ProximasReservas";

const notaCartera = (cartera: CarteraPanel) => {
  if (!cartera.fecha_corte) return "Sin cartera cargada";
  const corte = cartera.fecha_corte.split("-").reverse().join("/");
  return `${cartera.porcentaje_en_mora ?? 0} % de unidades en mora · corte ${corte}`;
};

export function ResumenPanel({ copropiedadId }: { copropiedadId: number | undefined }) {
  const pedir = useCallback(
    (signal: AbortSignal) => verPanel(copropiedadId, signal),
    [copropiedadId],
  );
  const { datos, error } = useConsulta(pedir);

  if (error) return <p className="empty-state">{error}</p>;
  if (!datos) return <p className="empty-state">Cargando…</p>;

  const { cartera, reservas, solicitudes } = datos;
  const cerradas = solicitudes.porcentaje_cerradas_mes;

  return (
    <>
      {cartera.desactualizadas > 0 && (
        <p className="notice" role="alert">
          Hay cartera con más de 35 días ({cartera.desactualizadas} de {datos.copropiedades}):
          conviene cargar la del último corte.
        </p>
      )}
      {cartera.sin_cartera > 0 && datos.copropiedades > 1 && (
        <p className="notice">
          {cartera.sin_cartera} de {datos.copropiedades} copropiedades todavía no tienen cartera y
          no entran en el saldo.
        </p>
      )}
      <Stats
        items={[
          {
            label: "Copropiedades",
            value: String(datos.copropiedades).padStart(2, "0"),
            note: `${datos.unidades} unidades · ${datos.porcentaje_con_cuenta ?? 0} % con residente con cuenta`,
            icon: Building2,
            porcentaje: datos.porcentaje_con_cuenta,
          },
          {
            label: "Saldo en mora",
            value: money(cartera.saldo_mora),
            note: notaCartera(cartera),
            icon: Wallet,
            porcentaje: cartera.fecha_corte ? cartera.porcentaje_en_mora : null,
          },
          {
            label: "Reservas · 7 días",
            value: String(reservas.aprobadas_semana).padStart(2, "0"),
            note: `Aprobadas · ${reservas.pendientes} por aprobar`,
            icon: CalendarDays,
          },
          {
            label: "Solicitudes abiertas",
            value: String(solicitudes.abiertas).padStart(2, "0"),
            note: `${solicitudes.sin_ver} sin ver${cerradas === null ? "" : ` · ${cerradas} % cerradas del mes`}`,
            icon: MessageSquare,
            porcentaje: cerradas,
          },
        ]}
      />
      <div className="dashboard-chart-grid">
        <GraficoEvolucion evolucion={cartera.evolucion} saldo={cartera.saldo_mora} />
        <GraficoTramos tramos={cartera.tramos} />
      </div>
      <ProximasReservas reservas={reservas.proximas} />
      <ProximaAsamblea asamblea={datos.asamblea} />
    </>
  );
}

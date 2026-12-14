import { useCallback } from "react";
import { Building2, CalendarDays, CheckCircle2, Clock } from "lucide-react";
import { listarReservas } from "@/api/reservas";
import { Stats } from "@/components/common/Stats";
import { useConsulta } from "@/hooks/use-consulta";
import { diaDe, horaDe } from "@/lib/fecha";
import { proximaAprobada } from "@/lib/reserva";
import type { Zona } from "@/types/reserva";

export function ResumenReservas({
  copropiedadId,
  zonas,
}: {
  copropiedadId: number;
  zonas: Zona[];
}) {
  const pedir = useCallback(
    async (signal: AbortSignal) => {
      const [pendientes, aprobadas] = await Promise.all([
        listarReservas(copropiedadId, { estado: "PENDIENTE" }, signal),
        listarReservas(copropiedadId, { estado: "APROBADA" }, signal),
      ]);
      const proxima = await proximaAprobada(async (pagina) =>
        pagina === 1
          ? aprobadas
          : listarReservas(copropiedadId, { estado: "APROBADA", pagina }, signal),
      );
      return { pendientes: pendientes.total, confirmadas: aprobadas.total, proxima };
    },
    [copropiedadId],
  );
  const { datos } = useConsulta(pedir);
  const proxima = datos?.proxima;

  return (
    <Stats
      items={[
        {
          label: "Reservas pendientes",
          value: datos ? String(datos.pendientes) : "…",
          note: "Esperan tu aprobación",
          icon: Clock,
        },
        {
          label: "Confirmadas",
          value: datos ? String(datos.confirmadas) : "…",
          note: "Turnos por venir",
          icon: CheckCircle2,
        },
        {
          label: "Zonas comunes",
          value: String(zonas.filter((z) => z.activa).length),
          note: "Activas",
          icon: Building2,
        },
        {
          label: "Próxima reserva",
          value: proxima ? diaDe(proxima.inicio).slice(0, 5) : "—",
          note: proxima
            ? `${proxima.zona_comun.nombre} · ${horaDe(proxima.inicio)}`
            : "Sin reservas confirmadas",
          icon: CalendarDays,
        },
      ]}
    />
  );
}

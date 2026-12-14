import { Link } from "react-router-dom";
import { ArrowUpRight, CalendarDays } from "lucide-react";
import { misReservas } from "@/api/reservas";
import { Status } from "@/components/common/Status";
import { Button } from "@/components/ui/button";
import { useConsulta } from "@/hooks/use-consulta";
import { turnoDe } from "@/lib/fecha";
import { ESTADOS_RESERVA, porVenir, proximaAprobada } from "@/lib/reserva";

// La más cercana entre las confirmadas y las que esperan aprobación
async function proxima(signal: AbortSignal) {
  const [confirmada, pendientes] = await Promise.all([
    proximaAprobada((pagina) => misReservas({ estado: "APROBADA", pagina }, signal)),
    misReservas({ estado: "PENDIENTE" }, signal),
  ]);
  const candidatas = [...pendientes.reservas.filter(porVenir), ...(confirmada ? [confirmada] : [])];
  candidatas.sort((a, b) => a.inicio.localeCompare(b.inicio));
  return { reserva: candidatas[0] };
}

export function TarjetaReserva() {
  const { datos, error } = useConsulta(proxima);
  const reserva = datos?.reserva;

  return (
    <section className="resident-overview">
      <div className="resident-section-heading">
        <CalendarDays />
        <h2>Tu próxima reserva</h2>
      </div>
      {error && <p>{error}</p>}
      {!datos && !error && <p>Cargando…</p>}
      {datos && !reserva && <p>Aún no tienes reservas activas.</p>}
      {reserva && (
        <>
          <Status>{ESTADOS_RESERVA[reserva.estado]}</Status>
          <h3>{reserva.zona_comun.nombre}</h3>
          <p>{turnoDe(reserva)}</p>
        </>
      )}
      <Button variant="link" asChild>
        <Link to="/residente/reservas">
          Ver mis reservas
          <ArrowUpRight />
        </Link>
      </Button>
    </section>
  );
}

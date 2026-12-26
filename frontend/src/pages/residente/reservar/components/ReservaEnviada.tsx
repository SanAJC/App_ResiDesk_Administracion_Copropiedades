import { ArrowUpRight, Check } from "lucide-react";
import { Link } from "react-router-dom";
import { Status } from "@/components/common/Status";
import { Button } from "@/components/ui/button";
import { turnoDe } from "@/lib/fecha";
import { ESTADOS_RESERVA } from "@/lib/reserva";
import type { Reserva } from "@/types/reserva";

export function ReservaEnviada({ reserva }: { reserva: Reserva }) {
  const pendiente = reserva.estado === "PENDIENTE";

  return (
    <section className="resident-success">
      <span>
        <Check />
      </span>
      <h1>{pendiente ? "Solicitud recibida" : "Reserva confirmada"}</h1>
      <p>
        {reserva.zona_comun.nombre} · {turnoDe(reserva)}
      </p>
      <Status>{ESTADOS_RESERVA[reserva.estado]}</Status>
      <p>
        {pendiente
          ? "Tu reserva espera la aprobación de la administración."
          : "El turno quedó a tu nombre."}
      </p>
      <Button asChild>
        <Link to="/residente/reservas">
          Ver mis reservas
          <ArrowUpRight />
        </Link>
      </Button>
    </section>
  );
}

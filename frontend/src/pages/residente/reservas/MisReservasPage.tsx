import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, Plus } from "lucide-react";
import { toast } from "sonner";
import { cancelarReserva, misReservas } from "@/api/reservas";
import { BotonConfirmar } from "@/components/common/BotonConfirmar";
import { Paginacion } from "@/components/common/Paginacion";
import { Status } from "@/components/common/Status";
import { Button } from "@/components/ui/button";
import { useConsulta } from "@/hooks/use-consulta";
import { turnoDe } from "@/lib/fecha";
import { ESTADOS_RESERVA, sePuedeCancelar } from "@/lib/reserva";

export function MisReservasPage() {
  const [pagina, setPagina] = useState(1);
  const pedir = useCallback((signal: AbortSignal) => misReservas({ pagina }, signal), [pagina]);
  const { datos, error, recargar } = useConsulta(pedir);

  return (
    <>
      <div className="resident-page-heading">
        <h1>Mis reservas</h1>
        <Button asChild>
          <Link to="/residente/reservar">
            <Plus />
            Nueva reserva
          </Link>
        </Button>
      </div>
      {error && <p className="empty-state">{error}</p>}
      {!datos && !error && <p className="empty-state">Cargando…</p>}
      <div className="resident-list">
        {datos?.reservas.map((r) => (
          <article className="resident-list-item" key={r.id}>
            <span className="resident-list-icon">
              <CalendarDays />
            </span>
            <div>
              <h2>{r.zona_comun.nombre}</h2>
              <p>{turnoDe(r)}</p>
              <small>Unidad {r.unidad.codigo}</small>
            </div>
            <Status>{ESTADOS_RESERVA[r.estado]}</Status>
            {sePuedeCancelar(r) && (
              <BotonConfirmar
                texto="Cancelar"
                confirmacion="Sí, cancelar reserva"
                onConfirmar={async () => {
                  await cancelarReserva(r.id);
                  toast.success("Reserva cancelada");
                  recargar();
                }}
              />
            )}
          </article>
        ))}
      </div>
      {datos && !datos.reservas.length && <p className="empty-state">Aún no tienes reservas.</p>}
      {datos && (
        <Paginacion
          pagina={datos.pagina}
          total={datos.total}
          porPagina={datos.por_pagina}
          onPagina={setPagina}
        />
      )}
    </>
  );
}

import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { misUnidades, misZonas } from "@/api/reservas";
import { Button } from "@/components/ui/button";
import { useConsulta } from "@/hooks/use-consulta";
import type { Reserva, Zona } from "@/types/reserva";
import { ElegirTurno } from "./components/ElegirTurno";
import { ReservaEnviada } from "./components/ReservaEnviada";
import { ZonasDisponibles } from "./components/ZonasDisponibles";

export function ReservarPage() {
  const zonas = useConsulta(misZonas);
  const unidades = useConsulta(misUnidades);
  const [zona, setZona] = useState<Zona | null>(null);
  const [hecha, setHecha] = useState<Reserva | null>(null);

  if (hecha) return <ReservaEnviada reserva={hecha} />;

  const error = zonas.error || unidades.error;
  const cargando = !error && (!zonas.datos || !unidades.datos);

  return (
    <>
      <div className="resident-page-heading">
        {zona ? (
          <Button variant="ghost" size="icon" title="Cambiar zona" onClick={() => setZona(null)}>
            <ArrowLeft />
          </Button>
        ) : (
          <Button variant="ghost" size="icon" title="Volver al inicio" asChild>
            <Link to="/residente">
              <ArrowLeft />
            </Link>
          </Button>
        )}
        <div>
          <p className="eyebrow">{zona ? "02 / FECHA Y HORARIO" : "01 / ELIGE TU ZONA"}</p>
          <h1>Reserva un espacio</h1>
        </div>
      </div>
      {error && <p className="empty-state">{error}</p>}
      {cargando && <p className="empty-state">Cargando…</p>}
      {unidades.datos && !unidades.datos.length && (
        <p className="empty-state">
          Todavía no tienes una unidad asignada. Pide a tu administración que te vincule.
        </p>
      )}
      {!!unidades.datos?.length &&
        zonas.datos &&
        (zona ? (
          <ElegirTurno
            zona={zona}
            unidades={unidades.datos.filter((u) => u.copropiedad_id === zona.copropiedad_id)}
            onReservada={setHecha}
          />
        ) : zonas.datos.length ? (
          <ZonasDisponibles zonas={zonas.datos} onElegir={setZona} />
        ) : (
          <p className="empty-state">Tu copropiedad aún no tiene zonas para reservar.</p>
        ))}
    </>
  );
}

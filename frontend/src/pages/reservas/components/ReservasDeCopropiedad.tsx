import { useCallback, useState } from "react";
import { listarZonas } from "@/api/zonas";
import { Button } from "@/components/ui/button";
import { useConsulta } from "@/hooks/use-consulta";
import { CalendarioZona } from "./CalendarioZona";
import { ResumenReservas } from "./ResumenReservas";
import { SolicitudesReserva } from "./SolicitudesReserva";
import { ZonasReglas } from "./ZonasReglas";

const PESTANAS = ["Solicitudes de reserva", "Zonas y reglas", "Calendario"];

type Props = {
  copropiedadId: number;
  tab: string;
  onTab: (tab: string) => void;
};

export function ReservasDeCopropiedad({ copropiedadId, tab, onTab }: Props) {
  const pedir = useCallback(
    (signal: AbortSignal) => listarZonas(copropiedadId, signal),
    [copropiedadId],
  );
  const { datos: zonas, error, recargar } = useConsulta(pedir);
  // Sube al resolver una reserva, para volver a contar
  const [version, setVersion] = useState(0);

  if (error) return <p className="empty-state">{error}</p>;
  if (!zonas) return <p className="empty-state">Cargando…</p>;

  return (
    <>
      <ResumenReservas key={version} copropiedadId={copropiedadId} zonas={zonas} />
      <div className="tabs-row">
        {PESTANAS.map((t) => (
          <Button
            key={t}
            variant="ghost"
            onClick={() => onTab(t)}
            className={tab === t ? "tab-active" : ""}
          >
            {t}
          </Button>
        ))}
      </div>
      {tab === "Solicitudes de reserva" && (
        <SolicitudesReserva
          copropiedadId={copropiedadId}
          zonas={zonas}
          onCambio={() => setVersion((v) => v + 1)}
        />
      )}
      {tab === "Zonas y reglas" && (
        <ZonasReglas copropiedadId={copropiedadId} zonas={zonas} onCambio={recargar} />
      )}
      {tab === "Calendario" &&
        (zonas.length ? (
          <CalendarioZona zonas={zonas} />
        ) : (
          <p className="empty-state">Crea primero una zona común.</p>
        ))}
    </>
  );
}

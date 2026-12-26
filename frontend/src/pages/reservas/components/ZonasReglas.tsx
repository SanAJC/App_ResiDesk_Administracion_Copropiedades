import { useState } from "react";
import { CalendarDays, Plus } from "lucide-react";
import { Status } from "@/components/common/Status";
import { Button } from "@/components/ui/button";
import { money } from "@/lib/residesk";
import type { Zona } from "@/types/reserva";
import { ZonaModal } from "./ZonaModal";

type Props = {
  copropiedadId: number;
  zonas: Zona[];
  onCambio: () => void;
};

export function ZonasReglas({ copropiedadId, zonas, onCambio }: Props) {
  // null: cerrado · "nueva" o el id de la zona abierta
  const [abierta, setAbierta] = useState<number | "nueva" | null>(null);
  // Lo último que devolvió el backend, para no esperar a que llegue la lista
  const [reciente, setReciente] = useState<Zona | null>(null);
  const zona = reciente?.id === abierta ? reciente : zonas.find((z) => z.id === abierta);

  const cerrar = () => {
    setAbierta(null);
    setReciente(null);
  };

  return (
    <div className="space-y-3">
      <Button onClick={() => setAbierta("nueva")}>
        <Plus />
        Nueva zona
      </Button>
      {!zonas.length && <p className="empty-state">Todavía no hay zonas comunes.</p>}
      <div className="community-grid">
        {zonas.map((z) => (
          <article key={z.id} className="zone-admin">
            {z.foto_url ? (
              <img src={z.foto_url} alt="" className="h-35 w-full object-cover" />
            ) : (
              <div className="zone-art zone-social">
                <CalendarDays />
              </div>
            )}
            <div className="p-5">
              <h2 className="text-xl">{z.nombre}</h2>
              <p className="text-sm text-muted-foreground mt-2">
                {z.capacidad ? `${z.capacidad} personas · ` : ""}
                {z.horarios.length ? "Con horarios" : "Sin horarios"}
              </p>
              <div className="my-5 text-sm flex justify-between items-center">
                <Status>{z.activa ? "Activa" : "Inactiva"}</Status>
                <strong>{z.valor_reserva ? money(z.valor_reserva) : "Sin costo"}</strong>
              </div>
              <Button variant="outline" className="w-full" onClick={() => setAbierta(z.id)}>
                Configurar horarios y reglas
              </Button>
            </div>
          </article>
        ))}
      </div>
      {abierta !== null && (abierta === "nueva" || zona) && (
        <ZonaModal
          copropiedadId={copropiedadId}
          zona={zona ?? null}
          onCambio={(nueva) => {
            setReciente(nueva);
            setAbierta(nueva.id);
            onCambio();
          }}
          onBorrada={() => {
            cerrar();
            onCambio();
          }}
          onClose={cerrar}
        />
      )}
    </div>
  );
}

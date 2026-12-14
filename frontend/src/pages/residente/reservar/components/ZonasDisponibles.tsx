import { ArrowUpRight, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { money } from "@/lib/residesk";
import type { Zona } from "@/types/reserva";

export function ZonasDisponibles({
  zonas,
  onElegir,
}: {
  zonas: Zona[];
  onElegir: (zona: Zona) => void;
}) {
  return (
    <div className="resident-space-grid">
      {zonas.map((z) => (
        <article className="resident-space" key={z.id}>
          {z.foto_url ? (
            <img src={z.foto_url} alt="" className="h-35 w-full object-cover max-sm:h-full" />
          ) : (
            <div className="zone-art zone-social">
              <CalendarDays />
            </div>
          )}
          <div className="resident-space-details">
            <h2>{z.nombre}</h2>
            <p>{z.descripcion}</p>
            <div className="resident-space-meta">
              <span>{z.capacidad ? `${z.capacidad} personas` : ""}</span>
              <span>{z.requiere_aprobacion ? "Con aprobación" : "Aprobación inmediata"}</span>
            </div>
            <strong>
              {z.valor_reserva ? money(z.valor_reserva) : "Sin costo"}
              <small> / reserva</small>
            </strong>
            <Button onClick={() => onElegir(z)}>
              Elegir {z.nombre}
              <ArrowUpRight />
            </Button>
          </div>
        </article>
      ))}
    </div>
  );
}

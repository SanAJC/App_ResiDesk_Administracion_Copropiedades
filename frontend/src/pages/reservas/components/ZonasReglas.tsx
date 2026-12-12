import { CalendarDays } from "lucide-react";
import { zones } from "@/lib/zones";
import { money } from "@/lib/residesk";
import { Button } from "@/components/ui/button";

export function ZonasReglas({ onConfigure }: { onConfigure: (zone: string) => void }) {
  return (
    <div className="community-grid">
      {zones.map((z) => (
        <article key={z.name} className="zone-admin">
          <div className={`zone-art zone-${z.kind}`}>
            <CalendarDays />
          </div>
          <div className="p-5">
            <h2 className="text-xl">{z.name}</h2>
            <p className="text-sm text-muted-foreground mt-2">
              {z.capacity} personas · Turnos de {z.duration}
            </p>
            <div className="my-5 text-sm flex justify-between">
              <span>Valor de la reserva</span>
              <strong>{z.price ? money(z.price) : "Sin costo"}</strong>
            </div>
            <Button variant="outline" className="w-full" onClick={() => onConfigure(z.name)}>
              Configurar horarios y reglas
            </Button>
          </div>
        </article>
      ))}
    </div>
  );
}

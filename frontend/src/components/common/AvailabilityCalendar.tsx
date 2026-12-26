import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Disponibilidad } from "@/types/reserva";

type Props = {
  // AAAA-MM
  mes: string;
  onMes: (mes: string) => void;
  dias: Disponibilidad["dias"] | null;
  selected: string;
  onSelect: (fecha: string) => void;
};

export function AvailabilityCalendar({ mes, onMes, dias, selected, onSelect }: Props) {
  const inicio = new Date(`${mes}-01T00:00:00Z`);
  const huecos = (inicio.getUTCDay() + 6) % 7;
  const mover = (cuanto: number) => {
    const otro = new Date(Date.UTC(inicio.getUTCFullYear(), inicio.getUTCMonth() + cuanto, 1));
    onMes(otro.toISOString().slice(0, 7));
  };

  return (
    <>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl first-letter:uppercase">
          {inicio.toLocaleDateString("es-CO", { month: "long", year: "numeric", timeZone: "UTC" })}
        </h2>
        <div className="flex gap-1">
          <Button size="icon" variant="ghost" title="Mes anterior" onClick={() => mover(-1)}>
            <ChevronLeft />
          </Button>
          <Button size="icon" variant="ghost" title="Mes siguiente" onClick={() => mover(1)}>
            <ChevronRight />
          </Button>
        </div>
      </div>
      <div className="calendar-grid">
        {["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"].map((d) => (
          <div className="calendar-label" key={d}>
            {d}
          </div>
        ))}
        {Array.from({ length: huecos }, (_, i) => (
          <div key={`hueco-${i}`} className="calendar-day empty" />
        ))}
        {dias?.map(({ fecha, turnos }) => {
          const libres = turnos.filter((t) => t.estado === "DISPONIBLE").length;
          return (
            <Button
              variant="ghost"
              key={fecha}
              aria-label={`Seleccionar ${fecha}`}
              disabled={!turnos.length}
              className={`calendar-day ${selected === fecha ? "calendar-selected" : ""}`}
              onClick={() => onSelect(fecha)}
            >
              <span>{Number(fecha.slice(8))}</span>
              {libres > 0 && <small>{libres} libres</small>}
            </Button>
          );
        })}
      </div>
      {!dias && <p className="text-sm mt-3">Cargando…</p>}
      <p className="text-xs text-muted-foreground mt-4">
        Se muestran los turnos libres de cada día.
      </p>
    </>
  );
}

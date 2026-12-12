import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function AvailabilityCalendar({
  selected,
  onSelect,
  bookings,
}: {
  selected?: string;
  onSelect?: (date: string) => void;
  bookings: { date: string; zone: string; status: string }[];
}) {
  const [offset, setOffset] = useState(0);
  const date = new Date(Date.UTC(2026, 10 + offset, 1));
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  const total = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const lead = (date.getUTCDay() + 6) % 7;
  return (
    <>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl capitalize">
          {date.toLocaleDateString("es-CO", { month: "long", year: "numeric", timeZone: "UTC" })}
        </h2>
        <div className="flex gap-1">
          <Button
            size="icon"
            variant="ghost"
            title="Mes anterior"
            onClick={() => setOffset((o) => o - 1)}
          >
            <ChevronLeft />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            title="Mes siguiente"
            onClick={() => setOffset((o) => o + 1)}
          >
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
        {Array.from({ length: lead }, (_, i) => (
          <div key={`blank-${i}`} className="calendar-day empty" />
        ))}
        {Array.from({ length: total }, (_, i) => {
          const key = `${year}-${String(month + 1).padStart(2, "0")}-${String(i + 1).padStart(2, "0")}`;
          const events = bookings.filter(
            (b) => b.date === key && b.status !== "Cancelada" && b.status !== "Rechazada",
          );
          return (
            <Button
              variant="ghost"
              key={key}
              aria-label={`Seleccionar ${key}`}
              disabled={!!onSelect && key < "2026-11-23"}
              className={`calendar-day ${selected === key ? "calendar-selected" : ""}`}
              onClick={() => onSelect?.(key)}
            >
              <span>{i + 1}</span>
              {events.length > 0 && <small>{onSelect ? "Con reservas" : events[0]?.zone}</small>}
            </Button>
          );
        })}
      </div>
      <div className="flex gap-5 text-xs text-muted-foreground mt-4">
        <span>● Disponible</span>
        <span>Reservas sujetas a disponibilidad del turno</span>
      </div>
    </>
  );
}

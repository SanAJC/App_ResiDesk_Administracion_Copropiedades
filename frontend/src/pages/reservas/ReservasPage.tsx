import { useState } from "react";
import { Building2, CalendarDays, Clock, CheckCircle2 } from "lucide-react";
import { useDemo } from "@/context/DemoContext";
import { Button } from "@/components/ui/button";
import { PageTitle } from "@/components/common/PageTitle";
import { Stats } from "@/components/common/Stats";
import { AvailabilityCalendar } from "@/components/common/AvailabilityCalendar";
import { ReglasModal } from "./components/ReglasModal";
import { SolicitudesReserva } from "./components/SolicitudesReserva";
import { ZonasReglas } from "./components/ZonasReglas";

export function ReservasPage() {
  const { property, bookings } = useDemo();
  const [tab, setTab] = useState("Solicitudes de reserva");
  const [status, setStatus] = useState("Todos");
  const [zone, setZone] = useState<string | null>(null);
  const visible = bookings.filter(
    (b) =>
      (property === "all" || b.property === property) &&
      (status === "Todos" || b.status === status),
  );
  return (
    <>
      <PageTitle
        title="Reservas"
        subtitle="Administra la disponibilidad y las solicitudes de zonas comunes."
        action={
          <Button onClick={() => setTab("Zonas y reglas")}>
            <CalendarDays />
            Zonas y reglas
          </Button>
        }
      />
      <Stats
        items={[
          {
            label: "Reservas pendientes",
            value: String(visible.filter((b) => b.status === "Pendiente").length),
            note: "Esperan tu aprobación",
            icon: Clock,
          },
          {
            label: "Confirmadas",
            value: String(visible.filter((b) => b.status === "Confirmada").length),
            note: "Próximos turnos",
            icon: CheckCircle2,
          },
          { label: "Zonas comunes", value: "03", note: "En Alameda del Parque", icon: Building2 },
          {
            label: "Próxima reserva",
            value: "28 nov.",
            note: "Salón social · 14:00",
            icon: CalendarDays,
          },
        ]}
      />
      <div className="tabs-row">
        {["Solicitudes de reserva", "Zonas y reglas", "Calendario"].map((t) => (
          <Button
            key={t}
            variant="ghost"
            onClick={() => setTab(t)}
            className={tab === t ? "tab-active" : ""}
          >
            {t}
          </Button>
        ))}
      </div>
      {tab === "Solicitudes de reserva" && (
        <SolicitudesReserva visible={visible} status={status} onStatus={setStatus} />
      )}
      {tab === "Zonas y reglas" && <ZonasReglas onConfigure={setZone} />}
      {tab === "Calendario" && (
        <section className="section-surface">
          <AvailabilityCalendar bookings={visible} />
        </section>
      )}
      <ReglasModal zone={zone} onClose={() => setZone(null)} />
    </>
  );
}

import { useState } from "react";
import { Link } from "react-router-dom";
import { Building2, ArrowUpRight, Check, ArrowLeft, Flame, Trophy } from "lucide-react";
import { useDemo } from "@/context/DemoContext";
import { zones } from "@/lib/zones";
import { money } from "@/lib/residesk";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Status } from "@/components/common/Status";
import { Field } from "@/components/common/Field";
import { Modal } from "@/components/common/Modal";
import { AvailabilityCalendar } from "@/components/common/AvailabilityCalendar";

export function ReservarPage() {
  const { bookings, setBookings } = useDemo();
  const [zone, setZone] = useState<string | null>(null);
  const [date, setDate] = useState("2026-11-28");
  const [time, setTime] = useState("10:00 – 14:00");
  const [confirm, setConfirm] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [done, setDone] = useState(false);
  const chosen = zones.find((z) => z.name === zone);
  const slots =
    zone === "Cancha múltiple"
      ? ["08:00 – 10:00", "10:00 – 12:00", "14:00 – 16:00"]
      : ["10:00 – 14:00", "14:00 – 18:00"];
  const taken = bookings.some(
    (b) =>
      b.property === "alameda" &&
      b.zone === zone &&
      b.date === date &&
      b.time === time &&
      !["Cancelada", "Rechazada"].includes(b.status),
  );
  const total = (chosen?.price ?? 0) + (chosen?.deposit ?? 0);
  if (done)
    return (
      <section className="resident-success">
        <span>
          <Check />
        </span>
        <h1>Solicitud recibida</h1>
        <p>
          {zone} · {date.split("-").reverse().join("/")} · {time}
        </p>
        <Status>Pendiente</Status>
        <p>Tu reserva de ejemplo espera aprobación de la administración.</p>
        <Button asChild>
          <Link to="/residente/reservas">
            Ver mis reservas
            <ArrowUpRight />
          </Link>
        </Button>
      </section>
    );
  return (
    <>
      <div className="resident-page-heading">
        <Button
          variant="ghost"
          size="icon"
          title={zone ? "Cambiar zona" : "Volver al inicio"}
          onClick={zone ? () => setZone(null) : undefined}
          asChild={!zone}
        >
          {zone ? (
            <ArrowLeft />
          ) : (
            <Link to="/residente">
              <ArrowLeft />
            </Link>
          )}
        </Button>
        <div>
          <p className="eyebrow">{zone ? "02 / FECHA Y HORARIO" : "01 / ELIGE TU ZONA"}</p>
          <h1>Reserva un espacio</h1>
        </div>
      </div>
      {!chosen ? (
        <div className="resident-space-grid">
          {zones.map((z, i) => {
            const Icon = i === 0 ? Building2 : i === 1 ? Flame : Trophy;
            return (
              <article className="resident-space" key={z.name}>
                <div className={`zone-art zone-${z.kind}`}>
                  <Icon />
                </div>
                <div className="resident-space-details">
                  <h2>{z.name}</h2>
                  <p>{z.desc}</p>
                  <div className="resident-space-meta">
                    <span>{z.capacity} personas</span>
                    <span>{z.duration}</span>
                  </div>
                  <strong>
                    {z.price ? money(z.price) : "Sin costo"}
                    <small> / reserva</small>
                  </strong>
                  <Button
                    onClick={() => {
                      setZone(z.name);
                      setTime(z.kind === "court" ? "08:00 – 10:00" : "10:00 – 14:00");
                    }}
                  >
                    Elegir {z.name}
                    <ArrowUpRight />
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="resident-booking-layout">
          <section className="resident-calendar">
            <h2>¿Cuándo quieres ir?</h2>
            <AvailabilityCalendar
              selected={date}
              onSelect={setDate}
              bookings={bookings.filter((b) => b.property === "alameda" && b.zone === zone)}
            />
          </section>
          <section className="resident-booking-summary">
            <p className="eyebrow">{chosen.name.toUpperCase()}</p>
            <h2>Tu reserva</h2>
            <Field label="Fecha">
              <Input
                type="date"
                min="2026-11-23"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </Field>
            <Field label="Horario">
              <select
                className="form-select"
                value={time}
                onChange={(e) => setTime(e.target.value)}
              >
                {slots.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </Field>
            <dl className="booking-prices">
              <div>
                <dt>Reserva</dt>
                <dd>{money(chosen.price)}</dd>
              </div>
              <div>
                <dt>Depósito</dt>
                <dd>{money(chosen.deposit)}</dd>
              </div>
              <div>
                <dt>Total</dt>
                <dd>{money(total)}</dd>
              </div>
            </dl>
            <p className="text-sm text-muted-foreground mb-4">
              La administración revisará tu solicitud.
            </p>
            {taken && (
              <p role="alert" className="text-destructive text-sm mb-4">
                Este horario está ocupado. Elige otro turno.
              </p>
            )}
            <Button
              className="w-full"
              disabled={taken || !date || date < "2026-11-23"}
              onClick={() => {
                setAccepted(false);
                setConfirm(true);
              }}
            >
              Revisar reserva
              <ArrowUpRight />
            </Button>
          </section>
        </div>
      )}
      <Modal title="Confirmar tu reserva" open={confirm} onClose={() => setConfirm(false)}>
        <p>
          {zone} · {date} · {time}
        </p>
        <p>
          Total: <strong>{money(total)}</strong>
        </p>
        <label className="flex items-start gap-3 text-sm">
          <Checkbox checked={accepted} onCheckedChange={(v) => setAccepted(v === true)} />
          Acepto las reglas de la zona y el tratamiento de mis datos para esta reserva.
        </label>
        <Button
          disabled={!accepted || taken}
          onClick={() => {
            if (!zone || !accepted || taken) return;
            setBookings((prev) => [
              ...prev,
              {
                id: `R-${1042 + prev.length}`,
                zone,
                date,
                time,
                unit: "T2-504",
                property: "alameda",
                status: "Pendiente",
              },
            ]);
            setConfirm(false);
            setDone(true);
          }}
        >
          Confirmar solicitud de ejemplo
        </Button>
      </Modal>
    </>
  );
}

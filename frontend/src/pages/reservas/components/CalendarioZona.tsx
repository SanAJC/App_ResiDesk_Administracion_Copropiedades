import { useState } from "react";
import { AvailabilityCalendar } from "@/components/common/AvailabilityCalendar";
import { Status } from "@/components/common/Status";
import { useDisponibilidad } from "@/hooks/use-disponibilidad";
import { hoyBogota } from "@/lib/fecha";
import type { Turno, Zona } from "@/types/reserva";

const ESTADOS: Record<Turno["estado"], string> = {
  DISPONIBLE: "Libre",
  OCUPADO: "Reservado",
  BLOQUEADO: "Bloqueado",
  NO_DISPONIBLE: "No disponible",
};

export function CalendarioZona({ zonas }: { zonas: Zona[] }) {
  const [zonaId, setZonaId] = useState(zonas[0]!.id);
  const [mes, setMes] = useState(hoyBogota().slice(0, 7));
  const [fecha, setFecha] = useState(hoyBogota());
  const { dias, error } = useDisponibilidad(zonaId, mes);
  const turnos = dias?.find((d) => d.fecha === fecha)?.turnos;

  return (
    <section className="section-surface">
      <select
        aria-label="Zona del calendario"
        className="form-select mb-4"
        value={zonaId}
        onChange={(e) => setZonaId(Number(e.target.value))}
      >
        {zonas.map((z) => (
          <option key={z.id} value={z.id}>
            {z.nombre}
          </option>
        ))}
      </select>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <AvailabilityCalendar
        mes={mes}
        onMes={setMes}
        dias={dias}
        selected={fecha}
        onSelect={setFecha}
      />
      {turnos && (
        <ul className="mt-4">
          {turnos.map((t) => (
            <li key={t.inicio} className="flex justify-between border-b border-border py-2 text-sm">
              <span>
                {fecha.split("-").reverse().join("/")} · {t.hora_inicio} – {t.hora_fin}
              </span>
              <Status>{ESTADOS[t.estado]}</Status>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

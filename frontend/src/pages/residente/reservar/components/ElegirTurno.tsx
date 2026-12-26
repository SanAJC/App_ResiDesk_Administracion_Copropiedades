import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { reservar } from "@/api/reservas";
import { AvailabilityCalendar } from "@/components/common/AvailabilityCalendar";
import { Field } from "@/components/common/Field";
import { Button } from "@/components/ui/button";
import { useDisponibilidad } from "@/hooks/use-disponibilidad";
import { hoyBogota } from "@/lib/fecha";
import { money } from "@/lib/residesk";
import type { Reserva, UnidadPropia, Zona } from "@/types/reserva";
import { ConfirmarReserva } from "./ConfirmarReserva";

type Props = {
  zona: Zona;
  // Las del residente en la copropiedad de la zona
  unidades: UnidadPropia[];
  onReservada: (reserva: Reserva) => void;
};

export function ElegirTurno({ zona, unidades, onReservada }: Props) {
  const [mes, setMes] = useState(hoyBogota().slice(0, 7));
  const [fecha, setFecha] = useState("");
  const [inicio, setInicio] = useState("");
  const [unidadId, setUnidadId] = useState(unidades[0]?.id);
  const [confirmando, setConfirmando] = useState(false);
  const { dias, error } = useDisponibilidad(zona.id, mes);

  const libres =
    dias?.find((d) => d.fecha === fecha)?.turnos.filter((t) => t.estado === "DISPONIBLE") ?? [];
  const turno = libres.find((t) => t.inicio === inicio);

  return (
    <div className="resident-booking-layout">
      <section className="resident-calendar">
        <h2>¿Cuándo quieres ir?</h2>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <AvailabilityCalendar
          mes={mes}
          onMes={setMes}
          dias={dias}
          selected={fecha}
          onSelect={(dia) => {
            setFecha(dia);
            setInicio("");
          }}
        />
      </section>
      <section className="resident-booking-summary">
        <p className="eyebrow">{zona.nombre.toUpperCase()}</p>
        <h2>Tu reserva</h2>
        <Field label="Unidad">
          <select
            className="form-select"
            value={unidadId}
            onChange={(e) => setUnidadId(Number(e.target.value))}
          >
            {unidades.map((u) => (
              <option key={u.id} value={u.id}>
                {u.codigo} · {u.copropiedad}
              </option>
            ))}
          </select>
        </Field>
        <Field label={fecha ? `Horario del ${fecha.split("-").reverse().join("/")}` : "Horario"}>
          <select
            className="form-select"
            value={inicio}
            onChange={(e) => setInicio(e.target.value)}
          >
            <option value="">
              {!fecha
                ? "Elige primero un día"
                : libres.length
                  ? "Elige un turno"
                  : "Sin turnos libres"}
            </option>
            {libres.map((t) => (
              <option key={t.inicio} value={t.inicio}>
                {t.hora_inicio} – {t.hora_fin}
              </option>
            ))}
          </select>
        </Field>
        <dl className="booking-prices">
          <div>
            <dt>Valor de la reserva</dt>
            <dd>{money(zona.valor_reserva)}</dd>
          </div>
          <div>
            <dt>Depósito</dt>
            <dd>{money(zona.valor_deposito)}</dd>
          </div>
        </dl>
        <p className="text-sm text-muted-foreground mb-4">
          Valores informativos: se pagan con la administración.
        </p>
        <Button
          className="w-full"
          disabled={!turno || !unidadId}
          onClick={() => setConfirmando(true)}
        >
          Revisar reserva
          <ArrowUpRight />
        </Button>
      </section>
      {confirmando && turno && unidadId && (
        <ConfirmarReserva
          zona={zona}
          detalle={`${fecha.split("-").reverse().join("/")} · ${turno.hora_inicio} – ${turno.hora_fin}`}
          onClose={() => setConfirmando(false)}
          onConfirmar={async () => {
            onReservada(
              await reservar({
                zona_comun_id: zona.id,
                unidad_id: unidadId,
                inicio: turno.inicio,
              }),
            );
          }}
        />
      )}
    </div>
  );
}

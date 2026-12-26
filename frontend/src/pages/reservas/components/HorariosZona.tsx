import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { borrarHorario, crearHorario } from "@/api/zonas";
import { BotonConfirmar } from "@/components/common/BotonConfirmar";
import { Field } from "@/components/common/Field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Horario, Zona } from "@/types/reserva";

const DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];

const porDiaYHora = (a: Horario, b: Horario) =>
  a.dia_semana - b.dia_semana || a.hora_inicio.localeCompare(b.hora_inicio);

export function HorariosZona({ zona, onCambio }: { zona: Zona; onCambio: (zona: Zona) => void }) {
  const [dia, setDia] = useState("1");
  const [desde, setDesde] = useState("08:00");
  const [hasta, setHasta] = useState("18:00");
  const [duracion, setDuracion] = useState("120");
  const [ocupado, setOcupado] = useState(false);

  const agregar = async (evento: FormEvent) => {
    evento.preventDefault();
    setOcupado(true);
    try {
      const horario = await crearHorario(zona, {
        dia_semana: Number(dia),
        hora_inicio: desde,
        hora_fin: hasta,
        duracion_turno_min: Number(duracion),
      });
      onCambio({ ...zona, horarios: [...zona.horarios, horario].sort(porDiaYHora) });
      toast.success("Horario agregado");
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setOcupado(false);
    }
  };

  return (
    <div className="space-y-3">
      {!zona.horarios.length && (
        <p className="text-sm">Sin horarios: todavía no se puede reservar.</p>
      )}
      <ul>
        {zona.horarios.map((h) => (
          <li
            key={h.id}
            className="flex items-center justify-between gap-2 border-b border-border py-2 text-sm"
          >
            <span>
              {DIAS[h.dia_semana - 1]} · {h.hora_inicio} – {h.hora_fin} · turnos de{" "}
              {h.duracion_turno_min} min
            </span>
            <BotonConfirmar
              texto="Borrar"
              onConfirmar={async () => {
                await borrarHorario(zona, h.id);
                onCambio({ ...zona, horarios: zona.horarios.filter((o) => o.id !== h.id) });
              }}
            />
          </li>
        ))}
      </ul>
      <form className="form-grid" onSubmit={agregar}>
        <Field label="Día">
          <select className="form-select" value={dia} onChange={(e) => setDia(e.target.value)}>
            {DIAS.map((nombre, i) => (
              <option key={nombre} value={i + 1}>
                {nombre}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Desde">
          <Input type="time" required value={desde} onChange={(e) => setDesde(e.target.value)} />
        </Field>
        <Field label="Hasta">
          <Input type="time" required value={hasta} onChange={(e) => setHasta(e.target.value)} />
        </Field>
        <Field label="Duración del turno (minutos)">
          <Input
            type="number"
            required
            min={5}
            max={1440}
            value={duracion}
            onChange={(e) => setDuracion(e.target.value)}
          />
        </Field>
        <Button type="submit" variant="outline" disabled={ocupado}>
          Agregar horario
        </Button>
      </form>
    </div>
  );
}

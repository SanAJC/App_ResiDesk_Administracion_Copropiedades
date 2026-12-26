import { useCallback, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { borrarBloqueo, crearBloqueo, listarBloqueos } from "@/api/zonas";
import { BotonConfirmar } from "@/components/common/BotonConfirmar";
import { Field } from "@/components/common/Field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useConsulta } from "@/hooks/use-consulta";
import { diaDe, horaDe } from "@/lib/fecha";
import type { Zona } from "@/types/reserva";

export function BloqueosZona({ zona }: { zona: Zona }) {
  const pedir = useCallback((signal: AbortSignal) => listarBloqueos(zona, signal), [zona]);
  const { datos, error, recargar } = useConsulta(pedir);
  const [inicio, setInicio] = useState("");
  const [fin, setFin] = useState("");
  const [motivo, setMotivo] = useState("");
  const [ocupado, setOcupado] = useState(false);

  const bloquear = async (evento: FormEvent) => {
    evento.preventDefault();
    setOcupado(true);
    try {
      await crearBloqueo(zona, { inicio, fin, motivo: motivo.trim() });
      setInicio("");
      setFin("");
      setMotivo("");
      recargar();
      toast.success("Fechas bloqueadas");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setOcupado(false);
    }
  };

  return (
    <div className="space-y-3">
      {error && <p className="text-sm text-destructive">{error}</p>}
      {!datos && !error && <p className="text-sm">Cargando…</p>}
      {datos && !datos.length && <p className="text-sm">No hay fechas bloqueadas.</p>}
      <ul>
        {datos?.map((b) => (
          <li
            key={b.id}
            className="flex items-center justify-between gap-2 border-b border-border py-2 text-sm"
          >
            <span>
              {diaDe(b.inicio)} {horaDe(b.inicio)} – {diaDe(b.fin)} {horaDe(b.fin)}
              <small className="block text-muted-foreground">{b.motivo}</small>
            </span>
            <BotonConfirmar
              texto="Quitar"
              onConfirmar={async () => {
                await borrarBloqueo(zona, b.id);
                recargar();
              }}
            />
          </li>
        ))}
      </ul>
      <form className="form-grid" onSubmit={bloquear}>
        <Field label="Desde">
          <Input
            type="datetime-local"
            required
            value={inicio}
            onChange={(e) => setInicio(e.target.value)}
          />
        </Field>
        <Field label="Hasta">
          <Input
            type="datetime-local"
            required
            value={fin}
            onChange={(e) => setFin(e.target.value)}
          />
        </Field>
        <Field label="Motivo">
          <Input
            required
            maxLength={150}
            placeholder="Mantenimiento"
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
          />
        </Field>
        <Button type="submit" variant="outline" disabled={ocupado}>
          Bloquear fechas
        </Button>
      </form>
    </div>
  );
}

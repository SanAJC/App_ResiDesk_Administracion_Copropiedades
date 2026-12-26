import { useState } from "react";
import { enviarRecordatorios } from "@/api/recordatorios";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { fechaCorta } from "@/lib/cartera";
import { money } from "@/lib/residesk";
import type { EnvioDatos, ResultadoEnvio, UnidadEnMora, VistaPreviaEnvio } from "@/types/recordatorio";

type Props = {
  copropiedadId: number;
  previa: VistaPreviaEnvio;
  filtro: EnvioDatos;
  onVolver: () => void;
  onEnviado: (resultado: ResultadoEnvio) => void;
};

// Solo se puede escribir a quien tiene propietario principal con correo
const sePuedeEnviar = (unidad: UnidadEnMora) => unidad.correo !== null;

function motivo(unidad: UnidadEnMora) {
  return unidad.nombre === null ? "Sin propietario principal" : "Propietario sin correo";
}

export function VistaPreviaEnvio({ copropiedadId, previa, filtro, onVolver, onEnviado }: Props) {
  const enviables = previa.unidades.filter(sePuedeEnviar);
  // Por defecto van todas marcadas
  const [marcadas, setMarcadas] = useState(() => new Set(enviables.map((u) => u.unidad_id)));
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");

  const elegidas = enviables.filter((u) => marcadas.has(u.unidad_id));
  // Un propietario con varias unidades recibe un solo correo
  const correos = new Set(elegidas.map((u) => u.persona_id)).size;
  const hayPropietarioConVarias = correos < elegidas.length;
  const todas = elegidas.length === enviables.length;

  const alternar = (id: number) => {
    const nuevas = new Set(marcadas);
    if (nuevas.has(id)) nuevas.delete(id);
    else nuevas.add(id);
    setMarcadas(nuevas);
  };

  const alternarTodas = () => {
    setMarcadas(todas ? new Set() : new Set(enviables.map((u) => u.unidad_id)));
  };

  const enviar = async () => {
    setEnviando(true);
    setError("");
    try {
      onEnviado(
        await enviarRecordatorios(copropiedadId, {
          ...filtro,
          unidad_ids: elegidas.map((u) => u.unidad_id),
        }),
      );
    } catch (e) {
      setError((e as Error).message);
      setEnviando(false);
    }
  };

  return (
    <div className="space-y-3">
      <p className="text-sm">
        Cartera con corte al <strong>{fechaCorta(previa.fecha_corte)}</strong>. Elige las unidades a
        las que se enviará el recordatorio.
      </p>

      {enviables.length > 0 && (
        <label className="flex items-center gap-2 text-sm font-medium">
          <Checkbox
            checked={todas ? true : elegidas.length === 0 ? false : "indeterminate"}
            onCheckedChange={alternarTodas}
            aria-label="Marcar o desmarcar todas"
          />
          Todas ({enviables.length})
        </label>
      )}

      <ul className="max-h-[40vh] divide-y divide-border overflow-y-auto rounded-md border border-border">
        {previa.unidades.map((unidad) => {
          const activa = sePuedeEnviar(unidad);
          return (
            <li key={unidad.unidad_id} className={activa ? "" : "opacity-60"}>
              <label className="flex items-start gap-3 p-3 text-sm">
                <Checkbox
                  className="mt-0.5"
                  disabled={!activa}
                  checked={activa && marcadas.has(unidad.unidad_id)}
                  onCheckedChange={() => alternar(unidad.unidad_id)}
                  aria-label={`Unidad ${unidad.codigo}`}
                />
                <span className="min-w-0 flex-1">
                  <span className="flex justify-between gap-2">
                    <strong>{unidad.codigo}</strong>
                    <span>{money(unidad.total)}</span>
                  </span>
                  <span className="block truncate text-muted-foreground">
                    {unidad.nombre ?? "—"}
                    {unidad.correo && ` · ${unidad.correo}`}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {activa ? `${unidad.dias_mora} días de mora` : `${motivo(unidad)}: no se envía`}
                  </span>
                </span>
              </label>
            </li>
          );
        })}
      </ul>

      {hayPropietarioConVarias && (
        <p className="notice">
          Un propietario con varias unidades recibe un solo correo, con el total de todas ellas.
        </p>
      )}
      <p className="text-sm">
        Se enviará a <strong>{correos}</strong> {correos === 1 ? "propietario" : "propietarios"} (
        {elegidas.length} {elegidas.length === 1 ? "unidad" : "unidades"}). No se puede cancelar
        después.
      </p>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <Button type="button" variant="outline" onClick={onVolver} disabled={enviando}>
          Volver
        </Button>
        <Button type="button" onClick={enviar} disabled={enviando || elegidas.length === 0}>
          {enviando ? "Enviando…" : `Enviar a ${correos}`}
        </Button>
      </div>
    </div>
  );
}

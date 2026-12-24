import { useCallback, useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { actualizarVinculo, listarVinculos, quitarVinculo } from "@/api/vinculos";
import { Status } from "@/components/common/Status";
import { Button } from "@/components/ui/button";
import { useConsulta } from "@/hooks/use-consulta";
import { hoyBogota } from "@/lib/fecha";
import { BotonConfirmar } from "@/components/common/BotonConfirmar";
import { NuevoVinculo } from "./NuevoVinculo";

export function VinculosUnidad({
  copropiedadId,
  unidadId,
  onCambio,
}: {
  copropiedadId: number;
  unidadId: number;
  /** El padre vuelve a montar la lista, así que aquí no se recarga. */
  onCambio: () => void;
}) {
  const pedir = useCallback(
    (signal: AbortSignal) => listarVinculos(copropiedadId, unidadId, signal),
    [copropiedadId, unidadId],
  );
  const { datos, error } = useConsulta(pedir);
  const [agregando, setAgregando] = useState(false);

  return (
    <div className="space-y-2 rounded-lg bg-muted/40 p-3">
      {error && <p className="text-sm text-destructive">{error}</p>}
      {!datos && !error && <p className="text-sm">Cargando…</p>}
      {datos && !datos.length && <p className="text-sm">Esta unidad no tiene personas.</p>}
      {datos?.map((vinculo) => (
        <div key={vinculo.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <div>
            <strong className="font-medium">
              {vinculo.persona.nombres} {vinculo.persona.apellidos}
            </strong>{" "}
            {vinculo.es_principal && <Status>Principal</Status>}
            <p className="text-xs text-muted-foreground">
              {vinculo.tipo_vinculo.nombre} · {vinculo.persona.numero_documento ?? "sin documento"} · desde{" "}
              {vinculo.fecha_inicio}
            </p>
          </div>
          <div className="flex flex-wrap gap-1">
            {!vinculo.es_principal && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  actualizarVinculo(copropiedadId, unidadId, vinculo.id, { es_principal: true })
                    .then(onCambio)
                    .catch((e: Error) => toast.error(e.message));
                }}
              >
                Hacer principal
              </Button>
            )}
            <BotonConfirmar
              texto="Terminar"
              onConfirmar={async () => {
                await actualizarVinculo(copropiedadId, unidadId, vinculo.id, {
                  fecha_fin: hoyBogota(),
                });
                onCambio();
              }}
            />
            <BotonConfirmar
              texto="Quitar"
              onConfirmar={async () => {
                await quitarVinculo(copropiedadId, unidadId, vinculo.id);
                onCambio();
              }}
            />
          </div>
        </div>
      ))}
      {agregando ? (
        <NuevoVinculo
          copropiedadId={copropiedadId}
          unidadId={unidadId}
          onCancelar={() => setAgregando(false)}
          onListo={onCambio}
        />
      ) : (
        <Button size="sm" variant="outline" onClick={() => setAgregando(true)}>
          <Plus />
          Vincular persona
        </Button>
      )}
    </div>
  );
}

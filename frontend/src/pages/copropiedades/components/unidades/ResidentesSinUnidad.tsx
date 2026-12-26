import { useCallback, useState } from "react";
import { listarSinUnidad } from "@/api/personas";
import { Button } from "@/components/ui/button";
import { useConsulta } from "@/hooks/use-consulta";
import type { Unidad } from "@/types/unidad";
import { AsignarUnidad } from "./AsignarUnidad";

type Props = {
  copropiedadId: number;
  unidades: Unidad[];
  onAsignado: (unidadId: number) => void;
};

export function ResidentesSinUnidad({ copropiedadId, unidades, onAsignado }: Props) {
  const pedir = useCallback(
    (signal: AbortSignal) => listarSinUnidad(copropiedadId, signal),
    [copropiedadId],
  );
  const { datos, error } = useConsulta(pedir);
  const [eligiendo, setEligiendo] = useState<number | null>(null);

  if (error) return <p className="text-sm text-destructive">{error}</p>;
  if (!datos?.length) return null;

  return (
    <section className="rounded-lg border border-brand bg-brand/10 p-3">
      <h3 className="text-sm font-semibold">Registrados sin unidad ({datos.length})</h3>
      <ul>
        {datos.map((persona) => (
          <li key={persona.id} className="border-b border-border py-2 last:border-0">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <div>
                <strong className="font-medium">
                  {persona.nombres} {persona.apellidos}
                </strong>
                <p className="text-xs text-muted-foreground">
                  {persona.tipo_documento.codigo} {persona.numero_documento ?? "sin documento"}
                  {persona.correo && ` · ${persona.correo}`}
                  {persona.telefono && ` · ${persona.telefono}`}
                </p>
              </div>
              {eligiendo !== persona.id && (
                <Button
                  size="sm"
                  variant="outline"
                  disabled={!unidades.length}
                  onClick={() => setEligiendo(persona.id)}
                >
                  Asignar unidad
                </Button>
              )}
            </div>
            {eligiendo === persona.id && (
              <AsignarUnidad
                copropiedadId={copropiedadId}
                personaId={persona.id}
                unidades={unidades}
                onListo={onAsignado}
                onCancelar={() => setEligiendo(null)}
              />
            )}
          </li>
        ))}
      </ul>
      {!unidades.length && <p className="mt-2 text-xs">Crea una unidad para poder asignarlos.</p>}
    </section>
  );
}

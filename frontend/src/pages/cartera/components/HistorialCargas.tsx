import { useCallback, useState } from "react";
import { listarCargas } from "@/api/cartera";
import { Status } from "@/components/common/Status";
import { Table } from "@/components/common/Table";
import { Button } from "@/components/ui/button";
import { useConsulta } from "@/hooks/use-consulta";
import { fechaCorta } from "@/lib/cartera";
import type { Carga } from "@/types/cartera";
import { RevisionCargaModal } from "./RevisionCargaModal";

const ESTADOS: Record<Carga["estado"], string> = {
  procesando: "Por confirmar",
  completada: "Confirmada",
  con_errores: "Confirmada",
  fallida: "Rechazada",
};

type Props = {
  copropiedadId: number;
  onConfirmada: () => void;
};

export function HistorialCargas({ copropiedadId, onConfirmada }: Props) {
  const pedir = useCallback(
    (signal: AbortSignal) => listarCargas(copropiedadId, signal),
    [copropiedadId],
  );
  const { datos, error } = useConsulta(pedir);
  const [revisando, setRevisando] = useState<number | null>(null);

  if (error) return <p className="empty-state">{error}</p>;
  if (!datos) return <p className="empty-state">Cargando…</p>;
  if (!datos.length) return <p className="empty-state">Todavía no has cargado archivos.</p>;

  return (
    <section className="section-surface">
      <Table headers={["Archivo", "Corte", "Cargada", "Filas", "Resultado", ""]}>
        {datos.map((carga) => (
          <tr key={carga.id}>
            <td>
              {carga.archivo_nombre}
              <small className="block text-muted-foreground">{carga.usuario?.correo_login}</small>
            </td>
            <td>{fechaCorta(carga.fecha_corte)}</td>
            <td>
              {new Date(carga.creado_en).toLocaleString("es-CO", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </td>
            <td>{carga.filas_total}</td>
            <td>
              <Status>{ESTADOS[carga.estado]}</Status>
            </td>
            <td>
              {(carga.estado === "procesando" || carga.estado === "fallida") && (
                <Button size="sm" variant="ghost" onClick={() => setRevisando(carga.id)}>
                  Revisar
                </Button>
              )}
            </td>
          </tr>
        ))}
      </Table>
      {revisando !== null && (
        <RevisionCargaModal
          copropiedadId={copropiedadId}
          cargaId={revisando}
          onClose={() => setRevisando(null)}
          onConfirmada={onConfirmada}
        />
      )}
    </section>
  );
}

import { useCallback, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { listarEnvios } from "@/api/recordatorios";
import { Paginacion } from "@/components/common/Paginacion";
import { Table } from "@/components/common/Table";
import { Button } from "@/components/ui/button";
import { useConsulta } from "@/hooks/use-consulta";
import { diaDe, horaDe } from "@/lib/fecha";
import { ESTADOS_ENVIO } from "@/lib/recordatorio";
import type { ConteoEnvios, EstadoEnvio, Lote } from "@/types/recordatorio";
import { DetalleEnvioModal } from "./DetalleEnvioModal";

const resumir = (estados: ConteoEnvios) =>
  Object.entries(estados)
    .filter(([, total]) => total > 0)
    .map(([estado, total]) => `${ESTADOS_ENVIO[estado as EstadoEnvio]} ${total}`)
    .join(" · ") || "Sin destinatarios";

export function RegistroEnvios({ copropiedadId }: { copropiedadId: number }) {
  const [pagina, setPagina] = useState(1);
  const pedir = useCallback(
    (signal: AbortSignal) => listarEnvios(copropiedadId, pagina, signal),
    [copropiedadId, pagina],
  );
  const { datos, error } = useConsulta(pedir);
  const [abierto, setAbierto] = useState<Lote | null>(null);

  return (
    <section className="section-surface">
      <div className="toolbar">
        <h2>Registro de envíos</h2>
      </div>
      {error && <p className="empty-state">{error}</p>}
      {!datos && !error && <p className="empty-state">Cargando…</p>}
      {datos && !datos.lotes.length && <p className="empty-state">Todavía no hay envíos.</p>}
      {!!datos?.lotes.length && (
        <Table headers={["Fecha", "Origen", "Correos", ""]}>
          {datos.lotes.map((l) => (
            <tr key={l.id}>
              <td>
                {diaDe(l.programado_para)}
                <small className="block text-muted-foreground">{horaDe(l.programado_para)}</small>
              </td>
              <td>{l.regla_recordatorio?.nombre ?? "Sin regla (manual)"}</td>
              <td>{resumir(l.estados)}</td>
              <td>
                <Button
                  variant="ghost"
                  size="icon"
                  title="Ver correos"
                  aria-label="Ver correos"
                  onClick={() => setAbierto(l)}
                >
                  <ArrowUpRight />
                </Button>
              </td>
            </tr>
          ))}
        </Table>
      )}
      {datos && (
        <Paginacion
          pagina={datos.pagina}
          total={datos.total}
          porPagina={datos.por_pagina}
          onPagina={setPagina}
        />
      )}
      {abierto && (
        <DetalleEnvioModal
          copropiedadId={copropiedadId}
          lote={abierto}
          onClose={() => setAbierto(null)}
        />
      )}
    </section>
  );
}

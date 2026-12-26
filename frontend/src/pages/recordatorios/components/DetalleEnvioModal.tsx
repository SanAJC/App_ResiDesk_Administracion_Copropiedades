import { useCallback, useState } from "react";
import { verEnvio } from "@/api/recordatorios";
import { Modal } from "@/components/common/Modal";
import { Paginacion } from "@/components/common/Paginacion";
import { Status } from "@/components/common/Status";
import { Table } from "@/components/common/Table";
import { useConsulta } from "@/hooks/use-consulta";
import { diaDe, horaDe } from "@/lib/fecha";
import { ESTADOS_ENVIO } from "@/lib/recordatorio";
import type { Lote } from "@/types/recordatorio";

const cuando = (instante: string | null) =>
  instante ? `${diaDe(instante)} ${horaDe(instante)}` : "—";

export function DetalleEnvioModal({
  copropiedadId,
  lote,
  onClose,
}: {
  copropiedadId: number;
  lote: Lote;
  onClose: () => void;
}) {
  const [pagina, setPagina] = useState(1);
  const pedir = useCallback(
    (signal: AbortSignal) => verEnvio(copropiedadId, lote.id, pagina, signal),
    [copropiedadId, lote.id, pagina],
  );
  const { datos, error } = useConsulta(pedir);

  return (
    <Modal
      title={lote.regla_recordatorio?.nombre ?? "Envío manual"}
      description={`Preparado el ${cuando(lote.programado_para)}`}
      className="sm:max-w-3xl"
      open
      onClose={onClose}
    >
      {error && <p className="empty-state">{error}</p>}
      {!datos && !error && <p className="empty-state">Cargando…</p>}
      {datos && !datos.correos.length && (
        <p className="empty-state">No había a quién escribir en esta fecha.</p>
      )}
      {!!datos?.correos.length && (
        <Table headers={["Destinatario", "Estado", "Enviado", "Abierto"]}>
          {datos.correos.map((c) => (
            <tr key={c.id}>
              <td>
                {c.persona.nombres} {c.persona.apellidos}
                <small className="block text-muted-foreground">{c.correo_destino}</small>
              </td>
              <td>
                <Status>{ESTADOS_ENVIO[c.estado]}</Status>
                {c.error && <small className="block text-muted-foreground">{c.error}</small>}
              </td>
              <td>{cuando(c.enviado_en)}</td>
              <td>{cuando(c.abierto_en)}</td>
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
    </Modal>
  );
}

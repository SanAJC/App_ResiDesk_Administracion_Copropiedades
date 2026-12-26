import { useCallback } from "react";
import { verSolicitud } from "@/api/solicitudes";
import { FotosSolicitud } from "@/components/common/FotosSolicitud";
import { Modal } from "@/components/common/Modal";
import { Status } from "@/components/common/Status";
import { useConsulta } from "@/hooks/use-consulta";
import { diaDe } from "@/lib/fecha";
import { ESTADOS_SOLICITUD, MAX_FOTOS } from "@/lib/solicitud";
import type { Solicitud } from "@/types/solicitud";
import { AgregarFoto } from "./AgregarFoto";

export function DetalleMiSolicitud({
  solicitud,
  onClose,
  onCambio,
}: {
  solicitud: Solicitud;
  onClose: () => void;
  onCambio: () => void;
}) {
  const pedir = useCallback(
    (signal: AbortSignal) => verSolicitud(solicitud.id, signal),
    [solicitud.id],
  );
  const { datos, error, recargar } = useConsulta(pedir);

  return (
    <Modal
      title={solicitud.asunto}
      description={`${solicitud.radicado} · ${solicitud.categoria.nombre} · Unidad ${solicitud.unidad.codigo}`}
      open
      onClose={onClose}
    >
      {error && <p className="empty-state">{error}</p>}
      {!datos && !error && <p className="empty-state">Cargando…</p>}
      {datos && (
        <>
          <div className="flex items-center gap-2 text-xs">
            <Status>{ESTADOS_SOLICITUD[datos.estado]}</Status>
            <span>Radicada el {diaDe(datos.creado_en)}</span>
          </div>
          <p className="text-sm leading-6 whitespace-pre-wrap">{datos.descripcion}</p>
          <FotosSolicitud solicitudId={datos.id} adjuntos={datos.adjuntos} />
          {datos.respuesta ? (
            <div className="notice flex-col">
              <span>
                <strong>Respuesta de la administración</strong>
                {datos.respondido_en && <span> · {diaDe(datos.respondido_en)}</span>}
              </span>
              <p className="whitespace-pre-wrap">{datos.respuesta}</p>
            </div>
          ) : (
            datos.estado !== "CERRADA" && (
              <p className="text-xs text-muted-foreground">Aún no hay respuesta.</p>
            )
          )}
          {datos.estado !== "CERRADA" && datos.adjuntos.length < MAX_FOTOS && (
            <AgregarFoto
              solicitudId={datos.id}
              onSubida={() => {
                recargar();
                onCambio();
              }}
            />
          )}
        </>
      )}
    </Modal>
  );
}

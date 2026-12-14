import { useCallback } from "react";
import { verSolicitudAdmin } from "@/api/solicitudes";
import { FotosSolicitud } from "@/components/common/FotosSolicitud";
import { Modal } from "@/components/common/Modal";
import { Status } from "@/components/common/Status";
import { useConsulta } from "@/hooks/use-consulta";
import { diaDe, horaDe } from "@/lib/fecha";
import { avisarCambio, ESTADOS_SOLICITUD, nombreCompleto } from "@/lib/solicitud";
import type { Solicitud } from "@/types/solicitud";
import { AccionesSolicitud } from "./AccionesSolicitud";
import { NotasSolicitud } from "./NotasSolicitud";

export function DetalleSolicitudModal({
  solicitud,
  onClose,
  onCambio,
}: {
  solicitud: Solicitud;
  onClose: () => void;
  onCambio: () => void;
}) {
  const pedir = useCallback(
    (signal: AbortSignal) => verSolicitudAdmin(solicitud.id, signal),
    [solicitud.id],
  );
  const { datos, error, recargar } = useConsulta(pedir);

  const cambiar = () => {
    recargar();
    onCambio();
    avisarCambio();
  };

  return (
    <Modal
      title={solicitud.asunto}
      description={`${solicitud.radicado} · ${solicitud.categoria.nombre} · ${solicitud.unidad.copropiedad.nombre}, unidad ${solicitud.unidad.codigo}`}
      open
      onClose={onClose}
    >
      {error && <p className="empty-state">{error}</p>}
      {!datos && !error && <p className="empty-state">Cargando…</p>}
      {datos && (
        <>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Status>{ESTADOS_SOLICITUD[datos.estado]}</Status>
            <span>
              Radicada el {diaDe(datos.creado_en)} {horaDe(datos.creado_en)}
            </span>
            {datos.vista_en && datos.atendida_por && (
              <span>
                · Vista por {nombreCompleto(datos.atendida_por)} el {diaDe(datos.vista_en)}
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            {[nombreCompleto(datos.persona), datos.persona.telefono, datos.persona.correo]
              .filter(Boolean)
              .join(" · ")}
          </p>
          <p className="text-sm leading-6 whitespace-pre-wrap">{datos.descripcion}</p>
          <FotosSolicitud solicitudId={datos.id} adjuntos={datos.adjuntos} />
          {datos.respuesta && (
            <div className="notice flex-col">
              <span>
                <strong>Respuesta enviada</strong>
                {datos.respondido_en && <span> · {diaDe(datos.respondido_en)}</span>}
              </span>
              <p className="whitespace-pre-wrap">{datos.respuesta}</p>
            </div>
          )}
          <AccionesSolicitud solicitud={datos} onCambio={cambiar} />
          <NotasSolicitud solicitud={datos} onNota={recargar} />
        </>
      )}
    </Modal>
  );
}

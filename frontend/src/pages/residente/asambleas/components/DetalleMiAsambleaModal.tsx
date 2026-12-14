import { useCallback } from "react";
import { verMiAsamblea } from "@/api/asambleas";
import { DatosAsamblea } from "@/components/common/DatosAsamblea";
import { DocumentoDescargable } from "@/components/common/DocumentoDescargable";
import { Modal } from "@/components/common/Modal";
import { useConsulta } from "@/hooks/use-consulta";
import { nombreAsamblea } from "@/lib/asamblea";
import type { MiAsamblea } from "@/types/asamblea";
import { ConfirmarAsistencia } from "./ConfirmarAsistencia";

export function DetalleMiAsambleaModal({
  asamblea,
  onClose,
  onCambio,
}: {
  asamblea: MiAsamblea;
  onClose: () => void;
  onCambio: () => void;
}) {
  const pedir = useCallback(
    (signal: AbortSignal) => verMiAsamblea(asamblea.id, signal),
    [asamblea.id],
  );
  const { datos, error, recargar } = useConsulta(pedir);

  return (
    <Modal
      title={nombreAsamblea(asamblea)}
      description={asamblea.copropiedad.nombre}
      open
      onClose={onClose}
    >
      {error && <p className="empty-state">{error}</p>}
      {!datos && !error && <p className="empty-state">Cargando…</p>}
      {datos && (
        <>
          <DatosAsamblea asamblea={datos} />
          {!!datos.documento_asamblea.length && (
            <section>
              <h3 className="text-sm font-medium mb-1">Documentos</h3>
              {datos.documento_asamblea.map((d) => (
                <div className="flex" key={d.id}>
                  <DocumentoDescargable asambleaId={datos.id} documento={d} />
                </div>
              ))}
            </section>
          )}
          <ConfirmarAsistencia
            asamblea={datos}
            onCambio={() => {
              recargar();
              onCambio();
            }}
          />
        </>
      )}
    </Modal>
  );
}

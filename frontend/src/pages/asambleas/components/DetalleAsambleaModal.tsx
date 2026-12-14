import { useCallback, useState } from "react";
import { toast } from "sonner";
import { borrarAsamblea, editarAsamblea, verAsamblea } from "@/api/asambleas";
import { BotonConfirmar } from "@/components/common/BotonConfirmar";
import { DatosAsamblea } from "@/components/common/DatosAsamblea";
import { Modal } from "@/components/common/Modal";
import { Button } from "@/components/ui/button";
import { useConsulta } from "@/hooks/use-consulta";
import { nombreAsamblea } from "@/lib/asamblea";
import { AsambleaFormulario } from "./AsambleaFormulario";
import { AsistenciaAsamblea } from "./AsistenciaAsamblea";
import { DocumentosAsamblea } from "./DocumentosAsamblea";

type Props = {
  copropiedadId: number;
  id: number;
  onClose: () => void;
  onCambio: () => void;
};

export function DetalleAsambleaModal({ copropiedadId, id, onClose, onCambio }: Props) {
  const pedir = useCallback(
    (signal: AbortSignal) => verAsamblea(copropiedadId, id, signal),
    [copropiedadId, id],
  );
  const { datos, error, recargar } = useConsulta(pedir);
  const [editando, setEditando] = useState(false);

  const cambiar = () => {
    recargar();
    onCambio();
  };

  return (
    <Modal
      title={datos ? nombreAsamblea(datos) : "Asamblea"}
      description="Lo que guardes aquí lo ven los residentes"
      className="sm:max-w-2xl"
      open
      onClose={onClose}
    >
      {error && <p className="empty-state">{error}</p>}
      {!datos && !error && <p className="empty-state">Cargando…</p>}
      {datos && editando && (
        <>
          <AsambleaFormulario
            inicial={datos}
            onGuardar={async (cambios) => {
              await editarAsamblea(copropiedadId, id, cambios);
              toast.success("Asamblea actualizada");
              setEditando(false);
              cambiar();
            }}
          />
          <Button variant="ghost" onClick={() => setEditando(false)}>
            Cancelar edición
          </Button>
        </>
      )}
      {datos && !editando && (
        <>
          <DatosAsamblea asamblea={datos} />
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setEditando(true)}>
              Editar
            </Button>
            <BotonConfirmar
              texto="Borrar asamblea"
              confirmacion="Confirmar: borrar con sus documentos"
              onConfirmar={async () => {
                await borrarAsamblea(copropiedadId, id);
                toast.success("Asamblea borrada");
                onCambio();
                onClose();
              }}
            />
          </div>
          <DocumentosAsamblea asamblea={datos} onCambio={cambiar} />
          <AsistenciaAsamblea asamblea={datos} />
        </>
      )}
    </Modal>
  );
}

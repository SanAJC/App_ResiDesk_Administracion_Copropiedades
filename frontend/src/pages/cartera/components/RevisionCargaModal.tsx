import { useCallback, useState } from "react";
import { toast } from "sonner";
import { confirmarCarga, verCarga } from "@/api/cartera";
import { Modal } from "@/components/common/Modal";
import { useConsulta } from "@/hooks/use-consulta";
import { ReporteCarga } from "./ReporteCarga";

type Props = {
  copropiedadId: number;
  cargaId: number;
  onClose: () => void;
  onConfirmada: () => void;
};

export function RevisionCargaModal({ copropiedadId, cargaId, onClose, onConfirmada }: Props) {
  const pedir = useCallback(
    (signal: AbortSignal) => verCarga(copropiedadId, cargaId, signal),
    [copropiedadId, cargaId],
  );
  const { datos, error } = useConsulta(pedir);
  const [ocupado, setOcupado] = useState(false);

  const confirmar = async () => {
    setOcupado(true);
    try {
      await confirmarCarga(copropiedadId, cargaId);
      toast.success("Cartera confirmada");
      onConfirmada();
    } catch (e) {
      toast.error((e as Error).message);
      setOcupado(false);
    }
  };

  return (
    <Modal
      title="Revisión de la carga"
      description="Cartera"
      className="sm:max-w-2xl"
      open
      onClose={onClose}
    >
      {error && <p className="text-sm text-destructive">{error}</p>}
      {!datos && !error && <p className="text-sm">Cargando…</p>}
      {datos && (
        <ReporteCarga reporte={datos} ocupado={ocupado} onConfirmar={() => void confirmar()} />
      )}
    </Modal>
  );
}

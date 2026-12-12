import { money } from "@/lib/residesk";
import { Modal } from "@/components/common/Modal";

export function VistaPreviaModal({
  template,
  open,
  onClose,
}: {
  template: string;
  open: boolean;
  onClose: () => void;
}) {
  return (
    <Modal title="Vista previa del correo" open={open} onClose={onClose}>
      <div className="email-preview">
        <h2 className="text-2xl mb-6">Alameda del Parque</h2>
        <p className="whitespace-pre-wrap text-sm leading-7">
          {template
            .replaceAll("{{nombre}}", "Laura Martínez")
            .replaceAll("{{unidad}}", "T2-504")
            .replaceAll("{{saldo}}", money(1250000))
            .replaceAll("{{fecha_corte}}", "30/11/2026")}
        </p>
      </div>
    </Modal>
  );
}

import { ArrowDownToLine } from "lucide-react";
import { exportCSV } from "@/lib/export-csv";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/common/Field";
import { Modal } from "@/components/common/Modal";
import type { RequestItem } from "@/lib/residesk";

export function InformeModal({
  visible,
  open,
  onClose,
}: {
  visible: RequestItem[];
  open: boolean;
  onClose: () => void;
}) {
  return (
    <Modal title="Informe mensual" open={open} onClose={onClose}>
      <Field label="Mes">
        <Input type="month" defaultValue="2026-11" />
      </Field>
      <Field label="Plazo de atención (días)">
        <Input type="number" min="1" defaultValue="15" />
      </Field>
      <p className="text-sm text-muted-foreground">
        El archivo incluye las solicitudes visibles de ejemplo.
      </p>
      <Button
        onClick={() =>
          exportCSV("solicitudes-noviembre.csv", [
            ["Radicado", "Asunto", "Unidad", "Estado"],
            ...visible.map((r) => [r.id, r.title, r.unit, r.status]),
          ])
        }
      >
        <ArrowDownToLine />
        Descargar informe
      </Button>
    </Modal>
  );
}

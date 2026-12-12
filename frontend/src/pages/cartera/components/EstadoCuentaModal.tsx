import { ArrowDownToLine } from "lucide-react";
import { money } from "@/lib/residesk";
import { exportCSV } from "@/lib/export-csv";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/common/Modal";
import { debtRows } from "../debt-rows";

export function EstadoCuentaModal({
  detail,
  onClose,
}: {
  detail: string | null;
  onClose: () => void;
}) {
  return (
    <Modal title={`Estado de cuenta · ${detail ?? ""}`} open={!!detail} onClose={onClose}>
      <p className="text-sm">Cuota de administración · Corte 30/11/2026</p>
      <strong className="text-3xl">
        {money(debtRows.find((r) => r.unit === detail)?.amount ?? 0)}
      </strong>
      <p className="text-sm text-muted-foreground">Saldo pendiente en la muestra de cartera.</p>
      <Button
        variant="outline"
        onClick={() =>
          exportCSV("estado-de-cuenta.csv", [
            ["Unidad", "Concepto", "Saldo"],
            [
              detail ?? "",
              "Cuota de administración",
              String(debtRows.find((r) => r.unit === detail)?.amount ?? 0),
            ],
          ])
        }
      >
        <ArrowDownToLine />
        Descargar estado
      </Button>
    </Modal>
  );
}

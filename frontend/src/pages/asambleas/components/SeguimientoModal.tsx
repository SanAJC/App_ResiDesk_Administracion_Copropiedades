import { ArrowDownToLine } from "lucide-react";
import { exportCSV } from "@/lib/export-csv";
import { Button } from "@/components/ui/button";
import { Status } from "@/components/common/Status";
import { Modal } from "@/components/common/Modal";
import { Table } from "@/components/common/Table";

export function SeguimientoModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal title="Seguimiento de convocatoria" open={open} onClose={onClose}>
      <Table headers={["Propietario", "Entrega", "Asistencia"]}>
        <tr>
          <td>Laura Martínez</td>
          <td>
            <Status>Entregado</Status>
          </td>
          <td>
            <Status>Confirmada</Status>
          </td>
        </tr>
        <tr>
          <td>Carlos Pérez</td>
          <td>
            <Status>Pendiente</Status>
          </td>
          <td>Sin confirmar</td>
        </tr>
      </Table>
      <p className="text-xs text-muted-foreground">
        Seguimiento de ejemplo, no corresponde a correos reales.
      </p>
      <Button
        variant="outline"
        onClick={() =>
          exportCSV("entregas-convocatoria.csv", [
            ["Propietario", "Entrega", "Asistencia"],
            ["Laura Martínez", "Entregado", "Confirmada"],
            ["Carlos Pérez", "Pendiente", "Sin confirmar"],
          ])
        }
      >
        <ArrowDownToLine />
        Descargar registro
      </Button>
    </Modal>
  );
}

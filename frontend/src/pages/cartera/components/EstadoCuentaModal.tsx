import { useCallback } from "react";
import { ArrowDownToLine } from "lucide-react";
import { verDetalle } from "@/api/cartera";
import { Modal } from "@/components/common/Modal";
import { Table } from "@/components/common/Table";
import { Button } from "@/components/ui/button";
import { useConsulta } from "@/hooks/use-consulta";
import { fechaCorta } from "@/lib/cartera";
import { exportCSV } from "@/lib/export-csv";
import { money } from "@/lib/residesk";
import type { SaldoUnidad } from "@/types/cartera";

type Props = {
  copropiedadId: number;
  unidad: SaldoUnidad;
  onClose: () => void;
};

export function EstadoCuentaModal({ copropiedadId, unidad, onClose }: Props) {
  const pedir = useCallback(
    (signal: AbortSignal) => verDetalle(copropiedadId, unidad.unidad_id, signal),
    [copropiedadId, unidad.unidad_id],
  );
  const { datos, error } = useConsulta(pedir);
  const corte = datos?.fecha_corte;

  return (
    <Modal
      title={`Estado de cuenta · ${unidad.codigo}`}
      description={corte ? `Corte ${fechaCorta(corte)}` : "Estado de cuenta"}
      open
      onClose={onClose}
    >
      <strong className="text-3xl">{money(unidad.total)}</strong>
      {error && <p className="text-sm text-destructive">{error}</p>}
      {!datos && !error && <p className="text-sm">Cargando…</p>}
      {datos && !datos.conceptos.length && (
        <p className="text-sm">Sin saldos en el último corte.</p>
      )}
      {!!datos?.conceptos.length && (
        <>
          <Table headers={["Concepto", "Saldo", "Mora"]}>
            {datos.conceptos.map((c) => (
              <tr key={c.concepto}>
                <td>{c.concepto}</td>
                <td>{money(c.valor)}</td>
                <td>{c.dias_mora} días</td>
              </tr>
            ))}
          </Table>
          <Button
            variant="outline"
            onClick={() =>
              exportCSV(`estado-de-cuenta-${unidad.codigo}.csv`, [
                ["Unidad", "Concepto", "Saldo COP", "Días de mora", "Fecha de corte"],
                ...datos.conceptos.map((c) => [
                  unidad.codigo,
                  c.concepto,
                  String(c.valor),
                  String(c.dias_mora),
                  corte ?? "",
                ]),
              ])
            }
          >
            <ArrowDownToLine />
            Descargar estado
          </Button>
        </>
      )}
    </Modal>
  );
}

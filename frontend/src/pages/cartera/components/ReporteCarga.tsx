import { Check } from "lucide-react";
import { Status } from "@/components/common/Status";
import { Table } from "@/components/common/Table";
import { Button } from "@/components/ui/button";
import { fechaCorta } from "@/lib/cartera";
import { money } from "@/lib/residesk";
import type { ErrorFila, Reporte } from "@/types/cartera";
import { TablaErrores } from "./TablaErrores";

type Props = {
  reporte: Reporte;
  ocupado: boolean;
  onConfirmar: () => void;
};

export function ReporteCarga({ reporte, ocupado, onConfirmar }: Props) {
  const { carga, resumen, vista_previa, advertencias } = reporte;
  // Al consultar una carga guardada, los errores vienen sin el resto del reporte
  const errores: ErrorFila[] = reporte.errores;

  return (
    <div className="mt-7 space-y-4">
      <h3 className="font-medium">
        {carga.archivo_nombre} · corte {fechaCorta(carga.fecha_corte)}
      </h3>
      {resumen && (
        <p className="text-sm">
          {resumen.filas_validas} filas válidas · {resumen.filas_con_error} con error ·{" "}
          {resumen.unidades} unidades · total {money(resumen.total_valor)}
        </p>
      )}
      {resumen && (resumen.unidades_nuevas > 0 || resumen.propietarios_nuevos > 0) && (
        <p className="text-sm text-muted-foreground">
          {carga.estado === "completada" ? "Se crearon" : "Al confirmar se crearán"}{" "}
          {resumen.unidades_nuevas} unidades nuevas y {resumen.propietarios_nuevos} propietarios
          nuevos.
        </p>
      )}
      {!!errores.length && (
        <>
          <Status>Rechazada</Status>
          <p className="text-sm">Corrige estas filas y vuelve a subir el archivo.</p>
          <TablaErrores errores={errores} />
        </>
      )}
      {!!advertencias?.length && (
        <div className="notice flex-col">
          <strong>Advertencias (no impiden confirmar)</strong>
          <ul>
            {advertencias.map((a) => (
              <li key={`${a.fila}-${a.mensaje}`}>
                Fila {a.fila}: {a.mensaje}
              </li>
            ))}
          </ul>
        </div>
      )}
      {!!vista_previa?.length && (
        <>
          <Table headers={["Fila", "Unidad", "Concepto", "Saldo", "Mora"]}>
            {vista_previa.map((f) => (
              <tr key={f.fila}>
                <td>{f.fila}</td>
                <td>{f.codigo_unidad}</td>
                <td>{f.concepto}</td>
                <td>{money(f.valor)}</td>
                <td>{f.dias_mora} días</td>
              </tr>
            ))}
          </Table>
          {resumen && resumen.filas_validas > vista_previa.length && (
            <p className="text-xs text-muted-foreground">
              Se muestran las primeras {vista_previa.length} filas.
            </p>
          )}
        </>
      )}
      {carga.estado === "procesando" && (
        <Button disabled={ocupado} onClick={onConfirmar}>
          <Check />
          {ocupado ? "Confirmando…" : "Confirmar carga"}
        </Button>
      )}
    </div>
  );
}

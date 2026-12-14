import { ArrowDownToLine } from "lucide-react";
import { Status } from "@/components/common/Status";
import { Table } from "@/components/common/Table";
import { Button } from "@/components/ui/button";
import { exportCSV } from "@/lib/export-csv";
import { diaDe, horaDe } from "@/lib/fecha";
import type { DetalleAsamblea } from "@/types/asamblea";

export function AsistenciaAsamblea({ asamblea }: { asamblea: DetalleAsamblea }) {
  const { resumen, confirmaciones } = asamblea;
  const respuesta = (asistira: boolean) => (asistira ? "Asistirá" : "No asistirá");

  return (
    <section className="border-t pt-3">
      <h3 className="text-sm font-medium mb-2">Asistencia</h3>
      <p className="text-sm mb-2">
        De {resumen.unidades} unidades: {resumen.asistiran} asisten, {resumen.no_asistiran} no y{" "}
        {resumen.sin_responder} sin responder.
      </p>
      {!!confirmaciones.length && (
        <>
          <Table headers={["Unidad", "Respuesta", "Fecha"]}>
            {confirmaciones.map((c) => (
              <tr key={c.unidad}>
                <td>{c.unidad}</td>
                <td>
                  <Status>{respuesta(c.asistira)}</Status>
                </td>
                <td>
                  {diaDe(c.respondido_en)} {horaDe(c.respondido_en)}
                </td>
              </tr>
            ))}
          </Table>
          <Button
            variant="outline"
            size="sm"
            className="mt-2"
            onClick={() =>
              exportCSV(`asistencia-${diaDe(asamblea.fecha_hora).replaceAll("/", "-")}.csv`, [
                ["Unidad", "Respuesta", "Fecha de respuesta"],
                ...confirmaciones.map((c) => [
                  c.unidad,
                  respuesta(c.asistira),
                  `${diaDe(c.respondido_en)} ${horaDe(c.respondido_en)}`,
                ]),
              ])
            }
          >
            <ArrowDownToLine />
            Descargar respuestas
          </Button>
        </>
      )}
    </section>
  );
}

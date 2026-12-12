import { ArrowDownToLine, Upload, Check } from "lucide-react";
import { toast } from "sonner";
import { useDemo } from "@/context/DemoContext";
import { money } from "@/lib/residesk";
import { exportCSV } from "@/lib/export-csv";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Status } from "@/components/common/Status";
import { Field } from "@/components/common/Field";
import { Table } from "@/components/common/Table";
import { SectionHeader } from "@/components/common/SectionHeader";

export function CargarArchivo({
  file,
  confirmed,
  onFile,
  onConfirm,
}: {
  file: string;
  confirmed: boolean;
  onFile: (name: string) => void;
  onConfirm: () => void;
}) {
  const { communities } = useDemo();
  return (
    <section className="section-surface">
      <SectionHeader title="Carga mensual de cartera" />
      <div className="upload-layout">
        <div>
          <Field label="Copropiedad">
            <select className="form-select">
              {communities.map((p) => (
                <option key={p.id}>{p.name}</option>
              ))}
            </select>
          </Field>
          <Field label="Fecha de corte">
            <Input type="date" defaultValue="2026-11-30" />
          </Field>
          <Field label="Lectura del archivo">
            <select className="form-select">
              <option>Plantilla estándar</option>
              <option>Mapear columnas</option>
            </select>
          </Field>
          <Button
            variant="outline"
            onClick={() =>
              exportCSV("plantilla-cartera.csv", [
                [
                  "Código de unidad",
                  "Documento del propietario",
                  "Concepto",
                  "Valor adeudado (COP)",
                  "Días de mora",
                  "Fecha de corte",
                ],
                ["T2-504", "1020345678", "Cuota de administración", "1250000", "60", "2026-11-30"],
              ])
            }
          >
            <ArrowDownToLine />
            Descargar plantilla CSV
          </Button>
        </div>
        <label className="upload-zone">
          <Upload className="size-8" />
          <strong>{file || "Selecciona tu archivo Excel"}</strong>
          <span>.xlsx o .xls</span>
          <Input
            type="file"
            accept=".xlsx,.xls"
            aria-label="Archivo de cartera"
            onChange={(e) => {
              onFile(e.target.files?.[0]?.name ?? "");
            }}
          />
          <small>Vista previa de ejemplo; el archivo no se procesa ni se guarda.</small>
        </label>
      </div>
      {file && (
        <div className="mt-7">
          <h3 className="font-medium mb-3">
            Ejemplo de validación · no corresponde al archivo seleccionado
          </h3>
          <Table headers={["Fila", "Unidad", "Saldo", "Validación"]}>
            <tr>
              <td>2</td>
              <td>T2-504</td>
              <td>{money(1250000)}</td>
              <td>
                <Status>Confirmada</Status>
              </td>
            </tr>
            <tr>
              <td>3</td>
              <td>T9-999</td>
              <td>{money(480000)}</td>
              <td>
                <Status>Rechazada</Status>
                <small className="block mt-1">Unidad no registrada</small>
              </td>
            </tr>
          </Table>
          <Button
            className="mt-4"
            disabled={confirmed}
            onClick={() => {
              onConfirm();
              toast.success("Revisión de ejemplo completada. No se modificaron saldos.");
            }}
          >
            <Check />
            {confirmed ? "Revisión completada" : "Finalizar revisión de ejemplo"}
          </Button>
        </div>
      )}
    </section>
  );
}

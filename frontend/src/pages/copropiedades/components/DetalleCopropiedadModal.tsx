import { Users, ArrowDownToLine } from "lucide-react";
import { toast } from "sonner";
import { exportCSV } from "@/lib/export-csv";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Status } from "@/components/common/Status";
import { Field } from "@/components/common/Field";
import { Modal } from "@/components/common/Modal";
import { Table } from "@/components/common/Table";
import type { properties } from "@/lib/residesk";

export function DetalleCopropiedadModal({
  selected,
  tab,
  onTab,
  onClose,
}: {
  selected: (typeof properties)[number] | undefined;
  tab: string;
  onTab: (tab: string) => void;
  onClose: () => void;
}) {
  return (
    <Modal title={selected?.name ?? "Copropiedad"} open={!!selected} onClose={onClose}>
      <div className="tabs-row">
        {["Información", "Unidades", "Personas", "Accesos"].map((t) => (
          <Button
            variant="ghost"
            key={t}
            className={tab === t ? "tab-active" : ""}
            onClick={() => onTab(t)}
          >
            {t}
          </Button>
        ))}
      </div>
      {tab === "Información" && (
        <div className="space-y-4">
          <Field label="NIT">
            <Input defaultValue={selected?.nit} />
          </Field>
          <Field label="Dirección">
            <Input defaultValue={selected?.address} />
          </Field>
          <Field label="Contacto">
            <Input defaultValue={selected?.contact} />
          </Field>
          <Button
            onClick={() => toast.info("Los cambios de ficha son una vista previa; no se guardan.")}
          >
            Revisar ficha
          </Button>
        </div>
      )}
      {tab === "Unidades" && (
        <>
          <Table headers={["Unidad", "Tipo", "Coeficiente"]}>
            {["T1-302", "T2-504", "P-042"].map((u, i) => (
              <tr key={u}>
                <td>{u}</td>
                <td>{i === 2 ? "Parqueadero" : "Apartamento"}</td>
                <td>{i === 2 ? "0,12 %" : "0,78 %"}</td>
              </tr>
            ))}
          </Table>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() =>
              exportCSV("plantilla-unidades.csv", [
                [
                  "Código de unidad",
                  "Tipo",
                  "Coeficiente",
                  "Nombre",
                  "Documento",
                  "Correo",
                  "Teléfono",
                ],
              ])
            }
          >
            <ArrowDownToLine />
            Plantilla de carga
          </Button>
        </>
      )}
      {tab === "Personas" && (
        <Table headers={["Nombre", "Unidad", "Relación", "Autorización de datos"]}>
          <tr>
            <td>Laura Martínez</td>
            <td>T2-504</td>
            <td>Propietaria / residente</td>
            <td>
              <Status>Confirmada</Status>
            </td>
          </tr>
          <tr>
            <td>Carlos Pérez</td>
            <td>T1-302</td>
            <td>Residente</td>
            <td>
              <Status>Pendiente</Status>
            </td>
          </tr>
        </Table>
      )}
      {tab === "Accesos" && (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Vista previa de roles; no otorga permisos reales.
          </p>
          {[
            "Administradora · todos los módulos",
            "Auxiliar · permisos por módulo",
            "Residente · su unidad",
          ].map((r) => (
            <div
              key={r}
              className="flex items-center justify-between border-b border-border py-3 text-sm"
            >
              <span>{r}</span>
              <Users className="size-4" />
            </div>
          ))}
          <Field label="Permisos del auxiliar">
            <select className="form-select">
              <option>Cartera y solicitudes</option>
              <option>Solo solicitudes</option>
              <option>Reservas y solicitudes</option>
            </select>
          </Field>
        </div>
      )}
    </Modal>
  );
}

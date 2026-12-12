import { useState } from "react";
import { toast } from "sonner";
import { useDemo } from "@/context/DemoContext";
import { ordinaryAssemblyNoticeValid } from "@/lib/residesk";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "@/components/common/Field";
import { Modal } from "@/components/common/Modal";
import { debtRows } from "@/pages/cartera/debt-rows";
import type { Assembly } from "../types";

export function NuevaConvocatoriaModal({
  open,
  onClose,
  onAdd,
}: {
  open: boolean;
  onClose: () => void;
  onAdd: (assembly: Assembly) => void;
}) {
  const { communities } = useDemo();
  const [kind, setKind] = useState("Ordinaria");
  const [date, setDate] = useState("2026-12-12");
  const valid = kind !== "Ordinaria" || ordinaryAssemblyNoticeValid("2026-11-22", date);
  return (
    <Modal title="Nueva convocatoria" open={open} onClose={onClose}>
      <form
        className="form-grid"
        onSubmit={(e) => {
          e.preventDefault();
          if (!valid) return;
          const f = new FormData(e.currentTarget);
          onAdd({
            name: String(f.get("name")),
            property: String(f.get("property")),
            date,
            mode: String(f.get("mode")),
            status: "Borrador",
          });
          onClose();
          toast.success("Borrador agregado. No se ha enviado ninguna convocatoria.");
        }}
      >
        <Field label="Copropiedad">
          <select className="form-select" name="property">
            {communities.map((p) => (
              <option value={p.id} key={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Nombre">
          <Input name="name" defaultValue="Asamblea general ordinaria" required />
        </Field>
        <Field label="Tipo">
          <select className="form-select" value={kind} onChange={(e) => setKind(e.target.value)}>
            <option>Ordinaria</option>
            <option>Extraordinaria</option>
          </select>
        </Field>
        <Field label="Modalidad">
          <select className="form-select" name="mode">
            <option>Presencial</option>
            <option>Virtual</option>
            <option>Mixta</option>
          </select>
        </Field>
        <Field label="Fecha">
          <Input type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
        </Field>
        <Field label="Hora">
          <Input type="time" defaultValue="09:00" required />
        </Field>
        {!valid && (
          <p role="alert" className="text-sm text-destructive">
            La asamblea ordinaria debe tener al menos 15 días calendario de anticipación desde el
            22/11/2026.
          </p>
        )}
        <Field label="Lugar o enlace">
          <Input required placeholder="Salón social o enlace de reunión" />
        </Field>
        <Field label="Orden del día">
          <Textarea required placeholder="1. Verificación del quórum…" />
        </Field>
        <Field label="Documentos adjuntos">
          <Input type="file" multiple accept=".pdf,.docx,.xlsx" />
        </Field>
        <Field label="Recordatorio previo (días)">
          <Input type="number" min="1" defaultValue="3" />
        </Field>
        <p className="notice">
          Relación de morosos de la muestra: {debtRows.filter((r) => r.days > 0).length} unidades.
          Verificar antes del envío real.
        </p>
        <Button disabled={!valid} type="submit">
          Crear borrador de ejemplo
        </Button>
      </form>
    </Modal>
  );
}

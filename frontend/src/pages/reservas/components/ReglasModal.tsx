import { toast } from "sonner";
import { zones } from "@/lib/zones";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Field } from "@/components/common/Field";
import { Modal } from "@/components/common/Modal";

export function ReglasModal({ zone, onClose }: { zone: string | null; onClose: () => void }) {
  return (
    <Modal title={`Reglas · ${zone ?? ""}`} open={!!zone} onClose={onClose}>
      <form
        className="form-grid"
        onSubmit={(e) => {
          e.preventDefault();
          onClose();
          toast.success("Reglas revisadas en la demostración; no se guardan.");
        }}
      >
        <Field label="Capacidad">
          <Input
            type="number"
            min="1"
            defaultValue={zones.find((z) => z.name === zone)?.capacity}
          />
        </Field>
        <Field label="Anticipación mínima (horas)">
          <Input type="number" min="0" defaultValue="24" />
        </Field>
        <Field label="Máximo de reservas por unidad al mes">
          <Input type="number" min="1" defaultValue="2" />
        </Field>
        <Field label="Valor por reserva (COP)">
          <Input type="number" min="0" defaultValue={zones.find((z) => z.name === zone)?.price} />
        </Field>
        <Field label="Depósito (COP)">
          <Input type="number" min="0" defaultValue={zones.find((z) => z.name === zone)?.deposit} />
        </Field>
        <Field label="Aprobación">
          <select className="form-select">
            <option>Manual</option>
            <option>Automática</option>
          </select>
        </Field>
        <Field label="Hora de apertura">
          <Input type="time" defaultValue="08:00" />
        </Field>
        <Field label="Hora de cierre">
          <Input type="time" defaultValue="18:00" />
        </Field>
        <div className="flex items-center justify-between text-sm">
          <span>Bloquear unidades en mora</span>
          <Switch aria-label="Bloquear unidades en mora" />
        </div>
        <Field label="Fecha bloqueada por mantenimiento">
          <Input type="date" />
        </Field>
        <Button type="submit">Revisar configuración</Button>
      </form>
    </Modal>
  );
}

import { toast } from "sonner";
import { useDemo } from "@/context/DemoContext";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/common/Field";
import { Modal } from "@/components/common/Modal";

export function EnvioManualModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { communities } = useDemo();
  return (
    <Modal title="Preparar envío manual" open={open} onClose={onClose}>
      <Field label="Copropiedad">
        <select className="form-select">
          {communities.map((p) => (
            <option key={p.id}>{p.name}</option>
          ))}
        </select>
      </Field>
      <Field label="Destinatarios">
        <select className="form-select">
          <option>Todos los propietarios en mora</option>
          <option>Torre 1</option>
          <option>Torre 2</option>
        </select>
      </Field>
      <p className="notice">Esta vista no envía correos ni ejecuta cobros.</p>
      <Button
        onClick={() => {
          onClose();
          toast.info("Grupo revisado. El servicio de correo aún no está conectado.");
        }}
      >
        Revisar grupo
      </Button>
    </Modal>
  );
}

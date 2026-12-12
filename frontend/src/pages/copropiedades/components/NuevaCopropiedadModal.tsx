import { toast } from "sonner";
import { useDemo } from "@/context/DemoContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/common/Field";
import { Modal } from "@/components/common/Modal";

export function NuevaCopropiedadModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { setCommunities } = useDemo();
  return (
    <Modal title="Nueva copropiedad" open={open} onClose={onClose}>
      <form
        className="form-grid"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          setCommunities((prev) => [
            ...prev,
            {
              id: crypto.randomUUID(),
              name: String(f.get("name")),
              city: String(f.get("city")),
              address: String(f.get("address")),
              nit: String(f.get("nit")),
              units: Number(f.get("units")),
              debt: 0,
              contact: String(f.get("contact")),
            },
          ]);
          onClose();
          toast.success("Copropiedad agregada a la demostración");
        }}
      >
        <Field label="Nombre">
          <Input name="name" required />
        </Field>
        <Field label="NIT">
          <Input name="nit" required />
        </Field>
        <Field label="Dirección">
          <Input name="address" required />
        </Field>
        <Field label="Ciudad">
          <Input name="city" required />
        </Field>
        <Field label="Número de unidades">
          <Input name="units" type="number" min="1" required />
        </Field>
        <Field label="Correo de contacto">
          <Input name="contact" type="email" required />
        </Field>
        <Field label="Logo">
          <Input type="file" accept="image/*" />
        </Field>
        <Button type="submit">Crear copropiedad</Button>
      </form>
    </Modal>
  );
}

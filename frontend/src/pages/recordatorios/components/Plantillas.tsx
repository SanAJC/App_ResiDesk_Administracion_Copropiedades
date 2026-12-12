import { toast } from "sonner";
import { useDemo } from "@/context/DemoContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "@/components/common/Field";
import { SectionHeader } from "@/components/common/SectionHeader";

export function Plantillas({
  template,
  onTemplate,
  onPreview,
}: {
  template: string;
  onTemplate: (template: string) => void;
  onPreview: () => void;
}) {
  const { communities } = useDemo();
  return (
    <section className="section-surface">
      <SectionHeader title="Plantilla de correo" />
      <div className="upload-layout">
        <div>
          <Field label="Copropiedad">
            <select className="form-select">
              {communities.map((p) => (
                <option key={p.id}>{p.name}</option>
              ))}
            </select>
          </Field>
          <Field label="Asunto">
            <Input defaultValue="Estado de cuenta · {{unidad}}" />
          </Field>
          <Field label="Cuenta de pago">
            <Input placeholder="Banco, tipo y número de cuenta" />
          </Field>
          <Field label="Logo de la copropiedad">
            <Input type="file" accept="image/*" />
          </Field>
        </div>
        <div>
          <Field label="Contenido">
            <Textarea rows={10} value={template} onChange={(e) => onTemplate(e.target.value)} />
          </Field>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={onPreview}>
              Vista previa
            </Button>
            <Button
              onClick={() =>
                toast.success("Texto actualizado en esta vista; no se guarda al recargar.")
              }
            >
              Revisar plantilla
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

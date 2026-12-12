import { Mail, FileText } from "lucide-react";
import { toast } from "sonner";
import { useDemo } from "@/context/DemoContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Field } from "@/components/common/Field";
import { SectionHeader } from "@/components/common/SectionHeader";

export function Programacion() {
  const { communities } = useDemo();
  return (
    <div className="dashboard-columns">
      <section className="section-surface">
        <SectionHeader title="Calendario de recordatorios" />
        {[
          "Antes del vencimiento",
          "El día del vencimiento",
          "30 días de mora",
          "60 días de mora",
          "90 días de mora",
        ].map((s, i) => (
          <div className="schedule-row" key={s}>
            <div className="activity-icon bg-panel">
              <Mail />
            </div>
            <div className="flex-1">
              <strong className="text-sm">{s}</strong>
              <p className="text-xs text-muted-foreground">
                {i === 0 ? "3 días antes" : "09:00 · correo electrónico"}
              </p>
            </div>
            <Switch aria-label={`Activar ${s}`} defaultChecked={i < 3} />
          </div>
        ))}
        <Button
          className="mt-5"
          onClick={() => toast.success("Programación revisada; no se activaron envíos reales.")}
        >
          Revisar programación
        </Button>
      </section>
      <section className="section-surface">
        <SectionHeader title="Horario y frecuencia" />
        <Field label="Copropiedad">
          <select className="form-select">
            {communities.map((p) => (
              <option key={p.id}>{p.name}</option>
            ))}
          </select>
        </Field>
        <Field label="Días de envío">
          <select className="form-select">
            <option>Lunes a viernes</option>
            <option>Lunes a sábado</option>
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Desde">
            <Input type="time" defaultValue="09:00" />
          </Field>
          <Field label="Hasta">
            <Input type="time" defaultValue="17:00" />
          </Field>
        </div>
        <Field label="Frecuencia máxima por propietario">
          <select className="form-select">
            <option>1 correo por semana</option>
            <option>1 correo por mes</option>
          </select>
        </Field>
        <p className="notice">
          <FileText className="size-4 shrink-0" />
          Parámetros de ejemplo sujetos a revisión legal: Ley 1581 de 2012 y Ley 2300 de 2023.
        </p>
      </section>
    </div>
  );
}

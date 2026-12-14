import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Field } from "@/components/common/Field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { reglaSchema, type ReglaForm } from "@/lib/recordatorio-schema";
import type { Regla, ReglaDatos } from "@/types/recordatorio";

type Props = {
  inicial?: Regla | undefined;
  onGuardar: (datos: Omit<ReglaDatos, "activa">) => Promise<void>;
};

export function ReglaFormulario({ inicial, onGuardar }: Props) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ReglaForm>({
    resolver: zodResolver(reglaSchema),
    defaultValues: {
      nombre: inicial?.nombre ?? "",
      desde: String(inicial?.dias_mora_desde ?? 1),
      hasta: String(inicial?.dias_mora_hasta ?? ""),
      dia: String(inicial?.dia_envio_mes ?? ""),
      hora: inicial?.hora_envio ?? "09:00",
    },
  });

  const enviar = handleSubmit(async (v) => {
    try {
      await onGuardar({
        nombre: v.nombre,
        dias_mora_desde: Number(v.desde),
        dias_mora_hasta: v.hasta === "" ? null : Number(v.hasta),
        dia_envio_mes: Number(v.dia),
        hora_envio: v.hora,
      });
    } catch (error) {
      setError("root", { message: (error as Error).message });
    }
  });

  const campo = (nombre: keyof ReglaForm, etiqueta: string, tipo = "text") => (
    <Field label={etiqueta}>
      <Input type={tipo} {...register(nombre)} />
      {errors[nombre] && <small className="text-destructive">{errors[nombre].message}</small>}
    </Field>
  );

  return (
    <form className="form-grid" onSubmit={enviar} noValidate>
      {campo("nombre", "Nombre")}
      <div className="grid grid-cols-2 gap-3">
        {campo("desde", "Mora desde (días)")}
        {campo("hasta", "Mora hasta (opcional)")}
        {campo("dia", "Día del mes (1 a 28)")}
        {campo("hora", "Hora", "time")}
      </div>
      <p className="notice">
        Si ese día es hoy (o fue hace 3 días o menos) y ya pasó la hora, los correos se preparan en
        los próximos minutos.
      </p>
      {errors.root && <p className="text-sm text-destructive">{errors.root.message}</p>}
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Guardando…" : "Guardar regla"}
      </Button>
    </form>
  );
}

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { listarTiposDocumento } from "@/api/catalogos";
import { Field } from "@/components/common/Field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useConsulta } from "@/hooks/use-consulta";
import { personaSchema, type PersonaForm } from "@/lib/persona-schema";
import type { Persona, PersonaDatos } from "@/types/persona";
import { ErrorCampo } from "../ErrorCampo";

type Props = {
  inicial?: Persona;
  accion: string;
  onGuardar: (datos: PersonaDatos) => Promise<void>;
  onCancelar: () => void;
};

export function PersonaFormulario({ inicial, accion, onGuardar, onCancelar }: Props) {
  const tipos = useConsulta(listarTiposDocumento);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<PersonaForm>({
    resolver: zodResolver(personaSchema),
    defaultValues: {
      tipo_documento_id: inicial ? String(inicial.tipo_documento_id) : "",
      numero_documento: inicial?.numero_documento ?? "",
      nombres: inicial?.nombres ?? "",
      apellidos: inicial?.apellidos ?? "",
      correo: inicial?.correo ?? "",
      telefono: inicial?.telefono ?? "",
    },
  });

  const enviar = handleSubmit(async (valores) => {
    try {
      await onGuardar({
        ...valores,
        tipo_documento_id: Number(valores.tipo_documento_id),
        correo: valores.correo || null,
        telefono: valores.telefono || null,
      });
    } catch (error) {
      setError("root", { message: (error as Error).message });
    }
  });

  return (
    <form className="form-grid rounded-lg border border-border p-4" onSubmit={enviar} noValidate>
      <Field label="Tipo de documento">
        <select
          key={tipos.datos?.length ?? 0}
          className="form-select"
          {...register("tipo_documento_id")}
        >
          <option value="">{tipos.datos ? "Elige uno" : "Cargando…"}</option>
          {tipos.datos?.map((tipo) => (
            <option key={tipo.id} value={tipo.id}>
              {tipo.nombre}
            </option>
          ))}
        </select>
        <ErrorCampo texto={errors.tipo_documento_id?.message ?? tipos.error} />
      </Field>
      <Field label="Número de documento">
        <Input {...register("numero_documento")} maxLength={20} />
        <ErrorCampo texto={errors.numero_documento?.message} />
      </Field>
      <Field label="Nombres">
        <Input {...register("nombres")} maxLength={80} />
        <ErrorCampo texto={errors.nombres?.message} />
      </Field>
      <Field label="Apellidos">
        <Input {...register("apellidos")} maxLength={80} />
        <ErrorCampo texto={errors.apellidos?.message} />
      </Field>
      <Field label="Correo (con este mismo podrá activar su cuenta)">
        <Input {...register("correo")} type="email" maxLength={120} />
        <ErrorCampo texto={errors.correo?.message} />
      </Field>
      <Field label="Teléfono (opcional)">
        <Input {...register("telefono")} type="tel" maxLength={20} />
        <ErrorCampo texto={errors.telefono?.message} />
      </Field>
      <ErrorCampo texto={errors.root?.message} />
      <div className="flex gap-2">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Guardando…" : accion}
        </Button>
        <Button type="button" variant="ghost" onClick={onCancelar}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}

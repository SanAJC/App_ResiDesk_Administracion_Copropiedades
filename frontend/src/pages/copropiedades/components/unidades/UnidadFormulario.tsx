import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { listarTiposUnidad } from "@/api/catalogos";
import { Field } from "@/components/common/Field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useConsulta } from "@/hooks/use-consulta";
import { aNumero, unidadSchema, type UnidadForm } from "@/lib/unidad-schema";
import type { Unidad, UnidadDatos } from "@/types/unidad";
import { ErrorCampo } from "../ErrorCampo";

type Props = {
  inicial?: Unidad;
  onGuardar: (datos: UnidadDatos) => Promise<void>;
  onCancelar: () => void;
};

export function UnidadFormulario({ inicial, onGuardar, onCancelar }: Props) {
  const tipos = useConsulta(listarTiposUnidad);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<UnidadForm>({
    resolver: zodResolver(unidadSchema),
    defaultValues: {
      codigo: inicial?.codigo ?? "",
      tipo_unidad_id: inicial ? String(inicial.tipo_unidad_id) : "",
      coeficiente: inicial ? String(inicial.coeficiente) : "",
      area_m2: inicial?.area_m2 ? String(inicial.area_m2) : "",
    },
  });

  const enviar = handleSubmit(async (valores) => {
    try {
      await onGuardar({
        codigo: valores.codigo,
        tipo_unidad_id: Number(valores.tipo_unidad_id),
        coeficiente: aNumero(valores.coeficiente),
        area_m2: valores.area_m2 ? aNumero(valores.area_m2) : null,
      });
    } catch (error) {
      setError("root", { message: (error as Error).message });
    }
  });

  return (
    <form className="form-grid rounded-lg border border-border p-4" onSubmit={enviar} noValidate>
      <Field label="Código">
        <Input {...register("codigo")} maxLength={20} placeholder="T2-504" />
        <ErrorCampo texto={errors.codigo?.message} />
      </Field>
      <Field label="Tipo">
        <select
          key={tipos.datos?.length ?? 0}
          className="form-select"
          {...register("tipo_unidad_id")}
        >
          <option value="">{tipos.datos ? "Elige uno" : "Cargando…"}</option>
          {tipos.datos?.map((tipo) => (
            <option key={tipo.id} value={tipo.id}>
              {tipo.nombre}
            </option>
          ))}
        </select>
        <ErrorCampo texto={errors.tipo_unidad_id?.message ?? tipos.error} />
      </Field>
      <Field label="Coeficiente (%)">
        <Input {...register("coeficiente")} inputMode="decimal" placeholder="0,78" />
        <ErrorCampo texto={errors.coeficiente?.message} />
      </Field>
      <Field label="Área en m² (opcional)">
        <Input {...register("area_m2")} inputMode="decimal" />
        <ErrorCampo texto={errors.area_m2?.message} />
      </Field>
      <ErrorCampo texto={errors.root?.message} />
      <div className="flex gap-2">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Guardando…" : "Guardar unidad"}
        </Button>
        <Button type="button" variant="ghost" onClick={onCancelar}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}

import { useEffect, useState, type ReactNode } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { listarCiudades } from "@/api/catalogos";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/common/Field";
import { copropiedadSchema, type CopropiedadForm } from "@/lib/copropiedad-schema";
import type { Ciudad, Copropiedad, CopropiedadDatos } from "@/types/copropiedad";
import { ErrorCampo } from "./ErrorCampo";

type Props = {
  inicial?: Copropiedad;
  accion: string;
  onGuardar: (datos: CopropiedadDatos) => Promise<void>;
  children?: ReactNode;
};

export function CopropiedadFormulario({ inicial, accion, onGuardar, children }: Props) {
  const [ciudades, setCiudades] = useState<Ciudad[]>([]);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CopropiedadForm>({
    resolver: zodResolver(copropiedadSchema),
    defaultValues: {
      nombre: inicial?.nombre ?? "",
      nit: inicial?.nit ?? "",
      direccion: inicial?.direccion ?? "",
      ciudad_id: inicial ? String(inicial.ciudad_id) : "",
      telefono: inicial?.telefono ?? "",
      correo: inicial?.correo ?? "",
      activa: inicial?.activa ?? true,
    },
  });

  useEffect(() => {
    const control = new AbortController();
    listarCiudades(control.signal)
      .then(setCiudades)
      .catch((e: { message: string }) => {
        if (!control.signal.aborted) setError("ciudad_id", { message: e.message });
      });
    return () => control.abort();
  }, [setError]);

  const enviar = handleSubmit(async ({ activa, ...valores }) => {
    try {
      await onGuardar({
        ...valores,
        ciudad_id: Number(valores.ciudad_id),
        telefono: valores.telefono || null,
        correo: valores.correo || null,
        activa: inicial ? activa : undefined,
      });
    } catch (error) {
      setError("root", { message: (error as { message: string }).message });
    }
  });

  return (
    <form className="form-grid" onSubmit={enviar} noValidate>
      <Field label="Nombre">
        <Input {...register("nombre")} maxLength={120} />
        <ErrorCampo texto={errors.nombre?.message} />
      </Field>
      <Field label="NIT">
        <Input {...register("nit")} maxLength={25} placeholder="900123456-7" />
        <ErrorCampo texto={errors.nit?.message} />
      </Field>
      <Field label="Dirección">
        <Input {...register("direccion")} maxLength={150} />
        <ErrorCampo texto={errors.direccion?.message} />
      </Field>
      <Field label="Ciudad">
        {/* La clave vuelve a aplicar el valor inicial cuando llegan las opciones */}
        <select key={ciudades.length} className="form-select" {...register("ciudad_id")}>
          <option value="">{ciudades.length ? "Elige una" : "Cargando…"}</option>
          {ciudades.map((ciudad) => (
            <option key={ciudad.id} value={ciudad.id}>
              {ciudad.nombre}
            </option>
          ))}
        </select>
        <ErrorCampo texto={errors.ciudad_id?.message} />
      </Field>
      <Field label="Teléfono (opcional)">
        <Input {...register("telefono")} type="tel" maxLength={20} />
        <ErrorCampo texto={errors.telefono?.message} />
      </Field>
      <Field label="Correo de contacto (opcional)">
        <Input {...register("correo")} type="email" maxLength={120} />
        <ErrorCampo texto={errors.correo?.message} />
      </Field>
      {inicial && (
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" {...register("activa")} />
          Activa (admite registros de residentes)
        </label>
      )}
      {children}
      <ErrorCampo texto={errors.root?.message} />
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Guardando…" : accion}
      </Button>
    </form>
  );
}

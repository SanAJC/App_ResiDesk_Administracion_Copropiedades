import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { listarCategoriasSolicitud } from "@/api/catalogos";
import { misUnidades } from "@/api/reservas";
import { radicar, subirAdjunto } from "@/api/solicitudes";
import { Field } from "@/components/common/Field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useConsulta } from "@/hooks/use-consulta";
import { fotoValida, MAX_FOTOS, TIPOS_FOTO } from "@/lib/solicitud";
import { solicitudSchema, type SolicitudForm } from "@/lib/solicitud-schema";

export function NuevaSolicitud({ onCreada }: { onCreada: () => void }) {
  const unidades = useConsulta(misUnidades);
  const categorias = useConsulta(listarCategoriasSolicitud);
  const [fotos, setFotos] = useState<File[]>([]);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SolicitudForm>({
    resolver: zodResolver(solicitudSchema),
    defaultValues: { unidad_id: "", categoria_solicitud_id: "", asunto: "", descripcion: "" },
  });

  const elegir = (input: HTMLInputElement) => {
    const elegidas = Array.from(input.files ?? []);
    if (elegidas.length > MAX_FOTOS || !elegidas.every(fotoValida)) {
      toast.error(`Máximo ${MAX_FOTOS} fotos PNG, JPG o WEBP de hasta 3 MB cada una.`);
      input.value = "";
      setFotos([]);
      return;
    }
    setFotos(elegidas);
  };

  const enviar = handleSubmit(async (v) => {
    let id: number;
    try {
      ({ id } = await radicar({
        unidad_id: Number(v.unidad_id),
        categoria_solicitud_id: Number(v.categoria_solicitud_id),
        asunto: v.asunto,
        descripcion: v.descripcion,
      }));
    } catch (error) {
      setError("root", { message: (error as Error).message });
      return;
    }
    // La solicitud ya existe: si una foto falla se avisa, sin volver a radicar
    let fallidas = 0;
    for (const foto of fotos) {
      await subirAdjunto(id, foto).catch(() => fallidas++);
    }
    if (fallidas) {
      toast.error("La solicitud quedó radicada, pero faltó subir fotos. Agrégalas en el detalle.");
    } else {
      toast.success("Solicitud radicada");
    }
    onCreada();
  });

  const error = unidades.error || categorias.error;
  if (error) return <p className="empty-state">{error}</p>;
  if (!unidades.datos || !categorias.datos) return <p className="empty-state">Cargando…</p>;
  if (!unidades.datos.length)
    return (
      <p className="empty-state">
        Aún no tienes una unidad asignada. Pídele a la administración que la vincule.
      </p>
    );

  const falla = (campo: keyof SolicitudForm) =>
    errors[campo] && <small className="text-destructive">{errors[campo].message}</small>;

  return (
    <form className="form-grid" onSubmit={enviar} noValidate>
      <Field label="Unidad">
        <select className="form-select" {...register("unidad_id")}>
          <option value="">Elige…</option>
          {unidades.datos.map((u) => (
            <option key={u.id} value={u.id}>
              {u.codigo} · {u.copropiedad}
            </option>
          ))}
        </select>
        {falla("unidad_id")}
      </Field>
      <Field label="Categoría">
        <select className="form-select" {...register("categoria_solicitud_id")}>
          <option value="">Elige…</option>
          {categorias.datos.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nombre}
            </option>
          ))}
        </select>
        {falla("categoria_solicitud_id")}
      </Field>
      <Field label="Asunto">
        <Input {...register("asunto")} />
        {falla("asunto")}
      </Field>
      <Field label="¿Qué ocurrió?">
        <Textarea rows={4} {...register("descripcion")} />
        {falla("descripcion")}
      </Field>
      <Field label={`Fotos (opcional, máximo ${MAX_FOTOS} de 3 MB)`}>
        <Input
          type="file"
          accept={TIPOS_FOTO.join(",")}
          multiple
          onChange={(e) => elegir(e.target)}
        />
      </Field>
      {errors.root && <p className="text-sm text-destructive">{errors.root.message}</p>}
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Enviando…" : "Enviar solicitud"}
      </Button>
    </form>
  );
}

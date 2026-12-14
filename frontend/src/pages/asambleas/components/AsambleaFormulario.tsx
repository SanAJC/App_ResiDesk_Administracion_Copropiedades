import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Field } from "@/components/common/Field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { MODALIDADES, TIPOS_ASAMBLEA } from "@/lib/asamblea";
import { asambleaSchema, puntosDe, type AsambleaForm } from "@/lib/asamblea-schema";
import { hoyBogota, paraCampo } from "@/lib/fecha";
import { ordinaryAssemblyNoticeValid } from "@/lib/residesk";
import type { AsambleaDatos, DetalleAsamblea } from "@/types/asamblea";

type Props = {
  inicial?: DetalleAsamblea;
  onGuardar: (datos: AsambleaDatos) => Promise<void>;
};

export function AsambleaFormulario({ inicial, onGuardar }: Props) {
  const original = inicial ? paraCampo(inicial.fecha_hora) : "";
  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<AsambleaForm>({
    resolver: zodResolver(asambleaSchema(() => paraCampo(), original)),
    defaultValues: {
      tipo: inicial?.tipo_asamblea.id === 2 ? "2" : "1",
      modalidad: String(inicial?.modalidad_asamblea.id ?? 1) as AsambleaForm["modalidad"],
      fecha_hora: original,
      lugar: inicial?.lugar ?? "",
      enlace_virtual: inicial?.enlace_virtual ?? "",
      orden_dia: inicial?.punto_orden_dia.map((p) => p.descripcion).join("\n") ?? "",
    },
  });
  const [tipo, modalidad, fecha] = watch(["tipo", "modalidad", "fecha_hora"]);
  const pocoAviso =
    tipo === "1" &&
    fecha !== "" &&
    fecha !== original &&
    !ordinaryAssemblyNoticeValid(hoyBogota(), fecha.slice(0, 10));

  const enviar = handleSubmit(async (v) => {
    try {
      await onGuardar({
        tipo_asamblea_id: Number(v.tipo),
        modalidad_asamblea_id: Number(v.modalidad),
        ...(v.fecha_hora !== original && { fecha_hora: v.fecha_hora }),
        lugar: v.modalidad === "2" ? null : v.lugar,
        enlace_virtual: v.modalidad === "1" ? null : v.enlace_virtual,
        orden_dia: puntosDe(v.orden_dia),
      });
    } catch (error) {
      setError("root", { message: (error as Error).message });
    }
  });

  const falla = (campo: keyof AsambleaForm) =>
    errors[campo] && <small className="text-destructive">{errors[campo].message}</small>;

  const opciones = (lista: Record<string, string>) =>
    Object.entries(lista).map(([valor, texto]) => (
      <option key={valor} value={valor}>
        {texto}
      </option>
    ));

  return (
    <form className="form-grid" onSubmit={enviar} noValidate>
      <Field label="Tipo">
        <select className="form-select" {...register("tipo")}>
          {opciones(TIPOS_ASAMBLEA)}
        </select>
      </Field>
      <Field label="Modalidad">
        <select className="form-select" {...register("modalidad")}>
          {opciones(MODALIDADES)}
        </select>
      </Field>
      <Field label="Fecha y hora">
        <Input type="datetime-local" {...register("fecha_hora")} />
        {falla("fecha_hora")}
      </Field>
      {pocoAviso && (
        <p role="alert" className="notice">
          Faltan menos de 15 días calendario. Revisa en el reglamento la anticipación que exige una
          asamblea ordinaria.
        </p>
      )}
      {modalidad !== "2" && (
        <Field label="Lugar">
          <Input {...register("lugar")} />
          {falla("lugar")}
        </Field>
      )}
      {modalidad !== "1" && (
        <Field label="Enlace de la reunión">
          <Input {...register("enlace_virtual")} placeholder="https://…" />
          {falla("enlace_virtual")}
        </Field>
      )}
      <Field label="Orden del día (un punto por línea)">
        <Textarea rows={5} {...register("orden_dia")} />
        {falla("orden_dia")}
      </Field>
      {errors.root && <p className="text-sm text-destructive">{errors.root.message}</p>}
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Guardando…" : inicial ? "Guardar cambios" : "Crear asamblea"}
      </Button>
    </form>
  );
}

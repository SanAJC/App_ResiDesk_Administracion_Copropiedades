import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Field } from "@/components/common/Field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { zonaSchema, type ZonaForm } from "@/lib/zona-schema";
import type { Zona, ZonaDatos } from "@/types/reserva";

type Props = {
  inicial?: Zona;
  onGuardar: (datos: ZonaDatos) => Promise<void>;
};

const texto = (valor: number | null | undefined, porDefecto = "") =>
  valor === null || valor === undefined ? porDefecto : String(valor);

const numero = (valor: string) => Number(valor.replace(",", "."));

export function ZonaFormulario({ inicial, onGuardar }: Props) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ZonaForm>({
    resolver: zodResolver(zonaSchema),
    defaultValues: {
      nombre: inicial?.nombre ?? "",
      descripcion: inicial?.descripcion ?? "",
      capacidad: texto(inicial?.capacidad),
      anticipacion_min_horas: texto(inicial?.anticipacion_min_horas, "24"),
      max_reservas_mes: texto(inicial?.max_reservas_mes),
      valor_reserva: texto(inicial?.valor_reserva, "0"),
      valor_deposito: texto(inicial?.valor_deposito, "0"),
      requiere_aprobacion: inicial?.requiere_aprobacion ?? true,
      bloquea_morosos: inicial?.bloquea_morosos ?? false,
      activa: inicial?.activa ?? true,
    },
  });

  const enviar = handleSubmit(async (v) => {
    try {
      await onGuardar({
        nombre: v.nombre,
        descripcion: v.descripcion || null,
        capacidad: v.capacidad ? Number(v.capacidad) : null,
        anticipacion_min_horas: Number(v.anticipacion_min_horas),
        max_reservas_mes: v.max_reservas_mes ? Number(v.max_reservas_mes) : null,
        valor_reserva: numero(v.valor_reserva),
        valor_deposito: numero(v.valor_deposito),
        requiere_aprobacion: v.requiere_aprobacion,
        bloquea_morosos: v.bloquea_morosos,
        activa: v.activa,
      });
    } catch (error) {
      setError("root", { message: (error as Error).message });
    }
  });

  const campo = (nombre: keyof ZonaForm, etiqueta: string, ayuda?: string) => (
    <Field label={etiqueta}>
      <Input {...register(nombre)} placeholder={ayuda} />
      {errors[nombre] && <small className="text-destructive">{errors[nombre].message}</small>}
    </Field>
  );

  const casilla = (
    nombre: "requiere_aprobacion" | "bloquea_morosos" | "activa",
    etiqueta: string,
  ) => (
    <label className="flex items-center gap-2 text-sm py-1">
      <input type="checkbox" {...register(nombre)} />
      {etiqueta}
    </label>
  );

  return (
    <form className="form-grid" onSubmit={enviar} noValidate>
      {campo("nombre", "Nombre", "Salón social")}
      {campo("descripcion", "Descripción y reglas (opcional)")}
      {campo("capacidad", "Capacidad en personas (opcional)")}
      {campo("anticipacion_min_horas", "Anticipación mínima (horas)")}
      {campo("max_reservas_mes", "Máximo de reservas por unidad al mes (opcional)")}
      {campo("valor_reserva", "Valor por reserva en COP (informativo)")}
      {campo("valor_deposito", "Depósito en COP (informativo)")}
      {casilla("requiere_aprobacion", "Requiere aprobación de la administración")}
      {casilla("bloquea_morosos", "No permitir unidades en mora")}
      {casilla("activa", "Activa: los residentes pueden reservarla")}
      {errors.root && <p className="text-sm text-destructive">{errors.root.message}</p>}
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Guardando…" : "Guardar zona"}
      </Button>
    </form>
  );
}

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { enviarRecordatorios } from "@/api/recordatorios";
import { Field } from "@/components/common/Field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { envioSchema, type EnvioForm } from "@/lib/recordatorio-schema";
import { rangoMora } from "@/lib/recordatorio";
import type { ResultadoEnvio } from "@/types/recordatorio";

type Props = {
  copropiedadId: number;
  onEnviado: (resultado: ResultadoEnvio) => void;
};

export function EnvioFormulario({ copropiedadId, onEnviado }: Props) {
  // Lo ya revisado, esperando el segundo clic: un envío en cola no se puede cancelar
  const [porConfirmar, setPorConfirmar] = useState<EnvioForm | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<EnvioForm>({
    resolver: zodResolver(envioSchema),
    defaultValues: { desde: "1", hasta: "", prefijo: "" },
  });

  const enviar = handleSubmit(async (v) => {
    if (!porConfirmar) {
      setPorConfirmar(v);
      return;
    }
    try {
      onEnviado(
        await enviarRecordatorios(copropiedadId, {
          dias_mora_desde: Number(v.desde),
          dias_mora_hasta: v.hasta === "" ? null : Number(v.hasta),
          ...(v.prefijo && { prefijo: v.prefijo }),
        }),
      );
    } catch (error) {
      setPorConfirmar(null);
      setError("root", { message: (error as Error).message });
    }
  });

  const campo = (nombre: keyof EnvioForm, etiqueta: string) => (
    <Field label={etiqueta}>
      <Input {...register(nombre)} />
      {errors[nombre] && <small className="text-destructive">{errors[nombre].message}</small>}
    </Field>
  );

  return (
    <form className="form-grid" onSubmit={enviar} onChange={() => setPorConfirmar(null)} noValidate>
      <div className="grid grid-cols-2 gap-3">
        {campo("desde", "Mora desde (días)")}
        {campo("hasta", "Mora hasta (opcional)")}
      </div>
      {campo("prefijo", "Solo unidades cuyo código empiece por (opcional)")}
      {porConfirmar && (
        <p role="alert" className="notice">
          Se enviará a:{" "}
          {rangoMora(
            Number(porConfirmar.desde),
            porConfirmar.hasta === "" ? null : Number(porConfirmar.hasta),
          ).toLowerCase()}
          {porConfirmar.prefijo && `, unidades «${porConfirmar.prefijo.toUpperCase()}…»`}. No se
          puede cancelar después.
        </p>
      )}
      {errors.root && <p className="text-sm text-destructive">{errors.root.message}</p>}
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Preparando…" : porConfirmar ? "Confirmar envío" : "Revisar envío"}
      </Button>
    </form>
  );
}

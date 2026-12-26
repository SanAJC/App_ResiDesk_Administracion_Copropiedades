import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { vistaPreviaEnvio } from "@/api/recordatorios";
import { Field } from "@/components/common/Field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { envioSchema, type EnvioForm } from "@/lib/recordatorio-schema";
import type { EnvioDatos, ResultadoEnvio, VistaPreviaEnvio } from "@/types/recordatorio";
import { VistaPreviaEnvio as ListaDestinatarios } from "./VistaPreviaEnvio";

type Props = {
  copropiedadId: number;
  onEnviado: (resultado: ResultadoEnvio) => void;
};

const AYUDA = "text-xs text-muted-foreground";

export function EnvioFormulario({ copropiedadId, onEnviado }: Props) {
  // Paso 2: lo que dio la vista previa, con el filtro que la generó
  const [revision, setRevision] = useState<{ previa: VistaPreviaEnvio; filtro: EnvioDatos } | null>(
    null,
  );
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<EnvioForm>({
    resolver: zodResolver(envioSchema),
    defaultValues: { desde: "1", hasta: "", prefijo: "" },
  });

  const revisar = handleSubmit(async (v) => {
    const filtro: EnvioDatos = {
      dias_mora_desde: Number(v.desde),
      dias_mora_hasta: v.hasta === "" ? null : Number(v.hasta),
      ...(v.prefijo && { prefijo: v.prefijo }),
    };
    try {
      setRevision({ previa: await vistaPreviaEnvio(copropiedadId, filtro), filtro });
    } catch (error) {
      setError("root", { message: (error as Error).message });
    }
  });

  if (revision) {
    return (
      <ListaDestinatarios
        copropiedadId={copropiedadId}
        previa={revision.previa}
        filtro={revision.filtro}
        onVolver={() => setRevision(null)}
        onEnviado={onEnviado}
      />
    );
  }

  return (
    <form className="form-grid" onSubmit={revisar} noValidate>
      <p className={AYUDA}>
        Se usa la mora de cada unidad según la última cartera cargada. Antes de enviar verás a quién
        llegaría y podrás quitar unidades.
      </p>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Mora desde (días)">
          <Input {...register("desde")} />
          {errors.desde && <small className="text-destructive">{errors.desde.message}</small>}
        </Field>
        <Field label="Mora hasta (opcional)">
          <Input {...register("hasta")} />
          {errors.hasta && <small className="text-destructive">{errors.hasta.message}</small>}
        </Field>
      </div>
      <Field label="Código de unidad (opcional)">
        <Input {...register("prefijo")} placeholder="Ej.: T2-" />
        <small className={AYUDA}>Solo unidades cuyo código empiece así, por ejemplo una torre.</small>
        {errors.prefijo && <small className="text-destructive">{errors.prefijo.message}</small>}
      </Field>
      {errors.root && <p className="text-sm text-destructive">{errors.root.message}</p>}
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Buscando…" : "Ver destinatarios"}
      </Button>
    </form>
  );
}

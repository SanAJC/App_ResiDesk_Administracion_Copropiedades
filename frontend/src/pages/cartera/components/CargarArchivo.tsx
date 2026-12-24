import { useState } from "react";
import { ArrowDownToLine, Upload } from "lucide-react";
import { toast } from "sonner";
import { confirmarCarga, descargarPlantilla, subirCartera } from "@/api/cartera";
import { ApiError } from "@/api/cliente";
import { SectionHeader } from "@/components/common/SectionHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { guardarArchivo } from "@/lib/descargar";
import type { ErrorFila, Reporte } from "@/types/cartera";
import { ReporteCarga } from "./ReporteCarga";
import { TablaErrores } from "./TablaErrores";

const MAXIMO = 5 * 1024 * 1024;

type Props = {
  copropiedadId: number;
  onConfirmada: () => void;
};

export function CargarArchivo({ copropiedadId, onConfirmada }: Props) {
  const [archivo, setArchivo] = useState("");
  const [reporte, setReporte] = useState<Reporte | null>(null);
  const [rechazo, setRechazo] = useState<{ mensaje: string; errores: ErrorFila[] } | null>(null);
  const [ocupado, setOcupado] = useState(false);

  const subir = async (file: File | undefined) => {
    if (!file) return;
    setArchivo(file.name);
    setReporte(null);
    setRechazo(null);
    if (file.size > MAXIMO) {
      setRechazo({ mensaje: "El archivo supera 5 MB.", errores: [] });
      return;
    }
    setOcupado(true);
    try {
      setReporte(await subirCartera(copropiedadId, file));
    } catch (error) {
      const cuerpo = error instanceof ApiError ? (error.cuerpo as { errores?: ErrorFila[] }) : null;
      setRechazo({ mensaje: (error as Error).message, errores: cuerpo?.errores ?? [] });
    } finally {
      setOcupado(false);
    }
  };

  const confirmar = async (id: number) => {
    setOcupado(true);
    try {
      await confirmarCarga(copropiedadId, id);
      toast.success("Cartera confirmada");
      onConfirmada();
    } catch (error) {
      toast.error((error as Error).message);
      setOcupado(false);
    }
  };

  return (
    <section className="section-surface">
      <SectionHeader title="Carga mensual de cartera" />
      <div className="upload-layout">
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Descarga la plantilla de esta copropiedad, escribe la fecha de corte y una fila por
            unidad con su propietario. Las unidades y propietarios nuevos se crean al confirmar.
            Una unidad que no aparezca queda sin deuda.
          </p>
          <Button
            variant="outline"
            onClick={() => {
              descargarPlantilla(copropiedadId)
                .then((libro) => guardarArchivo("plantilla_cartera.xlsx", libro))
                .catch((e: Error) => toast.error(e.message));
            }}
          >
            <ArrowDownToLine />
            Descargar plantilla
          </Button>
        </div>
        <label className="upload-zone">
          <Upload className="size-8" />
          <strong>{archivo || "Selecciona tu archivo Excel"}</strong>
          <span>.xlsx, máximo 5 MB</span>
          <Input
            type="file"
            accept=".xlsx"
            aria-label="Archivo de cartera"
            disabled={ocupado}
            onChange={(e) => {
              void subir(e.target.files?.[0]);
              // Permite volver a elegir el mismo archivo ya corregido
              e.target.value = "";
            }}
          />
          <small>Nada cambia hasta que confirmes la carga.</small>
        </label>
      </div>
      {ocupado && !reporte && <p className="empty-state">Revisando el archivo…</p>}
      {rechazo && (
        <div className="mt-7 space-y-3">
          <p className="text-sm text-destructive">{rechazo.mensaje}</p>
          {!!rechazo.errores.length && <TablaErrores errores={rechazo.errores} />}
        </div>
      )}
      {reporte && (
        <ReporteCarga
          reporte={reporte}
          ocupado={ocupado}
          onConfirmar={() => void confirmar(reporte.carga.id)}
        />
      )}
    </section>
  );
}

import { useCallback, useState } from "react";
import { Mail, Plus } from "lucide-react";
import { toast } from "sonner";
import { borrarRegla, crearRegla, editarRegla, listarReglas } from "@/api/recordatorios";
import { BotonConfirmar } from "@/components/common/BotonConfirmar";
import { Modal } from "@/components/common/Modal";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useConsulta } from "@/hooks/use-consulta";
import { fechaLarga, rangoMora } from "@/lib/recordatorio";
import type { Regla } from "@/types/recordatorio";
import { ReglaFormulario } from "./ReglaFormulario";

export function Programacion({ copropiedadId }: { copropiedadId: number }) {
  const pedir = useCallback(
    (signal: AbortSignal) => listarReglas(copropiedadId, signal),
    [copropiedadId],
  );
  const { datos, error, recargar } = useConsulta(pedir);
  // null: cerrado; "nueva": sin regla todavía
  const [editando, setEditando] = useState<Regla | "nueva" | null>(null);

  const activar = async (regla: Regla, activa: boolean) => {
    try {
      await editarRegla(copropiedadId, regla.id, { activa });
      toast.success(activa ? "Regla activada" : "Regla pausada");
      recargar();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <section className="section-surface">
      <div className="toolbar flex-wrap">
        <h2>Reglas de envío mensual</h2>
        <Button variant="outline" onClick={() => setEditando("nueva")}>
          <Plus />
          Nueva regla
        </Button>
      </div>
      <p className="notice">
        De lunes a viernes de 7:00 a 19:00 y sábados de 8:00 a 15:00; nunca domingos ni festivos.
        Máximo un correo por persona al día. No se envía con una cartera de más de 35 días.
      </p>
      {error && <p className="empty-state">{error}</p>}
      {!datos && !error && <p className="empty-state">Cargando…</p>}
      {datos && !datos.length && <p className="empty-state">Todavía no hay reglas.</p>}
      {datos?.map((r) => (
        <div className="schedule-row flex-wrap" key={r.id}>
          <div className="activity-icon bg-panel">
            <Mail />
          </div>
          <div className="flex-1">
            <strong className="text-sm">{r.nombre}</strong>
            <p className="text-xs text-muted-foreground">
              Día {r.dia_envio_mes} de cada mes a las {r.hora_envio} ·{" "}
              {rangoMora(r.dias_mora_desde, r.dias_mora_hasta)}
            </p>
            <p className="text-xs">
              {r.proximo_envio ? `Próximo envío: ${fechaLarga(r.proximo_envio)}` : "Pausada"}
            </p>
          </div>
          <Switch
            aria-label={`Activar ${r.nombre}`}
            checked={r.activa}
            onCheckedChange={(activa) => activar(r, activa)}
          />
          <Button variant="ghost" size="sm" onClick={() => setEditando(r)}>
            Editar
          </Button>
          <BotonConfirmar
            texto="Borrar"
            onConfirmar={async () => {
              await borrarRegla(copropiedadId, r.id);
              toast.success("Regla borrada");
              recargar();
            }}
          />
        </div>
      ))}
      {editando && (
        <Modal
          title={editando === "nueva" ? "Nueva regla" : "Editar regla"}
          description="Se repite cada mes mientras esté activa"
          open
          onClose={() => setEditando(null)}
        >
          <ReglaFormulario
            inicial={editando === "nueva" ? undefined : editando}
            onGuardar={async (cambios) => {
              if (editando === "nueva") {
                await crearRegla(copropiedadId, { ...cambios, activa: true });
              } else {
                await editarRegla(copropiedadId, editando.id, cambios);
              }
              toast.success("Regla guardada");
              setEditando(null);
              recargar();
            }}
          />
        </Modal>
      )}
    </section>
  );
}

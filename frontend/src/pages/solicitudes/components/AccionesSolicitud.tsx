import { toast } from "sonner";
import { cerrar, marcarVista, responder } from "@/api/solicitudes";
import { BotonConfirmar } from "@/components/common/BotonConfirmar";
import { Button } from "@/components/ui/button";
import type { DetalleSolicitudAdmin } from "@/types/solicitud";
import { FormularioTexto } from "./FormularioTexto";

export function AccionesSolicitud({
  solicitud,
  onCambio,
}: {
  solicitud: DetalleSolicitudAdmin;
  onCambio: () => void;
}) {
  const { id, estado } = solicitud;

  const ver = async () => {
    try {
      await marcarVista(id);
      toast.success("Solicitud en gestión");
      onCambio();
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  if (estado === "CERRADA") return null;
  if (estado === "RADICADA")
    return (
      <div>
        <Button onClick={ver}>Marcar como vista</Button>
        <p className="text-xs text-muted-foreground mt-2">
          Pasa a «En gestión» y podrás responderla.
        </p>
      </div>
    );

  return (
    <>
      {estado === "EN_GESTION" && (
        <FormularioTexto
          etiqueta="Respuesta al residente (una sola, no se puede editar)"
          boton="Enviar respuesta"
          maximo={5000}
          onEnviar={async (texto) => {
            await responder(id, texto);
            toast.success("Respuesta registrada");
            onCambio();
          }}
        />
      )}
      <div>
        <BotonConfirmar
          texto="Cerrar solicitud"
          onConfirmar={async () => {
            await cerrar(id);
            toast.success("Solicitud cerrada");
            onCambio();
          }}
        />
      </div>
    </>
  );
}

import { useState } from "react";
import { toast } from "sonner";
import { confirmarAsistencia } from "@/api/asambleas";
import { Button } from "@/components/ui/button";
import { yaPaso } from "@/lib/asamblea";
import type { DetalleMiAsamblea } from "@/types/asamblea";

export function ConfirmarAsistencia({
  asamblea,
  onCambio,
}: {
  asamblea: DetalleMiAsamblea;
  onCambio: () => void;
}) {
  const [enviando, setEnviando] = useState(false);
  const cerrada = yaPaso(asamblea);

  const responder = async (unidadId: number, asistira: boolean) => {
    setEnviando(true);
    try {
      await confirmarAsistencia(asamblea.id, unidadId, asistira);
      toast.success("Respuesta registrada");
      onCambio();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section className="border-t pt-3">
      <h3 className="text-sm font-medium mb-2">{cerrada ? "Tu respuesta" : "¿Vas a asistir?"}</h3>
      {asamblea.mis_unidades.map((u) => (
        <div className="flex flex-wrap items-center gap-2 mb-2" key={u.id}>
          <span className="text-sm flex-1">Unidad {u.codigo}</span>
          {cerrada ? (
            <span className="text-sm text-muted-foreground">
              {u.respuesta ? (u.respuesta.asistira ? "Asistirá" : "No asistirá") : "Sin responder"}
            </span>
          ) : (
            [true, false].map((asistira) => (
              <Button
                key={String(asistira)}
                size="sm"
                variant={u.respuesta?.asistira === asistira ? "default" : "outline"}
                aria-pressed={u.respuesta?.asistira === asistira}
                disabled={enviando}
                onClick={() => responder(u.id, asistira)}
              >
                {asistira ? "Asistiré" : "No asistiré"}
              </Button>
            ))
          )}
        </div>
      ))}
    </section>
  );
}

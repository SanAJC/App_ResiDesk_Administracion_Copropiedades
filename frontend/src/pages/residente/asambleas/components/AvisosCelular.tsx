import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { toast } from "sonner";
import { llavePublica } from "@/api/notificaciones";
import { Button } from "@/components/ui/button";
import { activarAvisos, desactivarAvisos, estanActivos, soporte } from "@/lib/push";

type Estado = "cargando" | "oculto" | "instalar" | "sin_soporte" | "bloqueado" | "no" | "si";

const TEXTOS: Record<Exclude<Estado, "cargando" | "oculto">, string> = {
  no: "Recibe en este dispositivo las convocatorias, los cambios y un recordatorio un día antes.",
  si: "Este dispositivo recibe los avisos de asamblea.",
  instalar:
    "En iPhone, primero agrega ResiDesk a la pantalla de inicio: en Safari toca Compartir y luego «Agregar a inicio». Después ábrela desde el ícono y vuelve aquí (iOS 16.4 o superior).",
  bloqueado:
    "Los avisos están bloqueados. Permítelos en los ajustes del navegador o del celular para este sitio y vuelve a entrar.",
  sin_soporte: "Este navegador no permite avisos. Prueba con Chrome, Edge o Safari actualizado.",
};

export function AvisosCelular() {
  const [estado, setEstado] = useState<Estado>("cargando");
  const [llave, setLlave] = useState("");
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    const revisar = async (): Promise<Estado> => {
      const apoyo = soporte();
      if (apoyo !== "listo") return apoyo;
      if (Notification.permission === "denied") return "bloqueado";
      // Falla si el servidor no tiene llaves: entonces no se ofrece nada
      setLlave((await llavePublica()).llave);
      return (await estanActivos()) ? "si" : "no";
    };
    revisar()
      .then(setEstado)
      .catch(() => setEstado("oculto"));
  }, []);

  const cambiar = async () => {
    setOcupado(true);
    try {
      if (estado === "si") {
        await desactivarAvisos();
        setEstado("no");
        toast.success("Avisos desactivados");
        return;
      }
      // El permiso se pide de primero: iPhone solo lo admite justo después del toque
      const permiso = await Notification.requestPermission();
      if (permiso !== "granted") {
        if (permiso === "denied") setEstado("bloqueado");
        return;
      }
      await activarAvisos(llave);
      setEstado("si");
      toast.success("Avisos activados");
    } catch (error) {
      toast.error(`No se pudieron cambiar los avisos: ${(error as Error).message}`);
    } finally {
      setOcupado(false);
    }
  };

  if (estado === "cargando" || estado === "oculto") return null;

  return (
    <section className="resident-contact">
      <div>
        <Bell className="shrink-0" />
        <div>
          <h2>Avisos de asamblea</h2>
          <p>{TEXTOS[estado]}</p>
        </div>
      </div>
      {(estado === "no" || estado === "si") && (
        <Button variant="outline" onClick={cambiar} disabled={ocupado}>
          {estado === "si" ? "Desactivar" : "Activar avisos"}
        </Button>
      )}
    </section>
  );
}

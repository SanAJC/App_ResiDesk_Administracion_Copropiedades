import { toast } from "sonner";
import { useSesion } from "@/context/SesionContext";
import { desactivarAvisos } from "@/lib/push";

// Al quedar sin usuario, la ruta protegida lleva al acceso
export function useCerrarSesion() {
  const { salir } = useSesion();
  return () => {
    // Antes de salir, que este dispositivo deje de recibir avisos; si falla, igual se sale
    desactivarAvisos()
      .catch(() => {})
      .then(salir)
      .catch((error: Error) => toast.error(error.message));
  };
}

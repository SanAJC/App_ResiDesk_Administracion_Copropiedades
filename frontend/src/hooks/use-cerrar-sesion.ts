import { toast } from "sonner";
import { useSesion } from "@/context/SesionContext";

// Al quedar sin usuario, la ruta protegida lleva al acceso
export function useCerrarSesion() {
  const { salir } = useSesion();
  return () => {
    salir().catch((error: Error) => toast.error(error.message));
  };
}

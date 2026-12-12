import { useSyncExternalStore } from "react";
import { estaInstalada, instalar, puedeInstalar, suscribir } from "@/lib/install-prompt";

export function useInstallApp() {
  const disponible = useSyncExternalStore(suscribir, puedeInstalar);
  const instalada = useSyncExternalStore(suscribir, estaInstalada);
  return { disponible, instalada, instalar };
}

import { useCallback, useEffect } from "react";
import { verBandeja } from "@/api/solicitudes";
import { alCambiar } from "@/lib/solicitud";
import { useConsulta } from "./use-consulta";

/** Solicitudes que la administradora aún no responde (radicadas y en gestión). */
export function usePendientes(copropiedadId: number | undefined) {
  const pedir = useCallback(
    (signal: AbortSignal) => verBandeja({ copropiedadId }, signal),
    [copropiedadId],
  );
  const { datos, recargar } = useConsulta(pedir);
  useEffect(() => alCambiar(recargar), [recargar]);
  return datos ? datos.estados.RADICADA + datos.estados.EN_GESTION : 0;
}

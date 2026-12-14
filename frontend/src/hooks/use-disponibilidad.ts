import { useCallback } from "react";
import { verDisponibilidad } from "@/api/reservas";
import { useConsulta } from "./use-consulta";

/** Turnos de un mes completo (`AAAA-MM`). */
export function useDisponibilidad(zonaId: number, mes: string) {
  const [anio = 0, numero = 0] = mes.split("-").map(Number);
  const desde = `${mes}-01`;
  const hasta = `${mes}-${new Date(Date.UTC(anio, numero, 0)).getUTCDate()}`;
  const pedir = useCallback(
    (signal: AbortSignal) => verDisponibilidad(zonaId, desde, hasta, signal),
    [zonaId, desde, hasta],
  );
  const { datos, error } = useConsulta(pedir);
  // Mientras llega lo nuevo no se muestran los turnos de otra zona u otro mes
  const vigente = datos?.zona.id === zonaId && datos.dias[0]?.fecha === desde;

  return { dias: vigente ? datos.dias : null, error };
}

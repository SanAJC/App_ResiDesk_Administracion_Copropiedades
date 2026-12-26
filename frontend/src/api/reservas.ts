import type {
  Disponibilidad,
  FiltroReservas,
  PaginaReservas,
  Reserva,
  UnidadPropia,
  Zona,
} from "@/types/reserva";
import { api } from "./cliente";

function consulta(filtro: FiltroReservas) {
  const parametros = new URLSearchParams();
  for (const [clave, valor] of Object.entries(filtro)) {
    if (valor) parametros.set(clave, String(valor));
  }
  return parametros.size ? `?${parametros}` : "";
}

export const listarReservas = (
  copropiedadId: number,
  filtro: FiltroReservas,
  signal?: AbortSignal,
) => api<PaginaReservas>(`/copropiedad/${copropiedadId}/reservas${consulta(filtro)}`, { signal });

export const resolverReserva = (
  copropiedadId: number,
  id: number,
  accion: "aprobar" | "rechazar",
) => api<Reserva>(`/copropiedad/${copropiedadId}/reservas/${id}/${accion}`, { metodo: "POST" });

export const cancelarReserva = (id: number) =>
  api<Reserva>(`/reservas/${id}/cancelar`, { metodo: "POST" });

export const misReservas = (filtro: FiltroReservas, signal?: AbortSignal) =>
  api<PaginaReservas>(`/reservas/mias${consulta(filtro)}`, { signal });

export const misZonas = (signal?: AbortSignal) => api<Zona[]>("/reservas/mis-zonas", { signal });

export const misUnidades = (signal?: AbortSignal) =>
  api<UnidadPropia[]>("/reservas/mis-unidades", { signal });

export const reservar = (datos: { zona_comun_id: number; unidad_id: number; inicio: string }) =>
  api<Reserva>("/reservas", { metodo: "POST", cuerpo: datos });

export const verDisponibilidad = (
  zonaId: number,
  desde: string,
  hasta: string,
  signal?: AbortSignal,
) =>
  api<Disponibilidad>(`/reservas/zonas/${zonaId}/disponibilidad?desde=${desde}&hasta=${hasta}`, {
    signal,
  });

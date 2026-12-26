import type { EstadoReserva, PaginaReservas, Reserva } from "@/types/reserva";

export const ESTADOS_RESERVA: Record<EstadoReserva, string> = {
  PENDIENTE: "Pendiente",
  APROBADA: "Confirmada",
  RECHAZADA: "Rechazada",
  CANCELADA: "Cancelada",
  FINALIZADA: "Finalizada",
};

export const porVenir = (reserva: Reserva) => new Date(reserva.inicio).getTime() > Date.now();

export const sePuedeCancelar = (reserva: Reserva) =>
  (reserva.estado === "PENDIENTE" || reserva.estado === "APROBADA") && porVenir(reserva);

/** La aprobada más cercana: el backend ordena de la más lejana a la más próxima. */
export async function proximaAprobada(pedir: (pagina: number) => Promise<PaginaReservas>) {
  let pagina = await pedir(1);
  const ultima = Math.ceil(pagina.total / pagina.por_pagina);
  if (ultima > 1) pagina = await pedir(ultima);
  return pagina.reservas.at(-1) ?? null;
}

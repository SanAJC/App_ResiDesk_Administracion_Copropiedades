import { Prisma } from '../../../generated/prisma/client.js';
import { EstadoReserva } from '../../../generated/prisma/enums.js';

// FINALIZADA no se guarda: es una reserva aprobada cuyo turno ya terminó
export function estadoVisible<T extends { estado: EstadoReserva; fin: Date }>(reserva: T) {
  const finalizada = reserva.estado === EstadoReserva.APROBADA && reserva.fin < new Date();
  return finalizada ? EstadoReserva.FINALIZADA : reserva.estado;
}

export function filtroEstado(estado?: EstadoReserva): Prisma.reservaWhereInput {
  const ahora = new Date();
  if (estado === EstadoReserva.FINALIZADA) {
    return { estado: EstadoReserva.APROBADA, fin: { lt: ahora } };
  }
  if (estado === EstadoReserva.APROBADA) {
    return { estado, fin: { gte: ahora } };
  }
  return estado ? { estado } : {};
}

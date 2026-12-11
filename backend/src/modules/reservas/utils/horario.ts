import { horaATexto } from '../../recordatorios/utils/tiempo.js';

/** "08:30" → 510 minutos desde la medianoche. */
export function textoAMinutos(hora: string) {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
}

/** Las columnas `time` llegan de Prisma como fecha 1970; se devuelven como "HH:MM". */
export function respuestaHorario<T extends { hora_inicio: Date; hora_fin: Date }>(horario: T) {
  return {
    ...horario,
    hora_inicio: horaATexto(horario.hora_inicio),
    hora_fin: horaATexto(horario.hora_fin),
  };
}

export function aHora(hora: string) {
  return new Date(`1970-01-01T${hora}:00.000Z`);
}

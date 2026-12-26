import { festivos } from './festivos.js';

// Colombia no tiene horario de verano: siempre UTC-5
export const FRANJA_DESDE = 7 * 60;
export const FRANJA_HASTA = 19 * 60;

/** En qué minutos del día se puede cobrar (Ley 2300 de 2023); null si ese día no se puede. */
export function franjaDe(fecha: string) {
  const dia = new Date(`${fecha}T00:00:00Z`).getUTCDay();
  if (dia === 0 || festivos(Number(fecha.slice(0, 4))).has(fecha)) {
    return null;
  }
  // Sábado de 08:00 a 15:00
  return dia === 6 ? { desde: 8 * 60, hasta: 15 * 60 } : { desde: FRANJA_DESDE, hasta: FRANJA_HASTA };
}

/** Fecha y hora actuales en Colombia, con el inicio del día y del mes. */
export function enBogota(ahora = new Date()) {
  const partes = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Bogota',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(ahora)
      .map((parte) => [parte.type, parte.value]),
  );
  const fecha = `${partes.year}-${partes.month}-${partes.day}`;

  return {
    fecha,
    dia: Number(partes.day),
    minutos: Number(partes.hour) * 60 + Number(partes.minute),
    inicioDia: new Date(`${fecha}T00:00:00-05:00`),
    inicioMes: new Date(`${partes.year}-${partes.month}-01T00:00:00-05:00`),
  };
}

/** Las columnas `time` de Prisma llegan como fecha 1970 en UTC. */
export function horaAMinutos(hora: Date) {
  return hora.getUTCHours() * 60 + hora.getUTCMinutes();
}

export function horaATexto(hora: Date) {
  return hora.toISOString().slice(11, 16);
}

// Si el servidor estaba apagado el día que tocaba, la regla aún sale estos días después
export const DIAS_GRACIA = 3;

/** Cuándo cae una regla en el mes de `fecha` (AAAA-MM-DD), o `meses` después. */
export function ocurrencia(fecha: string, dia: number, hora: string, meses = 0) {
  const [anio, mes] = fecha.split('-').map(Number);
  const cae = new Date(Date.UTC(anio, mes - 1 + meses, dia)).toISOString().slice(0, 10);
  return new Date(`${cae}T${hora}:00-05:00`);
}

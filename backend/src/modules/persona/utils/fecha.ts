// El día de Colombia: en UTC ya es mañana desde las 7 p. m.
export function hoy() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(new Date());
}

export function aTexto(fecha: Date) {
  return fecha.toISOString().slice(0, 10);
}

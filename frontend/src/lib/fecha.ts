/** Fecha de hoy en Bogotá, como AAAA-MM-DD. */
export const hoyBogota = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota" }).format(new Date());

const enBogota = (iso: string, opciones: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("es-CO", { timeZone: "America/Bogota", ...opciones }).format(
    new Date(iso),
  );

export const diaDe = (iso: string) =>
  enBogota(iso, { day: "2-digit", month: "2-digit", year: "numeric" });

export const horaDe = (iso: string) =>
  enBogota(iso, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

export const turnoDe = ({ inicio, fin }: { inicio: string; fin: string }) =>
  `${diaDe(inicio)} · ${horaDe(inicio)} – ${horaDe(fin)}`;

/** Instante en hora de Bogotá como lo usa un campo datetime-local: AAAA-MM-DDTHH:MM. */
export const paraCampo = (instante = new Date().toISOString()) =>
  `${new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota" }).format(new Date(instante))}T${horaDe(instante)}`;

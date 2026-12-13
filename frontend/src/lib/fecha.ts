/** Fecha de hoy en Bogotá, como AAAA-MM-DD. */
export const hoyBogota = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota" }).format(new Date());

export const fechaCorta = (fecha: string) =>
  new Intl.DateTimeFormat("es-CO", { dateStyle: "medium", timeZone: "UTC" }).format(
    new Date(fecha),
  );

export function estadoSaldo(total: number, diasMora: number) {
  if (total < 0) return "Saldo a favor";
  if (total === 0) return "Al día";
  return diasMora > 0 ? "En mora" : "Por pagar";
}

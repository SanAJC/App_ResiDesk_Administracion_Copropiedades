export const money = (value: number) =>
  new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(value);
export function ordinaryAssemblyNoticeValid(sent: string, date: string) {
  return (Date.parse(`${date}T00:00:00Z`) - Date.parse(`${sent}T00:00:00Z`)) / 86400000 >= 15;
}

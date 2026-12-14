import type { EstadoEnvio } from "@/types/recordatorio";
import { paraCampo } from "./fecha";

export const ESTADOS_ENVIO: Record<EstadoEnvio, string> = {
  PENDIENTE: "Pendiente",
  ENVIADO: "Enviado",
  ENTREGADO: "Entregado",
  ABIERTO: "Abierto",
  REBOTADO: "Rebotado",
  FALLIDO: "Fallido",
  OMITIDO: "Omitido",
};

export const rangoMora = (desde: number, hasta: number | null) => {
  if (hasta !== null) return `De ${desde} a ${hasta} días de mora`;
  return desde === 0 ? "Todo el que tenga saldo" : `Desde ${desde} días de mora`;
};

/** AAAA-MM-DD del primer envío de una regla nueva o cambiada: nunca una fecha que ya pasó. */
export function primerEnvio(dia: number, hora: string, enviadaEsteMes: boolean) {
  const ahora = paraCampo();
  const [anio = 0, mes = 0] = ahora.split("-").map(Number);
  const cae = (meses: number) =>
    new Date(Date.UTC(anio, mes - 1 + meses, dia)).toISOString().slice(0, 10);
  const esteMes = cae(0);
  return !enviadaEsteMes && `${esteMes}T${hora}` > ahora ? esteMes : cae(1);
}

export const fechaLarga = (fecha: string) =>
  new Intl.DateTimeFormat("es-CO", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(`${fecha}T00:00:00Z`));

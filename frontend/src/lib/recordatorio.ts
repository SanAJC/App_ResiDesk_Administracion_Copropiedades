import type { EstadoEnvio } from "@/types/recordatorio";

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

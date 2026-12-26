import { api } from "./cliente";

export const llavePublica = (signal?: AbortSignal) =>
  api<{ llave: string }>("/notificaciones/llave-publica", { signal });

export const guardarSuscripcion = (suscripcion: PushSubscriptionJSON) =>
  api("/notificaciones/suscripcion", { metodo: "POST", cuerpo: suscripcion });

export const quitarSuscripcion = (endpoint: string) =>
  api("/notificaciones/suscripcion", { metodo: "DELETE", cuerpo: { endpoint } });

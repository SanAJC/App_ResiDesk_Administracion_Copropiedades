// Avisos push de este navegador
import { guardarSuscripcion, quitarSuscripcion } from "@/api/notificaciones";
import { estaInstalada } from "./install-prompt";

export type Soporte = "listo" | "instalar" | "sin_soporte";

export function soporte(): Soporte {
  const iphone =
    /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    // El iPad se presenta como Mac
    (/macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  // En iPhone solo hay avisos con la app agregada a la pantalla de inicio
  if (iphone && !estaInstalada()) return "instalar";
  const disponible =
    "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  return disponible ? "listo" : "sin_soporte";
}

async function suscripcionActual() {
  const registro = await navigator.serviceWorker.getRegistration();
  return (await registro?.pushManager.getSubscription()) ?? null;
}

/** Si ya estaba activado, la suscripción pasa a la cuenta que tiene la sesión abierta. */
export async function estanActivos() {
  if (Notification.permission !== "granted") return false;
  const suscripcion = await suscripcionActual();
  if (!suscripcion) return false;
  await guardarSuscripcion(suscripcion.toJSON());
  return true;
}

// La llave del servidor viene en base64 para URL y el navegador la pide en bytes
const aBytes = (llave: string) =>
  Uint8Array.from(atob(llave.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

export async function activarAvisos(llave: string) {
  await navigator.serviceWorker.register("/sw.js");
  const registro = await navigator.serviceWorker.ready;
  // Una suscripción anterior puede ser de otra llave: se crea de nuevo
  await (await registro.pushManager.getSubscription())?.unsubscribe();
  const suscripcion = await registro.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: aBytes(llave),
  });
  await guardarSuscripcion(suscripcion.toJSON());
}

export async function desactivarAvisos() {
  if (!("serviceWorker" in navigator)) return;
  const suscripcion = await suscripcionActual();
  if (!suscripcion) return;
  // Primero el navegador: aunque falle el servidor, este celular deja de recibirlos
  await suscripcion.unsubscribe();
  await quitarSuscripcion(suscripcion.endpoint);
}

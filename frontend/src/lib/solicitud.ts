import type { EstadoSolicitud, NombrePersona } from "@/types/solicitud";

export const ESTADOS_SOLICITUD: Record<EstadoSolicitud, string> = {
  RADICADA: "Radicada",
  EN_GESTION: "En gestión",
  RESPONDIDA: "Respondida",
  CERRADA: "Cerrada",
};

export const TIPOS_FOTO = ["image/png", "image/jpeg", "image/webp"];
export const MAX_FOTOS = 5;

export const fotoValida = (foto: File) =>
  TIPOS_FOTO.includes(foto.type) && foto.size <= 3 * 1024 * 1024;

export const nombreCompleto = (p: NombrePersona) => `${p.nombres} ${p.apellidos}`;

// La administradora cambió una solicitud: el contador del menú debe volver a pedirse
const CAMBIO = "solicitudes-cambiaron";

export const avisarCambio = () => window.dispatchEvent(new Event(CAMBIO));

export function alCambiar(oyente: () => void) {
  window.addEventListener(CAMBIO, oyente);
  return () => window.removeEventListener(CAMBIO, oyente);
}

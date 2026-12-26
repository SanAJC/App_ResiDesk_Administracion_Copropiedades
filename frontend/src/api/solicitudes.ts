import type {
  Adjunto,
  Bandeja,
  DetalleSolicitud,
  DetalleSolicitudAdmin,
  FiltroSolicitudes,
  InformeSolicitudes,
  Nota,
  PaginaSolicitudes,
  Solicitud,
  SolicitudDatos,
} from "@/types/solicitud";
import { api, descargar } from "./cliente";

function consulta(filtro: FiltroSolicitudes) {
  const parametros = new URLSearchParams();
  for (const [clave, valor] of Object.entries(filtro)) {
    if (valor) parametros.set(clave, String(valor));
  }
  return parametros.size ? `?${parametros}` : "";
}

export const misSolicitudes = (filtro: FiltroSolicitudes, signal?: AbortSignal) =>
  api<PaginaSolicitudes>(`/solicitudes/mias${consulta(filtro)}`, { signal });

export const verBandeja = (filtro: FiltroSolicitudes, signal?: AbortSignal) =>
  api<Bandeja>(`/solicitudes${consulta(filtro)}`, { signal });

export const verSolicitud = (id: number, signal?: AbortSignal) =>
  api<DetalleSolicitud>(`/solicitudes/${id}`, { signal });

/** La misma ruta: a la administradora le llega con contacto y notas. */
export const verSolicitudAdmin = (id: number, signal?: AbortSignal) =>
  api<DetalleSolicitudAdmin>(`/solicitudes/${id}`, { signal });

export const radicar = (datos: SolicitudDatos) =>
  api<Solicitud>("/solicitudes", { metodo: "POST", cuerpo: datos });

export const subirAdjunto = (id: number, foto: File) => {
  const cuerpo = new FormData();
  cuerpo.append("foto", foto);
  return api<Adjunto>(`/solicitudes/${id}/adjuntos`, { metodo: "POST", cuerpo });
};

export const verAdjunto = (id: number, adjuntoId: number) =>
  descargar(`/solicitudes/${id}/adjuntos/${adjuntoId}`);

export const marcarVista = (id: number) =>
  api<DetalleSolicitudAdmin>(`/solicitudes/${id}/vista`, { metodo: "POST" });

export const responder = (id: number, respuesta: string) =>
  api<DetalleSolicitudAdmin>(`/solicitudes/${id}/responder`, {
    metodo: "POST",
    cuerpo: { respuesta },
  });

export const cerrar = (id: number) =>
  api<DetalleSolicitudAdmin>(`/solicitudes/${id}/cerrar`, { metodo: "POST" });

export const agregarNota = (id: number, mensaje: string) =>
  api<Nota>(`/solicitudes/${id}/notas`, { metodo: "POST", cuerpo: { mensaje } });

export const verInforme = (copropiedadId: number, mes: string, signal?: AbortSignal) =>
  api<InformeSolicitudes>(`/copropiedad/${copropiedadId}/solicitudes/informe?mes=${mes}`, {
    signal,
  });

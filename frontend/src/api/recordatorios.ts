import type {
  DetalleLote,
  EnvioDatos,
  PaginaLotes,
  Regla,
  ReglaDatos,
  ResultadoEnvio,
  ResumenEnvios,
  VistaPreviaEnvio,
} from "@/types/recordatorio";
import { api } from "./cliente";

const ruta = (copropiedadId: number) => `/copropiedad/${copropiedadId}/recordatorios`;

export const listarReglas = (copropiedadId: number, signal?: AbortSignal) =>
  api<Regla[]>(`${ruta(copropiedadId)}/reglas`, { signal });

export const crearRegla = (copropiedadId: number, datos: ReglaDatos) =>
  api<Regla>(`${ruta(copropiedadId)}/reglas`, { metodo: "POST", cuerpo: datos });

export const editarRegla = (copropiedadId: number, id: number, datos: Partial<ReglaDatos>) =>
  api<Regla>(`${ruta(copropiedadId)}/reglas/${id}`, { metodo: "PATCH", cuerpo: datos });

export const borrarRegla = (copropiedadId: number, id: number) =>
  api(`${ruta(copropiedadId)}/reglas/${id}`, { metodo: "DELETE" });

export const enviarRecordatorios = (copropiedadId: number, datos: EnvioDatos) =>
  api<ResultadoEnvio>(`${ruta(copropiedadId)}/envios`, { metodo: "POST", cuerpo: datos });

export function vistaPreviaEnvio(copropiedadId: number, filtro: EnvioDatos) {
  const consulta = new URLSearchParams({ dias_mora_desde: String(filtro.dias_mora_desde) });
  if (filtro.dias_mora_hasta !== null) {
    consulta.set("dias_mora_hasta", String(filtro.dias_mora_hasta));
  }
  if (filtro.prefijo) {
    consulta.set("prefijo", filtro.prefijo);
  }
  return api<VistaPreviaEnvio>(`${ruta(copropiedadId)}/envios/vista-previa?${consulta}`);
}

export const listarEnvios = (copropiedadId: number, pagina: number, signal?: AbortSignal) =>
  api<PaginaLotes>(`${ruta(copropiedadId)}/envios?pagina=${pagina}`, { signal });

export const verEnvio = (copropiedadId: number, id: number, pagina: number, signal?: AbortSignal) =>
  api<DetalleLote>(`${ruta(copropiedadId)}/envios/${id}?pagina=${pagina}`, { signal });

export const verResumen = (copropiedadId: number, signal?: AbortSignal) =>
  api<ResumenEnvios>(`/recordatorios/resumen?copropiedadId=${copropiedadId}`, { signal });

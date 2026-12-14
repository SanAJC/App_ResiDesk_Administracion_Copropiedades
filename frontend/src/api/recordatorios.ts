import type {
  DetalleLote,
  EnvioDatos,
  PaginaLotes,
  Regla,
  ReglaDatos,
  ResultadoEnvio,
  ResumenEnvios,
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

export const listarEnvios = (copropiedadId: number, pagina: number, signal?: AbortSignal) =>
  api<PaginaLotes>(`${ruta(copropiedadId)}/envios?pagina=${pagina}`, { signal });

export const verEnvio = (copropiedadId: number, id: number, pagina: number, signal?: AbortSignal) =>
  api<DetalleLote>(`${ruta(copropiedadId)}/envios/${id}?pagina=${pagina}`, { signal });

export const verResumen = (copropiedadId: number, signal?: AbortSignal) =>
  api<ResumenEnvios>(`/recordatorios/resumen?copropiedadId=${copropiedadId}`, { signal });

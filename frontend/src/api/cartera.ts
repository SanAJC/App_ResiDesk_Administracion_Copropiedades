import type { Carga, DetalleCartera, EstadoCartera, MiCuenta, Reporte } from "@/types/cartera";
import { api, descargar } from "./cliente";

const ruta = (copropiedadId: number) => `/copropiedad/${copropiedadId}/cartera`;

export const descargarPlantilla = (copropiedadId: number) =>
  descargar(`${ruta(copropiedadId)}/plantilla`);

export const verEstado = (copropiedadId: number, signal?: AbortSignal) =>
  api<EstadoCartera>(ruta(copropiedadId), { signal });

export const verDetalle = (copropiedadId: number, unidadId: number, signal?: AbortSignal) =>
  api<DetalleCartera>(`${ruta(copropiedadId)}/unidades/${unidadId}`, { signal });

export const listarCargas = (copropiedadId: number, signal?: AbortSignal) =>
  api<Carga[]>(`${ruta(copropiedadId)}/cargas`, { signal });

export const verCarga = (copropiedadId: number, id: number, signal?: AbortSignal) =>
  api<Reporte>(`${ruta(copropiedadId)}/cargas/${id}`, { signal });

export const subirCartera = (copropiedadId: number, archivo: File) => {
  const cuerpo = new FormData();
  cuerpo.append("archivo", archivo);
  return api<Reporte>(`${ruta(copropiedadId)}/cargas`, { metodo: "POST", cuerpo });
};

export const confirmarCarga = (copropiedadId: number, id: number) =>
  api<Reporte>(`${ruta(copropiedadId)}/cargas/${id}/confirmar`, { metodo: "POST" });

export const verMiCartera = (signal?: AbortSignal) => api<MiCuenta[]>("/mi-cartera", { signal });

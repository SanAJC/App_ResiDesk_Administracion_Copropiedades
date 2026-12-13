import type { Unidad, UnidadDatos } from "@/types/unidad";
import { api } from "./cliente";

const ruta = (copropiedadId: number) => `/copropiedad/${copropiedadId}/unidad`;

export const listarUnidades = (copropiedadId: number, signal?: AbortSignal) =>
  api<Unidad[]>(ruta(copropiedadId), { signal });

export const crearUnidad = (copropiedadId: number, datos: UnidadDatos) =>
  api<Unidad>(ruta(copropiedadId), { metodo: "POST", cuerpo: datos });

export const actualizarUnidad = (copropiedadId: number, id: number, datos: UnidadDatos) =>
  api<Unidad>(`${ruta(copropiedadId)}/${id}`, { metodo: "PATCH", cuerpo: datos });

export const borrarUnidad = (copropiedadId: number, id: number) =>
  api(`${ruta(copropiedadId)}/${id}`, { metodo: "DELETE" });

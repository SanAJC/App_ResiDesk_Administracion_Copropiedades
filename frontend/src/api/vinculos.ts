import type { Vinculo } from "@/types/persona";
import { api } from "./cliente";

const ruta = (copropiedadId: number, unidadId: number) =>
  `/copropiedad/${copropiedadId}/unidad/${unidadId}/persona`;

export const listarVinculos = (copropiedadId: number, unidadId: number, signal?: AbortSignal) =>
  api<Vinculo[]>(ruta(copropiedadId, unidadId), { signal });

export const vincular = (
  copropiedadId: number,
  unidadId: number,
  datos: { persona_id: number; tipo_vinculo_id: number; es_principal: boolean },
) => api<Vinculo>(ruta(copropiedadId, unidadId), { metodo: "POST", cuerpo: datos });

export const actualizarVinculo = (
  copropiedadId: number,
  unidadId: number,
  id: number,
  datos: { es_principal?: boolean; fecha_fin?: string },
) => api<Vinculo>(`${ruta(copropiedadId, unidadId)}/${id}`, { metodo: "PATCH", cuerpo: datos });

export const quitarVinculo = (copropiedadId: number, unidadId: number, id: number) =>
  api(`${ruta(copropiedadId, unidadId)}/${id}`, { metodo: "DELETE" });

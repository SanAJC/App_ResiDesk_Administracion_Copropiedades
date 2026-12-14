import type {
  Bloqueo,
  BloqueoDatos,
  Horario,
  HorarioDatos,
  Zona,
  ZonaDatos,
} from "@/types/reserva";
import { api } from "./cliente";

const ruta = (copropiedadId: number) => `/copropiedad/${copropiedadId}/reservas/zonas`;
const deZona = (zona: Zona) => `${ruta(zona.copropiedad_id)}/${zona.id}`;

export const listarZonas = (copropiedadId: number, signal?: AbortSignal) =>
  api<Zona[]>(ruta(copropiedadId), { signal });

export const crearZona = (copropiedadId: number, datos: ZonaDatos) =>
  api<Zona>(ruta(copropiedadId), { metodo: "POST", cuerpo: datos });

export const actualizarZona = (zona: Zona, datos: ZonaDatos) =>
  api<Zona>(deZona(zona), { metodo: "PATCH", cuerpo: datos });

export const borrarZona = (zona: Zona) => api(deZona(zona), { metodo: "DELETE" });

export const subirFoto = (zona: Zona, foto: File) => {
  const cuerpo = new FormData();
  cuerpo.append("foto", foto);
  return api<Zona>(`${deZona(zona)}/foto`, { metodo: "POST", cuerpo });
};

export const crearHorario = (zona: Zona, datos: HorarioDatos) =>
  api<Horario>(`${deZona(zona)}/horarios`, { metodo: "POST", cuerpo: datos });

export const borrarHorario = (zona: Zona, id: number) =>
  api(`${deZona(zona)}/horarios/${id}`, { metodo: "DELETE" });

export const listarBloqueos = (zona: Zona, signal?: AbortSignal) =>
  api<Bloqueo[]>(`${deZona(zona)}/bloqueos`, { signal });

export const crearBloqueo = (zona: Zona, datos: BloqueoDatos) =>
  api<Bloqueo>(`${deZona(zona)}/bloqueos`, { metodo: "POST", cuerpo: datos });

export const borrarBloqueo = (zona: Zona, id: number) =>
  api(`${deZona(zona)}/bloqueos/${id}`, { metodo: "DELETE" });

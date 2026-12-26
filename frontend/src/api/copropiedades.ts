import type { Copropiedad, CopropiedadDatos } from "@/types/copropiedad";
import { api } from "./cliente";

export const listarCopropiedades = (signal?: AbortSignal) =>
  api<Copropiedad[]>("/copropiedad", { signal });

export const crearCopropiedad = (datos: CopropiedadDatos) =>
  api<Copropiedad>("/copropiedad", { metodo: "POST", cuerpo: datos });

export const actualizarCopropiedad = (id: number, datos: CopropiedadDatos) =>
  api<Copropiedad>(`/copropiedad/${id}`, { metodo: "PATCH", cuerpo: datos });

export const subirLogo = (id: number, logo: File) => {
  const cuerpo = new FormData();
  cuerpo.append("logo", logo);
  return api<Copropiedad>(`/copropiedad/${id}/logo`, { metodo: "POST", cuerpo });
};

export const cambiarCodigo = (id: number) =>
  api<Copropiedad>(`/copropiedad/${id}/codigo`, { metodo: "POST" });

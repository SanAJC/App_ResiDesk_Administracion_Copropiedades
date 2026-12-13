import type { PaginaPersonas, Persona, PersonaDatos } from "@/types/persona";
import { api } from "./cliente";

export const buscarPersonas = (buscar: string, pagina: number, signal?: AbortSignal) => {
  const filtro = new URLSearchParams({ pagina: String(pagina) });
  if (buscar) filtro.set("buscar", buscar);
  return api<PaginaPersonas>(`/persona?${filtro}`, { signal });
};

export const crearPersona = (datos: PersonaDatos) =>
  api<Persona>("/persona", { metodo: "POST", cuerpo: datos });

export const actualizarPersona = (id: number, datos: PersonaDatos) =>
  api<Persona>(`/persona/${id}`, { metodo: "PATCH", cuerpo: datos });

export const borrarPersona = (id: number) => api(`/persona/${id}`, { metodo: "DELETE" });

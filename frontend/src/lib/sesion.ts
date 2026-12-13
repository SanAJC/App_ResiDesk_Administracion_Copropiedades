import type { Rol, Usuario } from "@/types/auth";

/** Portal de cada rol. El auxiliar todavía no tiene. */
export function inicioPorRol(rol: Rol) {
  if (rol === "ADMINISTRADOR") return "/panel";
  if (rol === "RESIDENTE") return "/residente";
  return null;
}

export const nombreDe = (usuario: Usuario | null) => usuario?.nombre ?? usuario?.email ?? "";

export function iniciales(nombre: string) {
  const palabras = nombre.trim().split(/\s+/).slice(0, 2);
  return palabras.map((palabra) => palabra.charAt(0).toUpperCase()).join("");
}

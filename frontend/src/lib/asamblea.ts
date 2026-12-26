import type { Asamblea, PaginaAsambleas } from "@/types/asamblea";

export const TIPOS_ASAMBLEA = { "1": "Ordinaria", "2": "Extraordinaria" };
export const MODALIDADES = { "1": "Presencial", "2": "Virtual", "3": "Mixta" };

export const nombreAsamblea = (a: Asamblea) => `Asamblea ${a.tipo_asamblea.nombre.toLowerCase()}`;

export const yaPaso = (a: Asamblea) => new Date(a.fecha_hora) <= new Date();

// Solo se enlaza una dirección web: el campo acepta cualquier texto
export const esEnlaceWeb = (enlace: string) => /^https?:\/\//i.test(enlace);

/** La más cercana por venir: el backend ordena de la más lejana a la más próxima. */
export async function proximaAsamblea<T extends Asamblea>(
  pedir: (pagina: number) => Promise<PaginaAsambleas<T>>,
) {
  let pagina = await pedir(1);
  const paginas = Math.ceil(pagina.total / pagina.por_pagina);
  if (paginas > 1) pagina = await pedir(paginas);
  return pagina.asambleas.at(-1);
}

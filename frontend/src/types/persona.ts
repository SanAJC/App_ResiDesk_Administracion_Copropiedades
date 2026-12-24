export type PersonaDatos = {
  tipo_documento_id: number;
  // Puede faltar: la persona lo completa al activar su cuenta
  numero_documento: string | null;
  nombres: string;
  apellidos: string;
  correo: string | null;
  telefono: string | null;
};

export type Persona = PersonaDatos & {
  id: number;
  tipo_documento: { codigo: string };
};

export type PaginaPersonas = {
  datos: Persona[];
  total: number;
  pagina: number;
  por_pagina: number;
};

export type Vinculo = {
  id: number;
  persona_id: number;
  tipo_vinculo_id: number;
  es_principal: boolean;
  fecha_inicio: string;
  fecha_fin: string | null;
  persona: Omit<Persona, "id" | "tipo_documento_id">;
  tipo_vinculo: { nombre: string };
};

export type ResidenteSinUnidad = Pick<
  Persona,
  "id" | "nombres" | "apellidos" | "numero_documento" | "correo" | "telefono" | "tipo_documento"
>;

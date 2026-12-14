import type { Opcion } from "./catalogo";

export type Asamblea = {
  id: number;
  fecha_hora: string;
  lugar: string | null;
  enlace_virtual: string | null;
  tipo_asamblea: Opcion;
  modalidad_asamblea: Opcion;
};

export type DocumentoAsamblea = { id: number; nombre: string };

export type AsambleaEnLista = Asamblea & {
  puntos: number;
  documentos: number;
  respuestas: number;
};

export type PaginaAsambleas<T> = {
  total: number;
  pagina: number;
  por_pagina: number;
  asambleas: T[];
};

export type DetalleAsamblea = Asamblea & {
  copropiedad_id: number;
  punto_orden_dia: { orden: number; descripcion: string }[];
  documento_asamblea: DocumentoAsamblea[];
  resumen: { unidades: number; asistiran: number; no_asistiran: number; sin_responder: number };
  confirmaciones: { unidad: string; asistira: boolean; respondido_en: string }[];
};

export type AsambleaDatos = {
  tipo_asamblea_id: number;
  modalidad_asamblea_id: number;
  /** Hora de Bogotá, AAAA-MM-DDTHH:MM. Al editar solo se envía si cambia. */
  fecha_hora?: string;
  lugar: string | null;
  enlace_virtual: string | null;
  orden_dia: string[];
};

type Copropiedad = { copropiedad: { id: number; nombre: string } };

export type MiAsamblea = Asamblea &
  Copropiedad & { mis_respuestas: { unidad_id: number; asistira: boolean }[] };

export type DetalleMiAsamblea = Asamblea &
  Copropiedad & {
    punto_orden_dia: { orden: number; descripcion: string }[];
    documento_asamblea: DocumentoAsamblea[];
    mis_unidades: { id: number; codigo: string; respuesta: { asistira: boolean } | null }[];
  };

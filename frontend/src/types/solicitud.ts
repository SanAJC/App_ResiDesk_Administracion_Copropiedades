import type { Opcion } from "./catalogo";

export type EstadoSolicitud = "RADICADA" | "EN_GESTION" | "RESPONDIDA" | "CERRADA";

export type NombrePersona = { nombres: string; apellidos: string };

export type Solicitud = {
  id: number;
  radicado: string;
  estado: EstadoSolicitud;
  asunto: string;
  creado_en: string;
  vista_en: string | null;
  respondido_en: string | null;
  cerrado_en: string | null;
  categoria: Opcion;
  unidad: { id: number; codigo: string; copropiedad: { id: number; nombre: string } };
  fotos: number;
  /** Solo en la bandeja de la administradora. */
  persona?: NombrePersona;
};

export type Adjunto = { id: number; nombre_archivo: string; tipo_mime: string };

export type DetalleSolicitud = Solicitud & {
  descripcion: string;
  respuesta: string | null;
  adjuntos: Adjunto[];
};

export type Nota = {
  id: number;
  mensaje: string;
  creado_en: string;
  autor: NombrePersona | null;
};

export type DetalleSolicitudAdmin = DetalleSolicitud & {
  persona: NombrePersona & { correo: string | null; telefono: string | null };
  atendida_por: NombrePersona | null;
  notas: Nota[];
};

export type FiltroSolicitudes = {
  pagina?: number | undefined;
  estado?: EstadoSolicitud | undefined;
  categoriaId?: number | undefined;
  copropiedadId?: number | undefined;
};

export type PaginaSolicitudes = {
  total: number;
  pagina: number;
  por_pagina: number;
  solicitudes: Solicitud[];
};

export type Bandeja = PaginaSolicitudes & { estados: Record<EstadoSolicitud, number> };

export type SolicitudDatos = {
  unidad_id: number;
  categoria_solicitud_id: number;
  asunto: string;
  descripcion: string;
};

export type InformeSolicitudes = {
  mes: string;
  copropiedad: { id: number; nombre: string; nit: string; logo_url: string | null };
  resumen: {
    recibidas: number;
    cerradas: number;
    abiertas: number;
    promedio_horas_cierre: number | null;
  };
  por_categoria: Record<string, number>;
  por_estado: Record<EstadoSolicitud, number>;
  solicitudes: {
    radicado: string;
    creado_en: string;
    estado: EstadoSolicitud;
    cerrado_en: string | null;
    unidad: string;
    categoria: string;
  }[];
};

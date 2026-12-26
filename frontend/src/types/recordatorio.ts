export type EstadoEnvio =
  "PENDIENTE" | "ENVIADO" | "ENTREGADO" | "ABIERTO" | "REBOTADO" | "FALLIDO" | "OMITIDO";

export type ReglaDatos = {
  nombre: string;
  dias_mora_desde: number;
  dias_mora_hasta: number | null;
  dia_envio_mes: number;
  /** HH:MM, hora de Bogotá. */
  hora_envio: string;
  activa: boolean;
};

export type Regla = ReglaDatos & {
  id: number;
  enviada_este_mes: boolean;
  /** AAAA-MM-DD; null si está pausada. */
  proximo_envio: string | null;
};

export type EnvioDatos = {
  dias_mora_desde: number;
  dias_mora_hasta: number | null;
  prefijo?: string;
  /** Solo estas unidades; sin esto, todas las que cumplen el filtro. */
  unidad_ids?: number[];
};

/** Una unidad en mora con su propietario principal; nombre y correo null si no los tiene. */
export type UnidadEnMora = {
  unidad_id: number;
  codigo: string;
  persona_id: number | null;
  nombre: string | null;
  correo: string | null;
  total: number;
  dias_mora: number;
};

export type VistaPreviaEnvio = {
  /** AAAA-MM-DD de la cartera que se usaría. */
  fecha_corte: string;
  unidades: UnidadEnMora[];
};

export type ResultadoEnvio = {
  lote_id: number;
  destinatarios: number;
  sin_correo: string[];
  sin_propietario: string[];
};

export type ConteoEnvios = Record<EstadoEnvio, number>;

export type Lote = {
  id: number;
  programado_para: string;
  regla_recordatorio: { nombre: string } | null;
  estados: ConteoEnvios;
};

export type PaginaLotes = { total: number; pagina: number; por_pagina: number; lotes: Lote[] };

export type CorreoEnviado = {
  id: number;
  estado: EstadoEnvio;
  correo_destino: string;
  enviado_en: string | null;
  abierto_en: string | null;
  error: string | null;
  persona: { nombres: string; apellidos: string };
};

export type DetalleLote = Lote & {
  total: number;
  pagina: number;
  por_pagina: number;
  correos: CorreoEnviado[];
};

export type ResumenEnvios = {
  enviados_hoy: number;
  limite_diario: number;
  enviados_mes: number;
  limite_mensual: number;
  pendientes: number;
  dias_estimados: number;
  estados: ConteoEnvios;
};

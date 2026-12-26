export type Horario = {
  id: number;
  // 1 = lunes ... 7 = domingo
  dia_semana: number;
  hora_inicio: string;
  hora_fin: string;
  duracion_turno_min: number;
};

export type HorarioDatos = Omit<Horario, "id">;

export type ZonaDatos = {
  nombre: string;
  descripcion: string | null;
  capacidad: number | null;
  valor_reserva: number;
  valor_deposito: number;
  anticipacion_min_horas: number;
  max_reservas_mes: number | null;
  requiere_aprobacion: boolean;
  bloquea_morosos: boolean;
  activa: boolean;
};

export type Zona = ZonaDatos & {
  id: number;
  copropiedad_id: number;
  foto_url: string | null;
  horarios: Horario[];
};

export type BloqueoDatos = { inicio: string; fin: string; motivo: string };

export type Bloqueo = BloqueoDatos & { id: number };

export type Turno = {
  inicio: string;
  hora_inicio: string;
  hora_fin: string;
  estado: "DISPONIBLE" | "OCUPADO" | "BLOQUEADO" | "NO_DISPONIBLE";
};

export type Disponibilidad = {
  zona: { id: number; nombre: string; activa: boolean };
  dias: { fecha: string; dia_semana: number; turnos: Turno[] }[];
};

export type EstadoReserva = "PENDIENTE" | "APROBADA" | "RECHAZADA" | "CANCELADA" | "FINALIZADA";

export type Reserva = {
  id: number;
  estado: EstadoReserva;
  inicio: string;
  fin: string;
  valor_reserva: number;
  valor_deposito: number;
  observacion: string | null;
  zona_comun: { id: number; nombre: string };
  unidad: { id: number; codigo: string };
  persona: { nombres: string; apellidos: string } | null;
};

export type PaginaReservas = {
  total: number;
  pagina: number;
  por_pagina: number;
  reservas: Reserva[];
};

export type FiltroReservas = {
  estado?: EstadoReserva | undefined;
  zonaId?: number | undefined;
  pagina?: number | undefined;
};

export type UnidadPropia = {
  id: number;
  codigo: string;
  copropiedad_id: number;
  copropiedad: string;
};

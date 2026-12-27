import type { EstadoReserva } from "./reserva";

export type CarteraPanel = {
  saldo_mora: number;
  unidades_en_mora: number;
  porcentaje_en_mora: number | null;
  /** AAAA-MM-DD: el corte más antiguo entre las copropiedades. */
  fecha_corte: string | null;
  desactualizadas: number;
  sin_cartera: number;
  tramos: { nombre: string; valor: number; unidades: number }[];
  /** Un punto por mes con carga (AAAA-MM). */
  evolucion: { mes: string; valor: number; copropiedades: number }[];
};

export type ReservaProxima = {
  id: number;
  inicio: string;
  fin: string;
  estado: EstadoReserva;
  zona: string;
  unidad: string;
  copropiedad: string;
};

export type AsambleaProxima = {
  id: number;
  fecha_hora: string;
  tipo: string;
  copropiedad: string;
  unidades: number;
  asistiran: number;
  no_asistiran: number;
};

export type Panel = {
  copropiedades: number;
  unidades: number;
  unidades_con_correo: number;
  porcentaje_con_correo: number | null;
  cartera: CarteraPanel;
  reservas: { aprobadas_semana: number; pendientes: number; proximas: ReservaProxima[] };
  solicitudes: { abiertas: number; sin_ver: number; porcentaje_cerradas_mes: number | null };
  asamblea: AsambleaProxima | null;
};

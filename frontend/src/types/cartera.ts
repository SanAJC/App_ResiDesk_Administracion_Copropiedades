export type ConceptoSaldo = {
  concepto: string;
  valor: number;
  dias_mora: number;
};

type Corte = {
  fecha_corte: string | null;
  desactualizada: boolean;
};

export type SaldoUnidad = {
  unidad_id: number;
  codigo: string;
  contacto: { nombre: string; documento: string | null } | null;
  total: number;
  dias_mora: number;
};

export type EstadoCartera = Corte & { unidades: SaldoUnidad[] };

export type DetalleCartera = Corte & { conceptos: ConceptoSaldo[] };

export type MiCuenta = Corte & {
  unidad_id: number;
  codigo: string;
  copropiedad: string;
  total: number;
  dias_mora: number;
  conceptos: ConceptoSaldo[];
};

export type Carga = {
  id: number;
  archivo_nombre: string;
  fecha_corte: string;
  creado_en: string;
  estado: "procesando" | "completada" | "con_errores" | "fallida";
  filas_total: number;
  usuario?: { correo_login: string };
};

export type ErrorFila = { fila: number; columna: string | null; mensaje: string };

export type Reporte = {
  carga: Carga;
  errores: ErrorFila[];
  // Solo las cargas pendientes o recién confirmadas traen el resto
  resumen?: {
    filas_validas: number;
    filas_con_error: number;
    unidades: number;
    unidades_nuevas: number;
    propietarios_nuevos: number;
    propietarios_vinculados: number;
    total_valor: number;
  };
  vista_previa?: (ConceptoSaldo & { fila: number; codigo_unidad: string })[];
  advertencias?: { fila: number; mensaje: string }[];
};

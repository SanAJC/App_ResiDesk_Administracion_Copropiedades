// Encabezados de la plantilla de cartera
export enum ColumnaCartera {
  CODIGO_UNIDAD = 'codigo_unidad',
  DOCUMENTO = 'documento_propietario',
  CONCEPTO = 'concepto',
  VALOR = 'valor_adeudado',
  DIAS_MORA = 'dias_mora',
  FECHA_CORTE = 'fecha_corte',
}

export const COLUMNAS_CARTERA = Object.values(ColumnaCartera);

export const MAX_FILAS = 5000;
export const MAX_ARCHIVO = 5 * 1024 * 1024;
// Tope de errores y advertencias que se guardan y se devuelven
export const MAX_REPORTE = 500;
export const FILAS_VISTA_PREVIA = 20;

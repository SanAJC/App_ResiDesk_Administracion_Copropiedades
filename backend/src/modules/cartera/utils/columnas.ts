// Encabezados de la plantilla de cartera, ya normalizados (UNIDAD, VALOR EN MORA…)
export enum ColumnaCartera {
  CODIGO_UNIDAD = 'unidad',
  TIPO_DOCUMENTO = 'tipo_de_documento',
  DOCUMENTO = 'cedula',
  NOMBRES = 'nombres',
  APELLIDOS = 'apellidos',
  CELULAR = 'celular',
  CORREO = 'correo',
  VALOR = 'valor_en_mora',
  DIAS_MORA = 'dias_de_mora',
}

// Datos del encabezado, encima de la tabla
export const ETIQUETA_NIT = 'NIT';
export const ETIQUETA_FECHA = 'FECHA DE CORTE';

// La plantilla no maneja concepto: todo saldo se guarda con este
export const CONCEPTO_CARTERA = 'Cuota de administración';
// Una deuda sin días de mora (o en 0) cuenta como de 30
export const DIAS_POR_DEFECTO = 30;

export const COLUMNAS_CARTERA = Object.values(ColumnaCartera);

export const MAX_FILAS = 5000;
export const MAX_ARCHIVO = 5 * 1024 * 1024;
// Tope de errores y advertencias que se guardan y se devuelven
export const MAX_REPORTE = 500;
export const FILAS_VISTA_PREVIA = 20;

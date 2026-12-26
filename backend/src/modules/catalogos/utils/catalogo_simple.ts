/** Catálogos que solo tienen nombre. El valor es el segmento de la ruta. */
export enum CatalogoSimple {
  DEPARTAMENTO = 'departamento',
  TIPO_UNIDAD = 'tipo-unidad',
  TIPO_VINCULO = 'tipo-vinculo',
  CONCEPTO_COBRO = 'concepto-cobro',
  CATEGORIA_SOLICITUD = 'categoria-solicitud',
}

export const CATALOGOS_SIMPLES = {
  [CatalogoSimple.DEPARTAMENTO]: { modelo: 'departamento', maxNombre: 60, soloLectura: false },
  [CatalogoSimple.TIPO_UNIDAD]: { modelo: 'tipo_unidad', maxNombre: 40, soloLectura: false },
  // La carga de Excel y los cobros dependen de "Propietario"
  [CatalogoSimple.TIPO_VINCULO]: { modelo: 'tipo_vinculo', maxNombre: 30, soloLectura: true },
  [CatalogoSimple.CONCEPTO_COBRO]: { modelo: 'concepto_cobro', maxNombre: 60, soloLectura: false },
  [CatalogoSimple.CATEGORIA_SOLICITUD]: { modelo: 'categoria_solicitud', maxNombre: 60, soloLectura: false },
} as const;

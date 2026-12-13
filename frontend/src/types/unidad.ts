export type UnidadDatos = {
  tipo_unidad_id: number;
  codigo: string;
  coeficiente: number;
  area_m2: number | null;
};

export type Unidad = UnidadDatos & {
  id: number;
  copropiedad_id: number;
  tipo_unidad: { nombre: string };
};

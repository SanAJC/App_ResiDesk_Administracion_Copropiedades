export type Copropiedad = {
  id: number;
  nit: string;
  nombre: string;
  direccion: string;
  ciudad_id: number;
  telefono: string | null;
  correo: string | null;
  logo_url: string | null;
  codigo_registro: string;
  activa: boolean;
  numero_unidades: number;
  ciudad: { nombre: string; departamento: { nombre: string } };
};

export type CopropiedadDatos = {
  nit: string;
  nombre: string;
  direccion: string;
  ciudad_id: number;
  telefono: string | null;
  correo: string | null;
  activa?: boolean | undefined;
};

export type Ciudad = {
  id: number;
  nombre: string;
  departamento_id: number;
};

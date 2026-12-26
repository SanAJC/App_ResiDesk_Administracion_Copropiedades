export type Rol = "ADMINISTRADOR" | "AUXILIAR" | "RESIDENTE";

export type Usuario = {
  id: number;
  email: string;
  nombre: string | null;
  rol: Rol;
};

export type RespuestaUsuario = {
  user: Usuario;
};

export type LoginDatos = {
  email: string;
  password: string;
};

export type RegistroDatos = LoginDatos & {
  tipo_documento_id: number;
  numero_documento: string;
  nombres: string;
  apellidos: string;
  telefono?: string | undefined;
  codigo_copropiedad: string;
  autoriza_datos: boolean;
};

export type TipoDocumento = {
  id: number;
  codigo: string;
  nombre: string;
};

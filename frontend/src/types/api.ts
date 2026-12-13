/** Forma de los errores que devuelve el backend. */
export type RespuestaError = {
  statusCode: number;
  message: string | string[];
};

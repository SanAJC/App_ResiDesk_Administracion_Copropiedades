/** Convierte el texto recibido a fecha. Sin zona horaria se toma la de Bogotá (UTC-5, sin horario de verano). */
export function aFechaBogota(texto: string) {
  const conZona = /(Z|[+-]\d{2}:\d{2})$/.test(texto);
  const completo = texto.length === 16 ? `${texto}:00` : texto;
  return new Date(conZona ? texto : `${completo}-05:00`);
}

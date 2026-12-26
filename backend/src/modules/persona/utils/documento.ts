// Una sola forma de escribir el documento, para encontrar la misma persona
export function normalizarDocumento(numero: string) {
  return numero.replace(/[.\s]/g, '').toUpperCase();
}

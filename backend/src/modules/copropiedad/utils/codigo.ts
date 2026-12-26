import { randomInt } from 'node:crypto';

// Sin 0, O, 1, I ni L: se dicta y se copia a mano
const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

export function generarCodigo(): string {
  return Array.from({ length: 8 }, () => LETRAS[randomInt(LETRAS.length)]).join('');
}

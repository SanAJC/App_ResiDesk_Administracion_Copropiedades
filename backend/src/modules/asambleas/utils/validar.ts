import { BadRequestException } from '@nestjs/common';
import { aFechaBogota } from '../../reservas/utils/fecha.js';

export function leerFecha(texto: string) {
  const fecha = aFechaBogota(texto);
  if (Number.isNaN(fecha.getTime())) {
    throw new BadRequestException('Fecha no válida');
  }
  return fecha;
}

/** Texto sin espacios sobrantes; vacío o ausente queda en null. */
export function limpiar(texto?: string | null) {
  const limpio = texto?.trim();
  return limpio ? limpio : null;
}

/** Presencial pide lugar, virtual pide enlace y mixta pide ambos. */
export function validarModalidad(modalidad: number, lugar: string | null, enlace: string | null) {
  if ((modalidad !== 2 && !lugar) || (modalidad !== 1 && !enlace)) {
    throw new BadRequestException(
      modalidad === 1
        ? 'Una asamblea presencial necesita el lugar'
        : modalidad === 2
          ? 'Una asamblea virtual necesita el enlace'
          : 'Una asamblea mixta necesita el lugar y el enlace',
    );
  }
}

/** Puntos del orden del día, ya numerados. */
export function numerarPuntos(puntos: string[]) {
  const descripciones = puntos.map((punto) => punto.trim());
  if (descripciones.some((punto) => punto === '')) {
    throw new BadRequestException('Los puntos del orden del día no pueden estar vacíos');
  }
  return descripciones.map((descripcion, indice) => ({ orden: indice + 1, descripcion }));
}

import { BadRequestException } from '@nestjs/common';
import type { Readable } from 'node:stream';
import { readSheet } from 'read-excel-file/node';

export const XLSX_TIPO = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

export type Celda =string | number | boolean | Date | null | undefined;

export type FilaLeida = {
  // Número de fila tal como la ve el usuario en Excel
  fila: number;
  celdas: Record<string, Celda>;
};

// "Código Unidad" y "codigo_unidad" son la misma columna
export function normalizarEncabezado(texto: string) {
  return texto
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[\s-]+/g, '_');
}

function vacia(celda: unknown) {
  return celda === null || celda === undefined || (typeof celda === 'string' && celda.trim() === '');
}


export async function leerHoja(origen: Readable, columnas: readonly string[], maxFilas: number) {
  let datos: unknown[][];
  try {
    datos = (await readSheet(origen)) as unknown[][];
  } catch {
    throw new BadRequestException('El archivo no es un .xlsx válido');
  }

  // Encima de la tabla puede haber un encabezado: los títulos son la fila que tiene la primera columna
  const titulos = datos.map((fila) =>
    fila.map((celda) => (typeof celda === 'string' ? normalizarEncabezado(celda) : '')),
  );
  const inicio = Math.max(0, titulos.findIndex((fila) => fila.includes(columnas[0])));

  if (datos.length - inicio - 1 > maxFilas) {
    throw new BadRequestException(`El archivo supera el máximo de ${maxFilas} filas`);
  }

  const encabezados = titulos[inicio] ?? [];
  const faltantes = columnas.filter((columna) => !encabezados.includes(columna));
  if (faltantes.length > 0) {
    throw new BadRequestException(`Faltan las columnas: ${faltantes.join(', ')}`);
  }

  const filas: FilaLeida[] = [];
  datos.slice(inicio + 1).forEach((fila, indice) => {
    if (fila.every(vacia)) {
      return;
    }
    const celdas: Record<string, Celda> = {};
    for (const columna of columnas) {
      celdas[columna] = fila[encabezados.indexOf(columna)] as Celda;
    }
    filas.push({ fila: inicio + indice + 2, celdas });
  });

  if (filas.length === 0) {
    throw new BadRequestException('El archivo no tiene filas de datos');
  }

  return { cabecera: datos.slice(0, inicio) as Celda[][], filas };
}

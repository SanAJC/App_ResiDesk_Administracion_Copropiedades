import type { Celda } from '../../../excel/leer_hoja.js';

export type Resultado<T> = { valor: T; error?: undefined } | { error: string; valor?: undefined };

const MAX_VALOR = 999_999_999_999.99; // numeric(14,2)
const MAX_DIAS = 2_147_483_647; // integer

export function vacia(celda: Celda) {
  return celda === null || celda === undefined || (typeof celda === 'string' && celda.trim() === '');
}

export function textoDe(celda: Celda) {
  return celda instanceof Date ? '' : String(celda ?? '').trim();
}

// Para comparar nombres sin importar mayúsculas, tildes ni espacios de más
export function normalizarTexto(texto: string) {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/** Número, o texto como `1250000`, `1250,50` o `1.250.000,50`. Un `1,234` ambiguo se rechaza. */
export function parsearValor(celda: Celda): Resultado<number> {
  let numero: number;

  if (typeof celda === 'number') {
    numero = celda;
  } else if (typeof celda === 'string' && celda.trim() !== '') {
    const texto = celda.replace(/[\s$]/g, '');
    if (/^-?\d+([.,]\d{1,2})?$/.test(texto)) {
      numero = Number(texto.replace(',', '.'));
    } else if (/^-?\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(texto)) {
      numero = Number(texto.replace(/\./g, '').replace(',', '.'));
    } else {
      return { error: 'Valor no válido (ejemplo: 1250000 o 1.250.000,50)' };
    }
  } else {
    return { error: 'El valor adeudado es obligatorio' };
  }

  if (!Number.isFinite(numero) || Math.abs(numero * 100 - Math.round(numero * 100)) > 1e-6) {
    return { error: 'El valor admite máximo 2 decimales' };
  }
  if (Math.abs(numero) > MAX_VALOR) {
    return { error: 'El valor es demasiado grande' };
  }

  return { valor: Math.round(numero * 100) / 100 };
}

/** Vacío cuenta como 0. */
export function parsearDias(celda: Celda): Resultado<number> {
  if (vacia(celda)) {
    return { valor: 0 };
  }

  const numero =
    typeof celda === 'number'
      ? celda
      : typeof celda === 'string' && /^\d+$/.test(celda.trim())
        ? Number(celda.trim())
        : NaN;

  if (!Number.isInteger(numero) || numero < 0 || numero > MAX_DIAS) {
    return { error: 'Los días de mora deben ser un entero de 0 en adelante' };
  }
  return { valor: numero };
}

function fechaValida(anio: number, mes: number, dia: number) {
  const fecha = new Date(Date.UTC(anio, mes - 1, dia));
  const real =
    fecha.getUTCFullYear() === anio && fecha.getUTCMonth() === mes - 1 && fecha.getUTCDate() === dia;
  return real
    ? `${anio}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`
    : null;
}

/** Fecha de Excel, `AAAA-MM-DD` o `DD/MM/AAAA`. Devuelve `AAAA-MM-DD`. */
export function parsearFecha(celda: Celda): Resultado<string> {
  let fecha: string | null = null;

  if (celda instanceof Date) {
    fecha = fechaValida(celda.getUTCFullYear(), celda.getUTCMonth() + 1, celda.getUTCDate());
  } else if (typeof celda === 'string') {
    const texto = celda.trim();
    const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texto);
    const local = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(texto);
    if (iso) {
      fecha = fechaValida(Number(iso[1]), Number(iso[2]), Number(iso[3]));
    } else if (local) {
      fecha = fechaValida(Number(local[3]), Number(local[2]), Number(local[1]));
    }
  } else if (vacia(celda)) {
    return { error: 'La fecha de corte es obligatoria' };
  }

  return fecha ? { valor: fecha } : { error: 'Fecha no válida (ejemplo: 31/12/2026)' };
}

import type { Celda } from '../../../excel/leer_hoja.js';
import { normalizarDocumento } from '../../persona/utils/documento.js';
import { ColumnaCartera } from './columnas.js';
import { textoDe } from './valores.js';

export type Propietario = {
  tipo_documento_id: number;
  numero_documento: string | null;
  nombres: string;
  // Una empresa va sin apellidos
  apellidos: string;
  correo: string | null;
  telefono: string | null;
};

type Celdas = Record<string, Celda>;

const CORREO_VALIDO = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
// Sin documento se asume cédula
const TIPO_POR_DEFECTO = 'CC';

const mayusculas = (texto: string) => texto.replace(/\s+/g, ' ').trim().toUpperCase();

/**
 * Lee el propietario de una fila. Es opcional: sin ningún dato devuelve null.
 * Un celular o correo malo no impide cargar: queda la advertencia y la persona sin ese dato.
 */
export function leerPropietario(celdas: Celdas, tipos: Map<string, number>) {
  const errores: { columna: ColumnaCartera; mensaje: string }[] = [];
  const advertencias: string[] = [];

  const texto = (columna: ColumnaCartera) => textoDe(celdas[columna]);
  const nombres = mayusculas(texto(ColumnaCartera.NOMBRES));
  const apellidos = mayusculas(texto(ColumnaCartera.APELLIDOS));
  const tipo = mayusculas(texto(ColumnaCartera.TIPO_DOCUMENTO));
  const documento = normalizarDocumento(texto(ColumnaCartera.DOCUMENTO));
  const celular = texto(ColumnaCartera.CELULAR).replace(/[^\d+]/g, '');
  const correos = texto(ColumnaCartera.CORREO);

  if (![nombres, apellidos, tipo, documento, celular, correos].some(Boolean)) {
    return { propietario: null, errores, advertencias };
  }

  if (!nombres) {
    errores.push({ columna: ColumnaCartera.NOMBRES, mensaje: 'Escribe el nombre del propietario' });
  } else if (nombres.length > 80) {
    errores.push({ columna: ColumnaCartera.NOMBRES, mensaje: 'Los nombres admiten máximo 80 letras' });
  }
  if (apellidos.length > 80) {
    errores.push({ columna: ColumnaCartera.APELLIDOS, mensaje: 'Los apellidos admiten máximo 80 letras' });
  }

  const tipo_documento_id = tipos.get(tipo || TIPO_POR_DEFECTO);
  if (tipo_documento_id === undefined) {
    errores.push({
      columna: ColumnaCartera.TIPO_DOCUMENTO,
      mensaje: `Tipo de documento no válido (${[...tipos.keys()].join(', ')})`,
    });
  }
  if (documento.length > 20) {
    errores.push({ columna: ColumnaCartera.DOCUMENTO, mensaje: 'La cédula admite máximo 20 caracteres' });
  }

  // Varios correos en la celda: se toma el primero válido
  const correo =
    correos
      .split(/[;,\s]+/)
      .map((c) => c.toLowerCase())
      .find((c) => CORREO_VALIDO.test(c) && c.length <= 120) ?? null;
  if (correos && !correo) {
    advertencias.push('El correo no es válido: el propietario no recibirá recordatorios');
  } else if (!correos) {
    advertencias.push('Sin correo: el propietario no recibirá recordatorios');
  }

  let telefono: string | null = celular || null;
  if (celular.length > 20) {
    telefono = null;
    advertencias.push('El celular tiene más de 20 dígitos y no se guardó');
  }

  if (errores.length > 0 || tipo_documento_id === undefined) {
    return { propietario: null, errores, advertencias };
  }

  const propietario: Propietario = {
    tipo_documento_id,
    numero_documento: documento || null,
    nombres,
    apellidos,
    correo,
    telefono,
  };
  return { propietario, errores, advertencias };
}

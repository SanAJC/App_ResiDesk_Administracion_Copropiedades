import type { FilaLeida } from '../../../excel/leer_hoja.js';
import { normalizarDocumento } from '../../persona/utils/documento.js';
import { ColumnaCartera, CONCEPTO_CARTERA, DIAS_POR_DEFECTO } from './columnas.js';
import { parsearDias, parsearValor, textoDe, vacia } from './valores.js';

export type Contexto = {
  // código de la unidad -> id
  unidades: Map<string, number>;
  concepto_id: number;
  // id de la unidad -> documento de su propietario principal vigente
  principales: Map<number, string>;
};

export type ErrorFila = { fila: number; columna: ColumnaCartera | null; mensaje: string };
export type Advertencia = { fila: number; mensaje: string };

export type Saldo = {
  fila: number;
  unidad_id: number;
  codigo_unidad: string;
  concepto_cobro_id: number;
  concepto: string;
  valor: number;
  dias_mora: number;
};

/** Revisa todas las filas. Una fila con algún error no genera saldo. No toca la base. */
export function validarFilas(filas: FilaLeida[], contexto: Contexto) {
  const saldos: Saldo[] = [];
  const errores: ErrorFila[] = [];
  const advertencias: Advertencia[] = [];
  const vistos = new Map<number, number>();

  for (const { fila, celdas } of filas) {
    const erroresFila: ErrorFila[] = [];
    const error = (columna: ColumnaCartera, mensaje: string) =>
      erroresFila.push({ fila, columna, mensaje });

    const codigo = textoDe(celdas[ColumnaCartera.CODIGO_UNIDAD]).toUpperCase();
    const unidad_id = contexto.unidades.get(codigo);
    if (!codigo) {
      error(ColumnaCartera.CODIGO_UNIDAD, 'El código de la unidad es obligatorio');
    } else if (unidad_id === undefined) {
      error(ColumnaCartera.CODIGO_UNIDAD, `La unidad ${codigo} no existe en esta copropiedad`);
    }

    const valor = parsearValor(celdas[ColumnaCartera.VALOR]);
    if (valor.error !== undefined) {
      error(ColumnaCartera.VALOR, valor.error);
    }

    const dias = parsearDias(celdas[ColumnaCartera.DIAS_MORA]);
    if (dias.error !== undefined) {
      error(ColumnaCartera.DIAS_MORA, dias.error);
    }

    if (unidad_id !== undefined) {
      const primera = vistos.get(unidad_id);
      if (primera !== undefined) {
        error(ColumnaCartera.CODIGO_UNIDAD, `La unidad ${codigo} ya aparece en la fila ${primera}`);
      } else {
        vistos.set(unidad_id, fila);
      }
    }

    errores.push(...erroresFila);
    if (erroresFila.length > 0) {
      continue;
    }

    const documento = celdas[ColumnaCartera.DOCUMENTO];
    if (!vacia(documento)) {
      const principal = contexto.principales.get(unidad_id!);
      if (principal === undefined) {
        advertencias.push({ fila, mensaje: 'La unidad no tiene propietario principal registrado' });
      } else if (principal !== normalizarDocumento(textoDe(documento))) {
        advertencias.push({
          fila,
          mensaje: 'El documento no coincide con el propietario principal de la unidad',
        });
      }
    }

    saldos.push({
      fila,
      unidad_id: unidad_id!,
      codigo_unidad: codigo,
      concepto_cobro_id: contexto.concepto_id,
      concepto: CONCEPTO_CARTERA,
      valor: valor.valor!,
      dias_mora: dias.valor === 0 && valor.valor! > 0 ? DIAS_POR_DEFECTO : dias.valor!,
    });
  }

  return { saldos, errores, advertencias };
}

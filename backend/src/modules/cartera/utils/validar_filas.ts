import type { FilaLeida } from '../../../excel/leer_hoja.js';
import { normalizarDocumento } from '../../persona/utils/documento.js';
import { ColumnaCartera } from './columnas.js';
import { normalizarTexto, parsearDias, parsearFecha, parsearValor, textoDe, vacia } from './valores.js';

export type Contexto = {
  // código de la unidad -> id
  unidades: Map<string, number>;
  // nombre normalizado del concepto -> id
  conceptos: Map<string, number>;
  // id de la unidad -> documento de su propietario principal vigente
  principales: Map<number, string>;
  hoy: string;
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
  const vistos = new Map<string, number>();
  let fecha_corte: string | null = null;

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

    const nombreConcepto = textoDe(celdas[ColumnaCartera.CONCEPTO]);
    const concepto_cobro_id = contexto.conceptos.get(normalizarTexto(nombreConcepto));
    if (!nombreConcepto) {
      error(ColumnaCartera.CONCEPTO, 'El concepto es obligatorio');
    } else if (concepto_cobro_id === undefined) {
      error(ColumnaCartera.CONCEPTO, `El concepto "${nombreConcepto}" no existe en el catálogo`);
    }

    const valor = parsearValor(celdas[ColumnaCartera.VALOR]);
    if (valor.error !== undefined) {
      error(ColumnaCartera.VALOR, valor.error);
    }

    const dias = parsearDias(celdas[ColumnaCartera.DIAS_MORA]);
    if (dias.error !== undefined) {
      error(ColumnaCartera.DIAS_MORA, dias.error);
    }

    const fecha = parsearFecha(celdas[ColumnaCartera.FECHA_CORTE]);
    if (fecha.error !== undefined) {
      error(ColumnaCartera.FECHA_CORTE, fecha.error);
    } else if (fecha.valor > contexto.hoy) {
      error(ColumnaCartera.FECHA_CORTE, 'La fecha de corte no puede ser futura');
    } else if (fecha_corte === null) {
      fecha_corte = fecha.valor;
    } else if (fecha.valor !== fecha_corte) {
      error(
        ColumnaCartera.FECHA_CORTE,
        `La fecha de corte debe ser la misma en todo el archivo (${fecha_corte})`,
      );
    }

    if (unidad_id !== undefined && concepto_cobro_id !== undefined) {
      const llave = `${unidad_id}:${concepto_cobro_id}`;
      const primera = vistos.get(llave);
      if (primera !== undefined) {
        error(ColumnaCartera.CONCEPTO, `La unidad y el concepto ya aparecen en la fila ${primera}`);
      } else {
        vistos.set(llave, fila);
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
      concepto_cobro_id: concepto_cobro_id!,
      concepto: nombreConcepto,
      valor: valor.valor!,
      dias_mora: dias.valor!,
    });
  }

  return { saldos, errores, advertencias, fecha_corte };
}

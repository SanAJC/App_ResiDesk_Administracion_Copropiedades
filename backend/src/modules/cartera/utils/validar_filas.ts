import type { FilaLeida } from '../../../excel/leer_hoja.js';
import { ColumnaCartera, CONCEPTO_CARTERA, DIAS_POR_DEFECTO } from './columnas.js';
import { leerPropietario, type Propietario } from './propietario.js';
import { parsearDias, parsearValor, textoDe } from './valores.js';

export type Contexto = {
  // código de la unidad -> id
  unidades: Map<string, number>;
  concepto_id: number;
  // código del catálogo (CC, NIT…) -> id
  tipos_documento: Map<string, number>;
  // id de la unidad -> documento de su propietario principal vigente (null si no lo tiene)
  principales: Map<number, string | null>;
};

export type ErrorFila = { fila: number; columna: ColumnaCartera | null; mensaje: string };
export type Advertencia = { fila: number; mensaje: string };

export type Saldo = {
  fila: number;
  // Sin id: la unidad aún no existe y se crea al confirmar
  unidad_id: number | undefined;
  codigo_unidad: string;
  propietario: Propietario | null;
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

  for (const { fila, celdas } of filas) {
    const erroresFila: ErrorFila[] = [];
    const error = (columna: ColumnaCartera, mensaje: string) =>
      erroresFila.push({ fila, columna, mensaje });

    const codigo = textoDe(celdas[ColumnaCartera.CODIGO_UNIDAD]).replace(/\s+/g, ' ').toUpperCase();
    const unidad_id = contexto.unidades.get(codigo);
    if (!codigo) {
      error(ColumnaCartera.CODIGO_UNIDAD, 'El código de la unidad es obligatorio');
    } else if (codigo.length > 20) {
      error(ColumnaCartera.CODIGO_UNIDAD, 'El código de la unidad admite máximo 20 caracteres');
    }

    const valor = parsearValor(celdas[ColumnaCartera.VALOR]);
    if (valor.error !== undefined) {
      error(ColumnaCartera.VALOR, valor.error);
    }

    const dias = parsearDias(celdas[ColumnaCartera.DIAS_MORA]);
    if (dias.error !== undefined) {
      error(ColumnaCartera.DIAS_MORA, dias.error);
    }

    if (codigo) {
      const primera = vistos.get(codigo);
      if (primera !== undefined) {
        error(ColumnaCartera.CODIGO_UNIDAD, `La unidad ${codigo} ya aparece en la fila ${primera}`);
      } else {
        vistos.set(codigo, fila);
      }
    }

    const lectura = leerPropietario(celdas, contexto.tipos_documento);
    erroresFila.push(...lectura.errores.map((e) => ({ fila, ...e })));

    errores.push(...erroresFila);
    if (erroresFila.length > 0) {
      continue;
    }

    advertencias.push(...lectura.advertencias.map((mensaje) => ({ fila, mensaje })));

    // Una unidad que ya tiene propietario principal no se modifica
    const documento = lectura.propietario?.numero_documento;
    const principal = unidad_id === undefined ? undefined : contexto.principales.get(unidad_id);
    if (principal && documento && principal !== documento) {
      advertencias.push({
        fila,
        mensaje: 'El documento no coincide con el propietario principal de la unidad: no se cambió',
      });
    }

    saldos.push({
      fila,
      unidad_id,
      codigo_unidad: codigo,
      propietario: lectura.propietario,
      concepto_cobro_id: contexto.concepto_id,
      concepto: CONCEPTO_CARTERA,
      valor: valor.valor!,
      dias_mora: dias.valor === 0 && valor.valor! > 0 ? DIAS_POR_DEFECTO : dias.valor!,
    });
  }

  return { saldos, errores, advertencias };
}

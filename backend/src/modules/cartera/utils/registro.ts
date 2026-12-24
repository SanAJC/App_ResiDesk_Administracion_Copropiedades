import type { Propietario } from './propietario.js';
import type { Saldo } from './validar_filas.js';

export type PersonaExistente = {
  id: number;
  tipo_documento_id: number;
  numero_documento: string | null;
  correo: string | null;
};

// Una persona ya registrada, o la posición de una de las nuevas
export type Vinculo = { codigo: string; persona_id: number } | { codigo: string; nueva: number };

export type Registro = {
  unidades_nuevas: string[];
  personas_nuevas: Propietario[];
  vinculos: Vinculo[];
};

export function planificarRegistro(
  saldos: Saldo[],
  unidadesConPrincipal: Set<number>,
  existentes: PersonaExistente[],
): Registro {
  const porDocumento = new Map<string, number>();
  const porCorreo = new Map<string, number>();
  for (const p of existentes) {
    if (p.numero_documento) {
      porDocumento.set(`${p.tipo_documento_id}:${p.numero_documento}`, p.id);
    }
    if (p.correo) {
      porCorreo.set(p.correo, p.id);
    }
  }

  const registro: Registro = {
    unidades_nuevas: saldos.filter((s) => s.unidad_id === undefined).map((s) => s.codigo_unidad),
    personas_nuevas: [],
    vinculos: [],
  };
  // Dentro del archivo, el mismo documento (o correo, si no hay documento) es la misma persona
  const nuevas = new Map<string, number>();

  for (const { codigo_unidad: codigo, unidad_id, propietario } of saldos) {
    if (!propietario || (unidad_id !== undefined && unidadesConPrincipal.has(unidad_id))) {
      continue;
    }

    const { tipo_documento_id, numero_documento, correo } = propietario;
    const llave = numero_documento
      ? `${tipo_documento_id}:${numero_documento}`
      : correo
        ? `correo:${correo}`
        : null;

    const registrada = numero_documento
      ? porDocumento.get(llave!)
      : correo
        ? porCorreo.get(correo)
        : undefined;
    if (registrada !== undefined) {
      registro.vinculos.push({ codigo, persona_id: registrada });
      continue;
    }

    let nueva = llave === null ? undefined : nuevas.get(llave);
    if (nueva === undefined) {
      nueva = registro.personas_nuevas.push(propietario) - 1;
      if (llave !== null) {
        nuevas.set(llave, nueva);
      }
    }
    registro.vinculos.push({ codigo, nueva });
  }

  return registro;
}

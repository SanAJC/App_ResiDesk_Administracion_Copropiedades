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

// Misma persona = mismo documento; si no trae documento, mismo correo
const llavePorDocumento = (tipo: number, documento: string) => `${tipo}:${documento}`;
const llavePorCorreo = (correo: string) => `correo:${correo}`;

function llave({ tipo_documento_id, numero_documento, correo }: Propietario) {
  if (numero_documento) return llavePorDocumento(tipo_documento_id, numero_documento);
  return correo ? llavePorCorreo(correo) : null;
}

export function planificarRegistro(
  saldos: Saldo[],
  unidadesConPrincipal: Set<number>,
  existentes: PersonaExistente[],
): Registro {
  // Id de cada persona ya registrada, por documento y por correo
  const registradas = new Map<string, number>();
  for (const p of existentes) {
    if (p.numero_documento) {
      registradas.set(llavePorDocumento(p.tipo_documento_id, p.numero_documento), p.id);
    }
    if (p.correo) {
      registradas.set(llavePorCorreo(p.correo), p.id);
    }
  }

  const registro: Registro = {
    unidades_nuevas: saldos.filter((s) => s.unidad_id === undefined).map((s) => s.codigo_unidad),
    personas_nuevas: [],
    vinculos: [],
  };
  // Posición en personas_nuevas, para no repetir a quien aparece en varias filas del archivo
  const nuevas = new Map<string, number>();

  for (const { codigo_unidad: codigo, unidad_id, propietario } of saldos) {
    if (!propietario || (unidad_id !== undefined && unidadesConPrincipal.has(unidad_id))) {
      continue;
    }

    const clave = llave(propietario);
    const persona_id = clave === null ? undefined : registradas.get(clave);
    if (persona_id !== undefined) {
      registro.vinculos.push({ codigo, persona_id });
      continue;
    }

    let nueva = clave === null ? undefined : nuevas.get(clave);
    if (nueva === undefined) {
      nueva = registro.personas_nuevas.push(propietario) - 1;
      if (clave !== null) nuevas.set(clave, nueva);
    }
    registro.vinculos.push({ codigo, nueva });
  }

  return registro;
}

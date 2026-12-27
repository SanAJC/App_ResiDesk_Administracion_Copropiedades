import type { Propietario } from './propietario.js';
import { normalizarTexto } from './valores.js';
import type { Saldo } from './validar_filas.js';

export type PersonaExistente = {
  id: number;
  tipo_documento_id: number;
  numero_documento: string | null;
  correo: string | null;
};

// Propietario principal vigente de una unidad
export type Principal = PersonaExistente & {
  nombres: string;
  apellidos: string;
  telefono: string | null;
};

// Datos que le faltaban a una persona y el archivo sí trae
export type Completar = {
  persona_id: number;
  datos: { tipo_documento_id?: number; numero_documento?: string; correo?: string; telefono?: string };
};

// Una persona ya registrada, o la posición de una de las nuevas
export type Vinculo = { codigo: string; persona_id: number } | { codigo: string; nueva: number };

export type Registro = {
  unidades_nuevas: string[];
  personas_nuevas: Propietario[];
  vinculos: Vinculo[];
  completar: Completar[];
};

// Misma persona = mismo documento; si no trae documento, mismo correo
const llavePorDocumento = (tipo: number, documento: string) => `${tipo}:${documento}`;
const llavePorCorreo = (correo: string) => `correo:${correo}`;

function llave({ tipo_documento_id, numero_documento, correo }: Propietario) {
  if (numero_documento) return llavePorDocumento(tipo_documento_id, numero_documento);
  return correo ? llavePorCorreo(correo) : null;
}

// Mismas palabras en el nombre completo, sin importar el orden ni cómo se separó entre nombres y apellidos
const palabras = (nombres: string, apellidos: string) =>
  normalizarTexto(`${nombres} ${apellidos}`)
    .split(' ')
    .filter((p) => /[a-z0-9]/.test(p))
    .sort()
    .join(' ');

/**
 * Solo completa lo que le falta a la persona, nunca cambia un dato que ya tiene.
 * Si el archivo no describe a la misma persona (mismo documento, correo o nombre), no toca nada.
 */
function datosFaltantes(
  principal: Principal,
  propietario: Propietario,
  registradas: Map<string, number>,
  documentosUsados: Set<string>,
): Completar['datos'] | null {
  const misma =
    (principal.numero_documento !== null && principal.numero_documento === propietario.numero_documento) ||
    (principal.correo !== null && principal.correo === propietario.correo) ||
    palabras(principal.nombres, principal.apellidos) === palabras(propietario.nombres, propietario.apellidos);
  if (!misma) return null;

  const datos: Completar['datos'] = {};
  if (principal.numero_documento === null && propietario.numero_documento) {
    // El documento es único: no se asigna si ya es de otra persona o de otra del mismo archivo
    const llaveDoc = llavePorDocumento(propietario.tipo_documento_id, propietario.numero_documento);
    const dueño = registradas.get(llaveDoc);
    if ((dueño === undefined || dueño === principal.id) && !documentosUsados.has(llaveDoc)) {
      documentosUsados.add(llaveDoc);
      datos.tipo_documento_id = propietario.tipo_documento_id;
      datos.numero_documento = propietario.numero_documento;
    }
  }
  if (principal.correo === null && propietario.correo) datos.correo = propietario.correo;
  if (principal.telefono === null && propietario.telefono) datos.telefono = propietario.telefono;
  return Object.keys(datos).length > 0 ? datos : null;
}

export function planificarRegistro(
  saldos: Saldo[],
  principales: Map<number, Principal>,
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
    completar: [],
  };
  // Posición en personas_nuevas, para no repetir a quien aparece en varias filas del archivo
  const nuevas = new Map<string, number>();
  const documentosUsados = new Set<string>();

  for (const { codigo_unidad: codigo, unidad_id, propietario } of saldos) {
    if (!propietario) {
      continue;
    }

    // Una unidad con propietario principal no se modifica; solo se completan sus datos faltantes
    const principal = unidad_id === undefined ? undefined : principales.get(unidad_id);
    if (principal) {
      const datos = datosFaltantes(principal, propietario, registradas, documentosUsados);
      if (datos) registro.completar.push({ persona_id: principal.id, datos });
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

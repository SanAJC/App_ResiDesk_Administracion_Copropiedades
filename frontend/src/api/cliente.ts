import type { RespuestaError } from "@/types/api";

const BASE = import.meta.env["VITE_API_URL"] ?? "http://localhost:3000";

// Aquí un 401 significa "datos incorrectos" o "ya no hay sesión": no se renueva
const SIN_RENOVAR = ["/auth/login", "/auth/register", "/auth/refresh"];

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly cuerpo?: unknown,
  ) {
    super(message);
  }
}

type Opciones = {
  metodo?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  cuerpo?: unknown;
  signal?: AbortSignal | undefined;
};

let alPerderSesion = () => {};
export function avisarSesionPerdida(oyente: () => void) {
  alPerderSesion = oyente;
}

// Una sola renovación aunque fallen varias peticiones a la vez
let renovando: Promise<boolean> | null = null;
function renovar() {
  renovando ??= fetch(`${BASE}/auth/refresh`, { method: "POST", credentials: "include" })
    .then((respuesta) => respuesta.ok)
    .catch(() => false)
    .finally(() => {
      renovando = null;
    });
  return renovando;
}

async function pedir(ruta: string, { metodo = "GET", cuerpo, signal }: Opciones) {
  // Los archivos van como FormData: el navegador pone el Content-Type
  const archivo = cuerpo instanceof FormData;
  try {
    return await fetch(`${BASE}${ruta}`, {
      method: metodo,
      credentials: "include",
      headers: cuerpo && !archivo ? { "Content-Type": "application/json" } : {},
      body: archivo ? cuerpo : cuerpo ? JSON.stringify(cuerpo) : null,
      signal: signal ?? null,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError("No se pudo conectar con el servidor.", 0);
  }
}

async function enviar(ruta: string, opciones: Opciones) {
  let respuesta = await pedir(ruta, opciones);

  if (respuesta.status === 401 && !SIN_RENOVAR.includes(ruta)) {
    if (await renovar()) respuesta = await pedir(ruta, opciones);
    if (respuesta.status === 401) alPerderSesion();
  }

  if (!respuesta.ok) {
    const error = (await respuesta.json().catch(() => null)) as RespuestaError | null;
    const mensaje = [error?.message].flat()[0] ?? "Ocurrió un error. Intenta de nuevo.";
    throw new ApiError(mensaje, respuesta.status, error);
  }
  return respuesta;
}

export const descargar = async (ruta: string) => (await enviar(ruta, {})).blob();

export async function api<T = void>(ruta: string, opciones: Opciones = {}): Promise<T> {
  const respuesta = await enviar(ruta, opciones);
  if (respuesta.status === 204) return undefined as T;
  return (await respuesta.json()) as T;
}

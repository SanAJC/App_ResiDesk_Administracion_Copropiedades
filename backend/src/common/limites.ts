// Límites de peticiones (ventana de 1 minuto). El general vive en AppModule.
const MINUTO = 60_000;

// Acceso: frena el adivinar contraseñas y el crear cuentas en masa
export const LIMITE_ACCESO = { default: { limit: 5, ttl: MINUTO } };
export const LIMITE_RENOVAR = { default: { limit: 20, ttl: MINUTO } };
// Subidas de archivos: son las peticiones más pesadas
export const LIMITE_ARCHIVOS = { default: { limit: 10, ttl: MINUTO } };

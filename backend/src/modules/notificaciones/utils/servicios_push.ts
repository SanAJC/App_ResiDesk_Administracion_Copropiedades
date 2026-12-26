// El servidor hace un POST a la URL que manda el navegador: solo se aceptan los servicios
// de notificaciones conocidos, para que nadie lo use para llamar a otras direcciones.
const SERVICIOS = [
  'fcm.googleapis.com', // Chrome, Edge en Android, Brave
  'push.services.mozilla.com', // Firefox
  'push.apple.com', // Safari e iPhone
  'notify.windows.com', // Edge en Windows
];

export function esServicioPush(endpoint: string) {
  if (!URL.canParse(endpoint)) {
    return false;
  }
  const { protocol, hostname, port } = new URL(endpoint);
  return (
    protocol === 'https:' &&
    port === '' &&
    SERVICIOS.some((servicio) => hostname === servicio || hostname.endsWith(`.${servicio}`))
  );
}

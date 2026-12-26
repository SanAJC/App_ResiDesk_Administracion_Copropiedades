const TIPOS = ["image/png", "image/jpeg", "image/webp"];

/** Mensaje si el archivo no sirve como logo, con los límites del backend. */
export function errorDeLogo(archivo: File) {
  if (!TIPOS.includes(archivo.type)) return "El logo debe ser PNG, JPG o WEBP.";
  if (archivo.size > 2 * 1024 * 1024) return "El logo no puede pasar de 2 MB.";
  return null;
}

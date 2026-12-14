import { uploadToDisk } from '@nestjs/storage';

export const MAX_FOTOS = 5;

export const OPCIONES_FOTO = {
  storage: uploadToDisk({
    disk: 'solicitudes',
    contentTypes: ['image/png', 'image/jpeg', 'image/webp'],
  }),
  // Sin esto el nombre del archivo se lee como latin1 y se dañan las tildes
  defParamCharset: 'utf8',
  limits: { fileSize: 3 * 1024 * 1024, files: 1 },
};

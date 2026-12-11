import { uploadToDisk } from '@nestjs/storage';

const TIPOS_FOTO = ['image/png', 'image/jpeg', 'image/webp'];

export const OPCIONES_FOTO = {
  storage: uploadToDisk({
    disk: 'zonas',
    contentTypes: TIPOS_FOTO,
    cacheControl: 'public, max-age=31536000, immutable',
  }),
  limits: { fileSize: 3 * 1024 * 1024, files: 1 },
};

import { uploadToDisk } from '@nestjs/storage';

const TIPOS_LOGO = ['image/png', 'image/jpeg', 'image/webp'];

export const OPCIONES_LOGO = {
  storage: uploadToDisk({
    disk: 'logos',
    contentTypes: TIPOS_LOGO,
    cacheControl: 'public, max-age=31536000, immutable',
  }),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
};

import { uploadToDisk } from '@nestjs/storage';

export const MAX_DOCUMENTOS = 15;

export const OPCIONES_DOCUMENTO = {
  storage: uploadToDisk({
    disk: 'asambleas',
    contentTypes: [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'image/png',
      'image/jpeg',
    ],
  }),
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
};

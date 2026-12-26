import { randomUUID } from 'node:crypto';
import { uploadToDisk } from '@nestjs/storage';
import { XLSX_TIPO } from '../../../excel/leer_hoja.js';
import { MAX_ARCHIVO } from './columnas.js';

// Un .xlsx es un zip: empieza con PK\x03\x04. Si el contenido no es un libro válido, falla al leerlo.
function esZip(bytes: Buffer) {
  return bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04;
}

export const OPCIONES_CARGA = {
  storage: uploadToDisk({
    disk: 'cartera',
    contentTypes: [XLSX_TIPO],
    detectContentType: (bytes) => (esZip(bytes) ? XLSX_TIPO : undefined),
    key: () => `${randomUUID()}.xlsx`,
  }),
  // Sin esto el nombre del archivo se lee como latin1 y se dañan las tildes
  defParamCharset: 'utf8',
  limits: { fileSize: MAX_ARCHIVO, files: 1 },
};

import { join } from 'node:path';
import { LocalDisk, StorageModuleOptions } from '@nestjs/storage';

export function storageOptions(): StorageModuleOptions {
  const root = process.env.STORAGE_ROOT ?? 'uploads';
  const appUrl = process.env.APP_URL ?? `http://localhost:${process.env.PORT ?? 3000}`;

  return {
    default: 'logos',
    disks: {
      logos: new LocalDisk({
        root: join(root, 'logos'),
        publicUrl: `${appUrl}/copropiedad/logo`,
      }),
      zonas: new LocalDisk({
        root: join(root, 'zonas'),
        publicUrl: `${appUrl}/reservas/zonas/foto`,
      }),
      // Privado: las fotos de solicitudes solo las ve quien las radicó y la administradora
      solicitudes: new LocalDisk({ root: join(root, 'solicitudes') }),
      // Privado: los documentos de asambleas solo los ven la administradora y los residentes de la copropiedad
      asambleas: new LocalDisk({ root: join(root, 'asambleas') }),
      // Privado: sin URL pública, la cartera no se sirve a nadie
      cartera: new LocalDisk({ root: join(root, 'cartera') }),
    },
  };
}

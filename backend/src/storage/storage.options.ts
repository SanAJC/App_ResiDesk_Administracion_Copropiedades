import { join } from 'node:path';
import { LocalDisk, StorageModuleOptions } from '@nestjs/storage';

export function storageOptions(): StorageModuleOptions {
  const root = process.env.STORAGE_ROOT ?? 'uploads';
  const appUrl = process.env.APP_URL ?? `http://localhost:${process.env.PORT ?? 3000}`;

  return {
    disks: {
      logos: new LocalDisk({
        root: join(root, 'logos'),
        publicUrl: `${appUrl}/copropiedad/logo`,
      }),
    },
  };
}

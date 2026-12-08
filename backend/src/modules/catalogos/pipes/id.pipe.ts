import { NotFoundException, PipeTransform } from '@nestjs/common';
import { MAX_SMALLINT } from '../utils/limites.js';

/** Un id que no puede existir responde 404. */
export class IdPipe implements PipeTransform<string, number> {
  constructor(private readonly max: number = MAX_SMALLINT) {}

  transform(value: string): number {
    const id = Number(value);
    if (!/^\d+$/.test(value) || id < 1 || id > this.max) {
      throw new NotFoundException('Registro no encontrado');
    }
    return id;
  }
}

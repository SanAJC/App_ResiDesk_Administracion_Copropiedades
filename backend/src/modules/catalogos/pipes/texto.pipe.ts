import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';

type Textos = { nombre?: string; codigo?: string };

/** Recorta los textos y deja el código en mayúsculas. Corre después del ValidationPipe global. */
@Injectable()
export class TextoPipe implements PipeTransform<Textos, Textos> {
  transform(value: Textos): Textos {
    const data = {
      ...value,
      nombre: value.nombre?.trim(),
      codigo: value.codigo?.trim().toUpperCase(),
    };

    if (data.nombre === '' || data.codigo === '') {
      throw new BadRequestException('Los textos no pueden estar vacíos');
    }

    return data;
  }
}

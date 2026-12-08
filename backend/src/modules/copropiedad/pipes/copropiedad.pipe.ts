import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service.js';
import { UpdateCopropiedadDto } from '../dto/copropiedad.js';

// Con dígito de verificación, para que un mismo NIT no se registre de dos formas
const FORMATO_NIT = /^\d{5,12}-\d$/;

/** Normaliza y valida contra la base. Corre después del ValidationPipe global. */
@Injectable()
export class CopropiedadPipe implements PipeTransform {
  constructor(private readonly prisma: PrismaService) {}

  async transform<T extends UpdateCopropiedadDto>(value: T): Promise<T> {
    const data: T = {
      ...value,
      nit: value.nit?.replace(/[.\s]/g, ''),
      nombre: value.nombre?.trim(),
      direccion: value.direccion?.trim(),
      // undefined no cambia el campo; vacío o null lo borra
      telefono: value.telefono === undefined ? undefined : value.telefono?.trim() || null,
      correo: value.correo?.toLowerCase(),
    };
    if (value.correo === null) {
      data.correo = null;
    }

    if (data.nit !== undefined && !FORMATO_NIT.test(data.nit)) {
      throw new BadRequestException('El NIT debe incluir el dígito de verificación (900123456-7)');
    }
    if (data.nombre === '' || data.direccion === '') {
      throw new BadRequestException('Nombre y dirección no pueden estar vacíos');
    }
    if (data.ciudad_id !== undefined) {
      const ciudad = await this.prisma.ciudad.findUnique({ where: { id: data.ciudad_id } });
      if (!ciudad) {
        throw new BadRequestException('Ciudad no válida');
      }
    }

    return data;
  }
}

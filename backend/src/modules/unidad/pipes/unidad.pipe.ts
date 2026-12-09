import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service.js';
import { UpdateUnidadDto } from '../dto/unidad.js';

@Injectable()
export class UnidadPipe implements PipeTransform {
  constructor(private readonly prisma: PrismaService) {}

  async transform<T extends UpdateUnidadDto>(value: T): Promise<T> {
    const data: T = { ...value, codigo: value.codigo?.trim().toUpperCase() };

    if (data.codigo === '') {
      throw new BadRequestException('El código no puede estar vacío');
    }
    if (data.tipo_unidad_id !== undefined) {
      const tipo = await this.prisma.tipo_unidad.findUnique({ where: { id: data.tipo_unidad_id } });
      if (!tipo) {
        throw new BadRequestException('Tipo de unidad no válido');
      }
    }

    return data;
  }
}

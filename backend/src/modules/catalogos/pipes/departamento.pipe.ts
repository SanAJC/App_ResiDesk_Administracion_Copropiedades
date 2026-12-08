import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service.js';

/** Revisa que el departamento de una ciudad exista. */
@Injectable()
export class DepartamentoPipe implements PipeTransform {
  constructor(private readonly prisma: PrismaService) {}

  async transform<T extends { departamento_id?: number }>(value: T): Promise<T> {
    if (value.departamento_id !== undefined) {
      const departamento = await this.prisma.departamento.findUnique({
        where: { id: value.departamento_id },
      });
      if (!departamento) {
        throw new BadRequestException('Departamento no válido');
      }
    }
    return value;
  }
}

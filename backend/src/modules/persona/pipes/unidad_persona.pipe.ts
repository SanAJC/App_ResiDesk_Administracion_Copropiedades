import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service.js';
import { CreateUnidadPersonaDto } from '../dto/unidad_persona.js';

@Injectable()
export class UnidadPersonaPipe implements PipeTransform {
  constructor(private readonly prisma: PrismaService) {}

  async transform(value: CreateUnidadPersonaDto): Promise<CreateUnidadPersonaDto> {
    const [persona, tipo] = await Promise.all([
      this.prisma.persona.findUnique({ where: { id: value.persona_id }, select: { id: true } }),
      this.prisma.tipo_vinculo.findUnique({ where: { id: value.tipo_vinculo_id } }),
    ]);

    if (!persona) {
      throw new BadRequestException('Persona no válida');
    }
    if (!tipo) {
      throw new BadRequestException('Tipo de vínculo no válido');
    }

    return value;
  }
}

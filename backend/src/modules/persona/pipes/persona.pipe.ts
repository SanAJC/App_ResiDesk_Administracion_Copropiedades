import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service.js';
import { UpdatePersonaDto } from '../dto/persona.js';
import { normalizarDocumento } from '../utils/documento.js';

@Injectable()
export class PersonaPipe implements PipeTransform {
  constructor(private readonly prisma: PrismaService) {}

  async transform(value: UpdatePersonaDto) {
    const data: UpdatePersonaDto = {
      ...value,
      // Sin documento queda en null: la base permite varias personas sin documento
      numero_documento:
        value.numero_documento === undefined
          ? undefined
          : normalizarDocumento(value.numero_documento ?? '') || null,
      nombres: value.nombres?.trim(),
      apellidos: value.apellidos?.trim(),
      // undefined no cambia el campo; vacío o null lo borra
      telefono: value.telefono === undefined ? undefined : value.telefono?.trim() || null,
      correo: value.correo === null ? null : value.correo?.toLowerCase(),
    };

    if (data.nombres === '') {
      throw new BadRequestException('Los nombres no pueden estar vacíos');
    }
    if (data.tipo_documento_id !== undefined) {
      const tipo = await this.prisma.tipo_documento.findUnique({
        where: { id: data.tipo_documento_id },
      });
      if (!tipo) {
        throw new BadRequestException('Tipo de documento no válido');
      }
    }

    return data;
  }
}

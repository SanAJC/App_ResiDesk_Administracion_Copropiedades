import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service.js';
import { UpdatePersonaDto } from '../dto/persona.js';
import { normalizarDocumento } from '../utils/documento.js';

@Injectable()
export class PersonaPipe implements PipeTransform {
  constructor(private readonly prisma: PrismaService) {}

  async transform<T extends UpdatePersonaDto>(value: T): Promise<T> {
    const data: T = {
      ...value,
      numero_documento:
        value.numero_documento === undefined
          ? undefined
          : normalizarDocumento(value.numero_documento),
      nombres: value.nombres?.trim(),
      apellidos: value.apellidos?.trim(),
      // undefined no cambia el campo; vacío o null lo borra
      telefono: value.telefono === undefined ? undefined : value.telefono?.trim() || null,
      correo: value.correo === null ? null : value.correo?.toLowerCase(),
    };

    if (data.numero_documento === '' || data.nombres === '' || data.apellidos === '') {
      throw new BadRequestException('Documento, nombres y apellidos no pueden estar vacíos');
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

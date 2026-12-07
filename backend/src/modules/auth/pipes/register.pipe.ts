import { BadRequestException, ConflictException, Injectable, PipeTransform } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service.js';
import { RegisterDto } from '../dto/register.js';

const MAX_SMALLINT = 32767; // tipo_documento.id es smallint

/** Normaliza el registro y revisa contra la base. Corre después del ValidationPipe global. */
@Injectable()
export class RegisterPipe implements PipeTransform<RegisterDto, Promise<RegisterDto>> {
  constructor(private readonly prisma: PrismaService) {}

  async transform(value: RegisterDto): Promise<RegisterDto> {
    const data: RegisterDto = {
      ...value,
      email: value.email.toLowerCase(),
      numero_documento: value.numero_documento.trim(),
      nombres: value.nombres.trim(),
      apellidos: value.apellidos.trim(),
      telefono: value.telefono?.trim() || undefined,
    };

    if (!data.numero_documento || !data.nombres || !data.apellidos) {
      throw new BadRequestException('Documento, nombres y apellidos son obligatorios');
    }

    const tipoDocumento =
      data.tipo_documento_id <= MAX_SMALLINT &&
      (await this.prisma.tipo_documento.findUnique({ where: { id: data.tipo_documento_id } }));
    if (!tipoDocumento) {
      throw new BadRequestException('Tipo de documento no válido');
    }

    const [usuario, persona] = await Promise.all([
      this.prisma.usuario.findUnique({
        where: { correo_login: data.email },
        select: { id: true },
      }),
      this.prisma.persona.findUnique({
        where: {
          tipo_documento_id_numero_documento: {
            tipo_documento_id: data.tipo_documento_id,
            numero_documento: data.numero_documento,
          },
        },
        select: { id: true },
      }),
    ]);

    if (usuario) {
      throw new ConflictException('El correo ya está registrado');
    }
    if (persona) {
      throw new ConflictException('El documento ya está registrado');
    }

    return data;
  }
}

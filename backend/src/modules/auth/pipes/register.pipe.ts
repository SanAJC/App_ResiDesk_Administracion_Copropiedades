import { BadRequestException, ConflictException, Injectable, PipeTransform } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service.js';
import { normalizarDocumento } from '../../persona/utils/documento.js';
import { RegisterDto } from '../dto/register.js';

const MAX_SMALLINT = 32767; 


// completar_documento: la persona la cargó la administradora sin documento y ahora lo escribe ella
export type Registro = RegisterDto & {
  copropiedad_id: number;
  persona_id?: number;
  completar_documento?: boolean;
};

/** Normaliza el registro y revisa contra la base. Corre después del ValidationPipe global. */
@Injectable()
export class RegisterPipe implements PipeTransform<RegisterDto, Promise<Registro>> {
  constructor(private readonly prisma: PrismaService) {}

  async transform(value: RegisterDto): Promise<Registro> {
    // Se revisa primero: sin un código real no se puede averiguar qué correos o documentos existen
    const copropiedad = await this.prisma.copropiedad.findUnique({
      where: { codigo_registro: value.codigo_copropiedad.replace(/[\s-]/g, '').toUpperCase() },
      select: { id: true, activa: true },
    });
    if (!copropiedad?.activa) {
      throw new BadRequestException('Código de copropiedad no válido');
    }

    const data: Registro = {
      ...value,
      copropiedad_id: copropiedad.id,
      email: value.email.toLowerCase(),
      numero_documento: normalizarDocumento(value.numero_documento),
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
        select: { id: true, correo: true, usuario: { select: { id: true } } },
      }),
    ]);

    if (usuario) {
      throw new ConflictException('El correo ya está registrado');
    }
    if (!persona) {
      // Una persona cargada sin documento se activa por su correo
      const precargada = await this.prisma.persona.findFirst({
        where: {
          correo: data.email,
          numero_documento: null,
          usuario: null,
          unidad_persona: {
            some: { fecha_fin: null, unidad: { copropiedad_id: copropiedad.id } },
          },
        },
        select: { id: true },
      });
      return precargada ? { ...data, persona_id: precargada.id, completar_documento: true } : data;
    }
    if (persona.usuario) {
      throw new ConflictException('El documento ya está registrado');
    }
    // La cargó la administradora: solo la activa quien tenga el mismo correo
    if (persona.correo?.toLowerCase() !== data.email) {
      throw new ConflictException('Los datos no coinciden, comunícate con la administración');
    }

    return { ...data, persona_id: persona.id };
  }
}

import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service.js';
import { Rol } from '../../generated/prisma/enums.js';
import { CreateUnidadPersonaDto, UpdateUnidadPersonaDto } from './dto/unidad_persona.js';
import { aTexto, hoy } from './utils/fecha.js';

const DETALLE = {
  persona: {
    select: {
      nombres: true,
      apellidos: true,
      numero_documento: true,
      correo: true,
      telefono: true,
      tipo_documento: { select: { codigo: true } },
    },
  },
  tipo_vinculo: { select: { nombre: true } },
} as const;

@Injectable()
export class UnidadPersonaService {
  constructor(private readonly prisma: PrismaService) {}

  async create(copropiedadId: number, unidad_id: number, data: CreateUnidadPersonaDto) {
    await this.validarUnidad(copropiedadId, unidad_id);

    const { persona_id, tipo_vinculo_id, es_principal = false } = data;
    const fecha_inicio = data.fecha_inicio ?? hoy();
    await this.validarVigente(unidad_id, persona_id, tipo_vinculo_id);

    const mismoDia = await this.prisma.unidad_persona.findUnique({
      where: {
        unidad_id_persona_id_tipo_vinculo_id_fecha_inicio: {
          unidad_id,
          persona_id,
          tipo_vinculo_id,
          fecha_inicio: new Date(fecha_inicio),
        },
      },
      select: { id: true },
    });
    if (mismoDia) {
      throw new ConflictException('Ya existe ese vínculo con la misma fecha de inicio');
    }

    const vinculo = await this.prisma.$transaction(async (tx) => {
      if (es_principal) {
        await tx.unidad_persona.updateMany({
          where: { unidad_id, es_principal: true },
          data: { es_principal: false },
        });
      }
      return tx.unidad_persona.create({
        data: {
          unidad_id,
          persona_id,
          tipo_vinculo_id,
          es_principal,
          fecha_inicio: new Date(fecha_inicio),
        },
        include: DETALLE,
      });
    });

    return this.respuesta(vinculo);
  }

  async findAll(copropiedadId: number, unidad_id: number, todos: boolean) {
    await this.validarUnidad(copropiedadId, unidad_id);
    const vinculos = await this.prisma.unidad_persona.findMany({
      where: { unidad_id, fecha_fin: todos ? undefined : null },
      include: DETALLE,
      orderBy: [{ es_principal: 'desc' }, { fecha_inicio: 'desc' }, { id: 'asc' }],
    });
    return vinculos.map((vinculo) => this.respuesta(vinculo));
  }

  async update(copropiedadId: number, unidad_id: number, id: number, data: UpdateUnidadPersonaDto) {
    const actual = await this.buscar(copropiedadId, unidad_id, id);
    const fecha_fin =
      data.fecha_fin === undefined
        ? actual.fecha_fin
        : data.fecha_fin === null
          ? null
          : new Date(data.fecha_fin);

    if (data.fecha_fin) {
      if (data.fecha_fin > hoy()) {
        throw new BadRequestException('La fecha de fin no puede ser futura');
      }
      if (data.fecha_fin < aTexto(actual.fecha_inicio)) {
        throw new BadRequestException('La fecha de fin no puede ser anterior a la de inicio');
      }
    }
    if (fecha_fin && data.es_principal) {
      throw new BadRequestException('Un vínculo terminado no puede ser principal');
    }
    if (!fecha_fin && actual.fecha_fin) {
      await this.validarVigente(unidad_id, actual.persona_id, actual.tipo_vinculo_id);
    }

    const vinculo = await this.prisma.$transaction(async (tx) => {
      if (data.es_principal) {
        await tx.unidad_persona.updateMany({
          where: { unidad_id, es_principal: true },
          data: { es_principal: false },
        });
      }
      return tx.unidad_persona.update({
        where: { id },
        // Al terminar el vínculo deja de ser el principal
        data: { fecha_fin, es_principal: fecha_fin ? false : data.es_principal },
        include: DETALLE,
      });
    });

    return this.respuesta(vinculo);
  }

  async remove(copropiedadId: number, unidad_id: number, id: number) {
    await this.buscar(copropiedadId, unidad_id, id);
    await this.prisma.unidad_persona.delete({ where: { id } });
  }

  /** Se registraron con el código de la copropiedad y aún no tienen unidad vigente en ella. */
  async sinUnidad(copropiedad_id: number) {
    const copropiedad = await this.prisma.copropiedad.findUnique({
      where: { id: copropiedad_id },
      select: { id: true },
    });
    if (!copropiedad) {
      throw new NotFoundException('Copropiedad no encontrada');
    }

    return this.prisma.persona.findMany({
      where: {
        usuario: {
          is: {
            rol: Rol.RESIDENTE,
            activo: true,
            usuario_copropiedad: { some: { copropiedad_id } },
          },
        },
        unidad_persona: { none: { fecha_fin: null, unidad: { copropiedad_id } } },
      },
      select: {
        id: true,
        nombres: true,
        apellidos: true,
        numero_documento: true,
        correo: true,
        telefono: true,
        tipo_documento: { select: { codigo: true } },
      },
      orderBy: [{ apellidos: 'asc' }, { nombres: 'asc' }, { id: 'asc' }],
    });
  }

  private async validarUnidad(copropiedad_id: number, id: number) {
    const unidad = await this.prisma.unidad.findUnique({
      where: { id, copropiedad_id },
      select: { id: true },
    });
    if (!unidad) {
      throw new NotFoundException('Unidad no encontrada');
    }
  }

  private async buscar(copropiedadId: number, unidad_id: number, id: number) {
    await this.validarUnidad(copropiedadId, unidad_id);
    const vinculo = await this.prisma.unidad_persona.findUnique({ where: { id, unidad_id } });
    if (!vinculo) {
      throw new NotFoundException('Vínculo no encontrado');
    }
    return vinculo;
  }

  private async validarVigente(unidad_id: number, persona_id: number, tipo_vinculo_id: number) {
    const vigente = await this.prisma.unidad_persona.findFirst({
      where: { unidad_id, persona_id, tipo_vinculo_id, fecha_fin: null },
      select: { id: true },
    });
    if (vigente) {
      throw new ConflictException('La persona ya tiene ese vínculo vigente en la unidad');
    }
  }

  private respuesta<T extends { fecha_inicio: Date; fecha_fin: Date | null }>(vinculo: T) {
    return {
      ...vinculo,
      fecha_inicio: aTexto(vinculo.fecha_inicio),
      fecha_fin: vinculo.fecha_fin && aTexto(vinculo.fecha_fin),
    };
  }
}

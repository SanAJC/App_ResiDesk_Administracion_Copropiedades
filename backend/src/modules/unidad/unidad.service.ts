import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service.js';
import { Prisma } from '../../generated/prisma/client.js';
import { CreateUnidadDto, UpdateUnidadDto } from './dto/unidad.js';

const DETALLE = { tipo_unidad: { select: { nombre: true } } } as const;

type Medidas = { coeficiente: Prisma.Decimal; area_m2: Prisma.Decimal | null };

@Injectable()
export class UnidadService {
  constructor(private readonly prisma: PrismaService) {}

  async create(copropiedad_id: number, data: CreateUnidadDto) {
    await this.validarCopropiedad(copropiedad_id);
    await this.validarCodigo(copropiedad_id, data.codigo);
    const unidad = await this.prisma.unidad.create({
      data: { ...data, copropiedad_id },
      include: DETALLE,
    });
    return this.respuesta(unidad);
  }

  async findAll(copropiedad_id: number) {
    await this.validarCopropiedad(copropiedad_id);
    const unidades = await this.prisma.unidad.findMany({
      where: { copropiedad_id },
      include: DETALLE,
      orderBy: { codigo: 'asc' },
    });
    return unidades.map((unidad) => this.respuesta(unidad));
  }

  async findOne(copropiedad_id: number, id: number) {
    const unidad = await this.prisma.unidad.findUnique({
      where: { id, copropiedad_id },
      include: DETALLE,
    });
    if (!unidad) {
      throw new NotFoundException('Unidad no encontrada');
    }
    return this.respuesta(unidad);
  }

  async update(copropiedad_id: number, id: number, data: UpdateUnidadDto) {
    await this.findOne(copropiedad_id, id);
    if (data.codigo) {
      await this.validarCodigo(copropiedad_id, data.codigo, id);
    }
    const unidad = await this.prisma.unidad.update({ where: { id }, data, include: DETALLE });
    return this.respuesta(unidad);
  }

  async remove(copropiedad_id: number, id: number) {
    await this.findOne(copropiedad_id, id);
    try {
      await this.prisma.unidad.delete({ where: { id } });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003') {
        throw new ConflictException('No se puede borrar: la unidad tiene información asociada');
      }
      throw error;
    }
  }

  private async validarCopropiedad(id: number) {
    const copropiedad = await this.prisma.copropiedad.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!copropiedad) {
      throw new NotFoundException('Copropiedad no encontrada');
    }
  }

  private async validarCodigo(copropiedad_id: number, codigo: string, id?: number) {
    const otra = await this.prisma.unidad.findUnique({
      where: { copropiedad_id_codigo: { copropiedad_id, codigo } },
      select: { id: true },
    });
    if (otra && otra.id !== id) {
      throw new ConflictException('El código ya existe en esta copropiedad');
    }
  }

  private respuesta<T extends Medidas>(unidad: T) {
    return {
      ...unidad,
      coeficiente: unidad.coeficiente.toNumber(),
      area_m2: unidad.area_m2?.toNumber() ?? null,
    };
  }
}

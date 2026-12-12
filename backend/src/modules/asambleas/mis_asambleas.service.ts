import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service.js';
import { Prisma } from '../../generated/prisma/client.js';
import { AccesoService } from '../persona/acceso.service.js';
import { AsistenciaDto, FiltroAsambleasDto } from './dto/asamblea.js';

const POR_PAGINA = 20;

const NOMBRE = { select: { id: true, nombre: true } } as const;

const BASE = {
  id: true,
  fecha_hora: true,
  lugar: true,
  enlace_virtual: true,
  tipo_asamblea: NOMBRE,
  modalidad_asamblea: NOMBRE,
  copropiedad: { select: { id: true, nombre: true } },
} satisfies Prisma.asambleaSelect;

@Injectable()
export class MisAsambleasService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly acceso: AccesoService,
  ) {}

  /** Asambleas de las copropiedades donde el residente tiene unidad. */
  async listar(usuario_id: number, filtro: FiltroAsambleasDto, proximas?: boolean) {
    const { unidades } = await this.acceso.unidadesDe(usuario_id);
    const pagina = filtro.pagina ?? 1;
    const where: Prisma.asambleaWhereInput = {
      copropiedad_id: { in: unidades.map((unidad) => unidad.copropiedad_id) },
      ...(proximas && { fecha_hora: { gte: new Date() } }),
    };

    const [total, asambleas] = await Promise.all([
      this.prisma.asamblea.count({ where }),
      this.prisma.asamblea.findMany({
        where,
        orderBy: { fecha_hora: 'desc' },
        skip: (pagina - 1) * POR_PAGINA,
        take: POR_PAGINA,
        select: {
          ...BASE,
          confirmacion_asistencia: {
            where: { unidad_id: { in: unidades.map((unidad) => unidad.id) } },
            select: { unidad_id: true, asistira: true },
          },
        },
      }),
    ]);

    return {
      total,
      pagina,
      por_pagina: POR_PAGINA,
      asambleas: asambleas.map(({ confirmacion_asistencia, ...asamblea }) => ({
        ...asamblea,
        mis_respuestas: confirmacion_asistencia,
      })),
    };
  }

  async detalle(usuario_id: number, id: number) {
    const { unidades } = await this.acceso.unidadesDe(usuario_id);
    const asamblea = await this.prisma.asamblea.findUnique({
      where: { id, copropiedad_id: { in: unidades.map((unidad) => unidad.copropiedad_id) } },
      select: {
        ...BASE,
        punto_orden_dia: { orderBy: { orden: 'asc' }, select: { orden: true, descripcion: true } },
        documento_asamblea: { orderBy: { id: 'asc' }, select: { id: true, nombre: true } },
        confirmacion_asistencia: {
          where: { unidad_id: { in: unidades.map((unidad) => unidad.id) } },
          select: { unidad_id: true, asistira: true, respondido_en: true },
        },
      },
    });
    if (!asamblea) {
      throw new NotFoundException('Asamblea no encontrada');
    }

    const { confirmacion_asistencia, copropiedad, ...resto } = asamblea;
    return {
      ...resto,
      copropiedad,
      // Las unidades del residente en esta copropiedad, con su respuesta si ya la dio
      mis_unidades: unidades
        .filter((unidad) => unidad.copropiedad_id === copropiedad.id)
        .map((unidad) => ({
          id: unidad.id,
          codigo: unidad.codigo,
          respuesta: confirmacion_asistencia.find((c) => c.unidad_id === unidad.id) ?? null,
        })),
    };
  }

  /** Una respuesta por unidad: responder de nuevo la cambia. */
  async confirmar(usuario_id: number, asamblea_id: number, data: AsistenciaDto) {
    const { persona_id, unidades } = await this.acceso.unidadesDe(usuario_id);
    const unidad = unidades.find((u) => u.id === data.unidad_id);
    if (!unidad) {
      throw new ForbiddenException('La unidad no es tuya');
    }

    const asamblea = await this.prisma.asamblea.findUnique({
      where: { id: asamblea_id, copropiedad_id: unidad.copropiedad_id },
      select: { fecha_hora: true },
    });
    if (!asamblea) {
      throw new NotFoundException('Asamblea no encontrada');
    }
    if (asamblea.fecha_hora <= new Date()) {
      throw new ConflictException('La asamblea ya pasó');
    }

    return this.prisma.confirmacion_asistencia.upsert({
      where: { asamblea_id_unidad_id: { asamblea_id, unidad_id: unidad.id } },
      create: { asamblea_id, unidad_id: unidad.id, persona_id, asistira: data.asistira },
      update: { persona_id, asistira: data.asistira, respondido_en: new Date() },
      select: { unidad_id: true, asistira: true, respondido_en: true },
    });
  }
}

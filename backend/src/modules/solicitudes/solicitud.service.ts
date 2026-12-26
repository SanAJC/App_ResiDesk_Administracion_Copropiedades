import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service.js';
import { Prisma } from '../../generated/prisma/client.js';
import { EstadoSolicitud, Rol } from '../../generated/prisma/enums.js';
import { AccesoService } from '../persona/acceso.service.js';
import {
  CreateSolicitudDto,
  FiltroBandejaDto,
  FiltroSolicitudesDto,
  NotaDto,
  ResponderDto,
} from './dto/solicitud.js';

const POR_PAGINA = 20;

const PERSONA = { select: { nombres: true, apellidos: true } } as const;

// Lo que muestran los listados y el inicio del detalle
const BASE = {
  id: true,
  radicado: true,
  estado: true,
  asunto: true,
  creado_en: true,
  vista_en: true,
  respondido_en: true,
  cerrado_en: true,
  categoria_solicitud: { select: { id: true, nombre: true } },
  unidad: {
    select: { id: true, codigo: true, copropiedad: { select: { id: true, nombre: true } } },
  },
  _count: { select: { adjunto_solicitud: true } },
} satisfies Prisma.solicitudSelect;

const ADJUNTOS = {
  select: { id: true, nombre_archivo: true, tipo_mime: true },
  orderBy: { id: 'asc' },
} as const;

const DETALLE_RESIDENTE = {
  ...BASE,
  descripcion: true,
  respuesta: true,
  adjunto_solicitud: ADJUNTOS,
} satisfies Prisma.solicitudSelect;

const DETALLE_ADMIN = {
  ...BASE,
  descripcion: true,
  respuesta: true,
  persona: { select: { nombres: true, apellidos: true, correo: true, telefono: true } },
  usuario: { select: { persona: PERSONA } },
  adjunto_solicitud: ADJUNTOS,
  seguimiento_solicitud: {
    orderBy: { id: 'asc' },
    select: { id: true, mensaje: true, creado_en: true, usuario: { select: { persona: PERSONA } } },
  },
} satisfies Prisma.solicitudSelect;

function contar(grupos: { estado: EstadoSolicitud; _count: { _all: number } }[]) {
  const estados = Object.fromEntries(Object.values(EstadoSolicitud).map((estado) => [estado, 0]));
  for (const grupo of grupos) {
    estados[grupo.estado] = grupo._count._all;
  }
  return estados;
}

@Injectable()
export class SolicitudService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly acceso: AccesoService,
  ) {}

  /** Un residente radica una solicitud a nombre de una de sus unidades. */
  async crear(usuario_id: number, data: CreateSolicitudDto) {
    const { persona_id, unidades } = await this.acceso.unidadesDe(usuario_id);
    if (!unidades.some((unidad) => unidad.id === data.unidad_id)) {
      throw new ForbiddenException('La unidad no es tuya');
    }

    const asunto = data.asunto.trim();
    const descripcion = data.descripcion.trim();
    if (asunto === '' || descripcion === '') {
      throw new BadRequestException('Asunto y descripción no pueden estar vacíos');
    }
    const categoria = await this.prisma.categoria_solicitud.findUnique({
      where: { id: data.categoria_solicitud_id },
      select: { id: true },
    });
    if (!categoria) {
      throw new BadRequestException('Categoría no válida');
    }

    const { categoria_solicitud, _count, ...solicitud } = await this.prisma.solicitud.create({
      data: {
        unidad_id: data.unidad_id,
        persona_id,
        categoria_solicitud_id: data.categoria_solicitud_id,
        asunto,
        descripcion,
      },
      select: BASE,
    });
    return { ...solicitud, categoria: categoria_solicitud, fotos: _count.adjunto_solicitud };
  }

  /** Historial de las unidades del residente. */
  async delResidente(usuario_id: number, filtro: FiltroSolicitudesDto) {
    const { unidades } = await this.acceso.unidadesDe(usuario_id);
    const pagina = filtro.pagina ?? 1;
    const where: Prisma.solicitudWhereInput = {
      unidad_id: { in: unidades.map((unidad) => unidad.id) },
      estado: filtro.estado,
      categoria_solicitud_id: filtro.categoriaId,
    };

    const [total, filas] = await Promise.all([
      this.prisma.solicitud.count({ where }),
      this.prisma.solicitud.findMany({
        where,
        orderBy: { id: 'desc' },
        skip: (pagina - 1) * POR_PAGINA,
        take: POR_PAGINA,
        select: BASE,
      }),
    ]);
    return {
      total,
      pagina,
      por_pagina: POR_PAGINA,
      solicitudes: filas.map(({ categoria_solicitud, _count, ...fila }) => ({
        ...fila,
        categoria: categoria_solicitud,
        fotos: _count.adjunto_solicitud,
      })),
    };
  }

  /** Bandeja única de la administradora, con los conteos por estado del filtro elegido. */
  async bandeja(filtro: FiltroBandejaDto) {
    const pagina = filtro.pagina ?? 1;
    const base: Prisma.solicitudWhereInput = {
      categoria_solicitud_id: filtro.categoriaId,
      ...(filtro.copropiedadId && { unidad: { copropiedad_id: filtro.copropiedadId } }),
    };

    const [total, filas, grupos] = await Promise.all([
      this.prisma.solicitud.count({ where: { ...base, estado: filtro.estado } }),
      this.prisma.solicitud.findMany({
        where: { ...base, estado: filtro.estado },
        orderBy: { id: 'desc' },
        skip: (pagina - 1) * POR_PAGINA,
        take: POR_PAGINA,
        select: { ...BASE, persona: PERSONA },
      }),
      this.prisma.solicitud.groupBy({ by: ['estado'], where: base, _count: { _all: true } }),
    ]);
    return {
      total,
      pagina,
      por_pagina: POR_PAGINA,
      estados: contar(grupos),
      solicitudes: filas.map(({ categoria_solicitud, _count, ...fila }) => ({
        ...fila,
        categoria: categoria_solicitud,
        fotos: _count.adjunto_solicitud,
      })),
    };
  }

  /** El residente ve las de sus unidades; la administradora, todas y con las notas internas. */
  async findOne(usuario_id: number, rol: Rol, id: number) {
    if (rol === Rol.RESIDENTE) {
      return this.detalleResidente(usuario_id, id);
    }
    return this.detalleAdmin(id);
  }

  /** Pasa de RADICADA a EN_GESTION y deja constancia de quién la vio. */
  async marcarVista(id: number, usuario_id: number) {
    await this.transicion(
      id,
      [EstadoSolicitud.RADICADA],
      { estado: EstadoSolicitud.EN_GESTION, vista_en: new Date(), asignado_a: usuario_id },
      'La solicitud ya fue vista',
    );
    return this.detalleAdmin(id);
  }

  /** Respuesta fija: una sola, y visible para el residente. */
  async responder(id: number, data: ResponderDto) {
    const respuesta = data.respuesta.trim();
    if (respuesta === '') {
      throw new BadRequestException('La respuesta no puede estar vacía');
    }
    await this.transicion(
      id,
      [EstadoSolicitud.EN_GESTION],
      { estado: EstadoSolicitud.RESPONDIDA, respuesta, respondido_en: new Date() },
      'Solo se responde una solicitud en gestión: márcala como vista primero. La respuesta es una sola',
    );
    return this.detalleAdmin(id);
  }

  async cerrar(id: number) {
    await this.transicion(
      id,
      [EstadoSolicitud.EN_GESTION, EstadoSolicitud.RESPONDIDA],
      { estado: EstadoSolicitud.CERRADA, cerrado_en: new Date() },
      'Solo se cierra una solicitud ya vista y que no esté cerrada',
    );
    return this.detalleAdmin(id);
  }

  /** Nota interna: el residente nunca la ve. */
  async agregarNota(id: number, usuario_id: number, data: NotaDto) {
    const solicitud = await this.prisma.solicitud.findUnique({ where: { id }, select: { estado: true } });
    if (!solicitud) {
      throw new NotFoundException('Solicitud no encontrada');
    }
    if (solicitud.estado === EstadoSolicitud.CERRADA) {
      throw new ConflictException('La solicitud está cerrada');
    }
    const mensaje = data.mensaje.trim();
    if (mensaje === '') {
      throw new BadRequestException('La nota no puede estar vacía');
    }

    return this.prisma.seguimiento_solicitud.create({
      data: { solicitud_id: id, usuario_id, mensaje },
      select: { id: true, mensaje: true, creado_en: true },
    });
  }

  // El cambio va en una sola operación condicional: dos clics no la aplican dos veces
  private async transicion(
    id: number,
    desde: EstadoSolicitud[],
    data: Prisma.solicitudUncheckedUpdateManyInput,
    conflicto: string,
  ) {
    const { count } = await this.prisma.solicitud.updateMany({
      where: { id, estado: { in: desde } },
      data,
    });
    if (count === 0) {
      const existe = await this.prisma.solicitud.findUnique({ where: { id }, select: { id: true } });
      if (!existe) {
        throw new NotFoundException('Solicitud no encontrada');
      }
      throw new ConflictException(conflicto);
    }
  }

  private async detalleResidente(usuario_id: number, id: number) {
    const { unidades } = await this.acceso.unidadesDe(usuario_id);
    const solicitud = await this.prisma.solicitud.findUnique({
      where: { id, unidad_id: { in: unidades.map((unidad) => unidad.id) } },
      select: DETALLE_RESIDENTE,
    });
    if (!solicitud) {
      throw new NotFoundException('Solicitud no encontrada');
    }

    const { categoria_solicitud, _count, adjunto_solicitud, ...resto } = solicitud;
    return {
      ...resto,
      categoria: categoria_solicitud,
      fotos: _count.adjunto_solicitud,
      adjuntos: adjunto_solicitud,
    };
  }

  private async detalleAdmin(id: number) {
    const solicitud = await this.prisma.solicitud.findUnique({ where: { id }, select: DETALLE_ADMIN });
    if (!solicitud) {
      throw new NotFoundException('Solicitud no encontrada');
    }

    const { categoria_solicitud, _count, usuario, adjunto_solicitud, seguimiento_solicitud, ...resto } = solicitud;
    return {
      ...resto,
      categoria: categoria_solicitud,
      fotos: _count.adjunto_solicitud,
      atendida_por: usuario?.persona ?? null,
      adjuntos: adjunto_solicitud,
      notas: seguimiento_solicitud.map(({ usuario: autor, ...nota }) => ({
        ...nota,
        autor: autor?.persona ?? null,
      })),
    };
  }
}

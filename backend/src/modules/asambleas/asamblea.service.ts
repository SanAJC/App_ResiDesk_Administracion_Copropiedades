import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDisk, StorageDisk } from '@nestjs/storage';
import { PrismaService } from '../../database/prisma.service.js';
import { Prisma } from '../../generated/prisma/client.js';
import { AvisoService, DATOS_AVISO, recordatorioDado } from './aviso.service.js';
import { CreateAsambleaDto, FiltroAsambleasDto, UpdateAsambleaDto } from './dto/asamblea.js';
import { leerFecha, limpiar, numerarPuntos, validarModalidad } from './utils/validar.js';

const POR_PAGINA = 20;

const NOMBRE = { select: { id: true, nombre: true } } as const;

const LISTA = {
  id: true,
  fecha_hora: true,
  lugar: true,
  enlace_virtual: true,
  tipo_asamblea: NOMBRE,
  modalidad_asamblea: NOMBRE,
  _count: { select: { punto_orden_dia: true, documento_asamblea: true, confirmacion_asistencia: true } },
} satisfies Prisma.asambleaSelect;

const DETALLE = {
  id: true,
  copropiedad_id: true,
  fecha_hora: true,
  lugar: true,
  enlace_virtual: true,
  tipo_asamblea: NOMBRE,
  modalidad_asamblea: NOMBRE,
  punto_orden_dia: { orderBy: { orden: 'asc' }, select: { id: true, orden: true, descripcion: true } },
  documento_asamblea: { orderBy: { id: 'asc' }, select: { id: true, nombre: true } },
  confirmacion_asistencia: {
    orderBy: { unidad: { codigo: 'asc' } },
    select: { asistira: true, respondido_en: true, unidad: { select: { id: true, codigo: true } } },
  },
} satisfies Prisma.asambleaSelect;

@Injectable()
export class AsambleaService {
  constructor(
    private readonly prisma: PrismaService,
    @InjectDisk('asambleas') private readonly disco: StorageDisk,
    private readonly aviso: AvisoService,
  ) {}

  async create(copropiedad_id: number, usuario_id: number, data: CreateAsambleaDto) {
    const lugar = limpiar(data.lugar);
    const enlace_virtual = limpiar(data.enlace_virtual);
    validarModalidad(data.modalidad_asamblea_id, lugar, enlace_virtual);
    const fecha_hora = this.fechaFutura(data.fecha_hora);
    const puntos = numerarPuntos(data.orden_dia ?? []);
    await this.buscarCopropiedad(copropiedad_id);

    const creada = await this.prisma.asamblea.create({
      data: {
        copropiedad_id,
        tipo_asamblea_id: data.tipo_asamblea_id,
        modalidad_asamblea_id: data.modalidad_asamblea_id,
        fecha_hora,
        lugar,
        enlace_virtual,
        creado_por: usuario_id,
        punto_orden_dia: { create: puntos },
        recordatorio_enviado_en: recordatorioDado(fecha_hora),
      },
      select: DATOS_AVISO,
    });
    // Sin await: la administradora no espera a que salgan las notificaciones
    void this.aviso.avisar(creada, 'nueva');
    return this.findOne(copropiedad_id, creada.id);
  }

  async findAll(copropiedad_id: number, filtro: FiltroAsambleasDto, proximas?: boolean) {
    await this.buscarCopropiedad(copropiedad_id);
    const pagina = filtro.pagina ?? 1;
    const where: Prisma.asambleaWhereInput = {
      copropiedad_id,
      ...(proximas && { fecha_hora: { gte: new Date() } }),
    };

    const [total, asambleas] = await Promise.all([
      this.prisma.asamblea.count({ where }),
      this.prisma.asamblea.findMany({
        where,
        orderBy: { fecha_hora: 'desc' },
        skip: (pagina - 1) * POR_PAGINA,
        take: POR_PAGINA,
        select: LISTA,
      }),
    ]);

    return {
      total,
      pagina,
      por_pagina: POR_PAGINA,
      asambleas: asambleas.map(({ _count, ...asamblea }) => ({
        ...asamblea,
        puntos: _count.punto_orden_dia,
        documentos: _count.documento_asamblea,
        respuestas: _count.confirmacion_asistencia,
      })),
    };
  }

  async findOne(copropiedad_id: number, id: number) {
    const [asamblea, unidades] = await Promise.all([
      this.prisma.asamblea.findUnique({ where: { id, copropiedad_id }, select: DETALLE }),
      this.prisma.unidad.count({ where: { copropiedad_id } }),
    ]);
    if (!asamblea) {
      throw new NotFoundException('Asamblea no encontrada');
    }

    const { confirmacion_asistencia: confirmaciones, ...resto } = asamblea;
    const asistiran = confirmaciones.filter((c) => c.asistira).length;
    return {
      ...resto,
      resumen: {
        unidades,
        asistiran,
        no_asistiran: confirmaciones.length - asistiran,
        sin_responder: unidades - confirmaciones.length,
      },
      confirmaciones: confirmaciones.map(({ unidad, ...c }) => ({ ...c, unidad: unidad.codigo })),
    };
  }

  async update(copropiedad_id: number, id: number, data: UpdateAsambleaDto) {
    const actual = await this.prisma.asamblea.findUnique({
      where: { id, copropiedad_id },
      select: { modalidad_asamblea_id: true, lugar: true, enlace_virtual: true, fecha_hora: true },
    });
    if (!actual) {
      throw new NotFoundException('Asamblea no encontrada');
    }

    // Lo que no se envía se conserva; null borra
    const lugar = data.lugar === undefined ? actual.lugar : limpiar(data.lugar);
    const enlace_virtual = data.enlace_virtual === undefined ? actual.enlace_virtual : limpiar(data.enlace_virtual);
    const modalidad = data.modalidad_asamblea_id ?? actual.modalidad_asamblea_id;
    validarModalidad(modalidad, lugar, enlace_virtual);
    const fecha_hora = data.fecha_hora === undefined ? undefined : this.fechaFutura(data.fecha_hora);
    const puntos = data.orden_dia === undefined ? undefined : numerarPuntos(data.orden_dia);

    // Con fecha nueva el recordatorio se programa de nuevo
    const cambiaFecha = fecha_hora !== undefined && fecha_hora.getTime() !== actual.fecha_hora.getTime();
    const editada = await this.prisma.asamblea.update({
      where: { id },
      data: {
        ...(cambiaFecha && { recordatorio_enviado_en: recordatorioDado(fecha_hora) }),
        tipo_asamblea_id: data.tipo_asamblea_id,
        modalidad_asamblea_id: data.modalidad_asamblea_id,
        fecha_hora,
        lugar,
        enlace_virtual,
        ...(puntos && { punto_orden_dia: { deleteMany: {}, create: puntos } }),
      },
      select: DATOS_AVISO,
    });
    if (Object.values(data).some((valor) => valor !== undefined)) {
      void this.aviso.avisar(editada, 'cambio');
    }
    return this.findOne(copropiedad_id, id);
  }

  async remove(copropiedad_id: number, id: number) {
    const asamblea = await this.prisma.asamblea.findUnique({
      where: { id, copropiedad_id },
      select: { ...DATOS_AVISO, documento_asamblea: { select: { url: true } } },
    });
    if (!asamblea) {
      throw new NotFoundException('Asamblea no encontrada');
    }

    await this.prisma.asamblea.delete({ where: { id } });
    void this.aviso.avisar(asamblea, 'cancelada');
    await Promise.all(asamblea.documento_asamblea.map((documento) => this.disco.delete(documento.url)));
  }

  private fechaFutura(texto: string) {
    const fecha = leerFecha(texto);
    if (fecha <= new Date()) {
      throw new BadRequestException('La fecha de la asamblea debe ser futura');
    }
    return fecha;
  }

  private async buscarCopropiedad(id: number) {
    const copropiedad = await this.prisma.copropiedad.findUnique({ where: { id }, select: { id: true } });
    if (!copropiedad) {
      throw new NotFoundException('Copropiedad no encontrada');
    }
  }
}

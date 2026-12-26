import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service.js';
import { EstadoEnvio } from '../../generated/prisma/enums.js';
import { MailService } from '../../mail/mail.service.js';
import { CreateEnvioDto, FiltroVistaPreviaDto } from './dto/envio.js';
import { MorososService } from './morosos.service.js';
import { enBogota } from './utils/tiempo.js';

const POR_PAGINA = 20;
const CORREOS_POR_PAGINA = 100;

function contar(grupos: { estado: EstadoEnvio; _count: { _all: number } }[]) {
  const estados = Object.fromEntries(Object.values(EstadoEnvio).map((estado) => [estado, 0]));
  for (const grupo of grupos) {
    estados[grupo.estado] = grupo._count._all;
  }
  return estados;
}

@Injectable()
export class EnvioService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly morosos: MorososService,
    private readonly mail: MailService,
  ) {}

  /** Envío manual: deja los correos en cola; salen en el siguiente ciclo, respetando los topes. */
  async crearManual(copropiedad_id: number, usuario_id: number, data: CreateEnvioDto) {
    const resultado = await this.buscarMorosos(copropiedad_id, data);
    if (resultado.destinatarios.length === 0) {
      throw new ConflictException(
        'Ninguna de las unidades tiene un propietario principal con correo',
      );
    }

    const lote = await this.crearLote({
      copropiedad_id,
      creado_por: usuario_id,
      destinatarios: resultado.destinatarios,
    });
    return {
      lote_id: lote.id,
      destinatarios: resultado.destinatarios.length,
      sin_correo: resultado.sin_correo,
      sin_propietario: resultado.sin_propietario,
    };
  }

  /** Lo que se enviaría con ese filtro, sin enviar ni guardar nada: la unidad, su propietario y su deuda. */
  async vistaPrevia(copropiedad_id: number, filtro: FiltroVistaPreviaDto) {
    const { fecha_corte, detalle } = await this.buscarMorosos(copropiedad_id, filtro);
    return { fecha_corte, unidades: detalle };
  }

  // Valida el filtro y busca los morosos; la vista previa y el envío usan la misma búsqueda
  private async buscarMorosos(copropiedad_id: number, data: CreateEnvioDto) {
    await this.validarCopropiedad(copropiedad_id);
    if (data.dias_mora_hasta != null && data.dias_mora_hasta < (data.dias_mora_desde ?? 1)) {
      throw new BadRequestException('dias_mora_hasta no puede ser menor que dias_mora_desde');
    }

    const resultado = await this.morosos.buscar(copropiedad_id, {
      dias_mora_desde: data.dias_mora_desde ?? 1,
      dias_mora_hasta: data.dias_mora_hasta,
      prefijo: data.prefijo?.trim().toUpperCase() || undefined,
      unidad_ids: data.unidad_ids,
    });
    if (resultado.error) {
      throw new ConflictException(
        {
          sin_cartera: 'La copropiedad no tiene una cartera cargada',
          desactualizada: 'La última cartera tiene más de 35 días: carga una nueva antes de enviar',
          sin_morosos: 'Ninguna unidad en mora cumple el filtro',
        }[resultado.error],
      );
    }
    return resultado;
  }

  // El lote y sus correos pendientes se guardan en una sola operación
  crearLote(data: {
    copropiedad_id: number;
    regla_recordatorio_id?: number;
    creado_por?: number;
    destinatarios: { persona_id: number; correo_destino: string }[];
  }) {
    const { destinatarios, ...lote } = data;
    return this.prisma.envio_lote.create({
      data: {
        ...lote,
        envio_correo: { createMany: { data: destinatarios } },
      },
      select: { id: true },
    });
  }

  async findAll(copropiedad_id: number, pagina = 1) {
    await this.validarCopropiedad(copropiedad_id);
    const [total, lotes] = await Promise.all([
      this.prisma.envio_lote.count({ where: { copropiedad_id } }),
      this.prisma.envio_lote.findMany({
        where: { copropiedad_id },
        orderBy: { id: 'desc' },
        skip: (pagina - 1) * POR_PAGINA,
        take: POR_PAGINA,
        select: {
          id: true,
          programado_para: true,
          regla_recordatorio: { select: { nombre: true } },
        },
      }),
    ]);

    // Los conteos de todos los lotes de la página en una sola consulta
    const grupos = await this.prisma.envio_correo.groupBy({
      by: ['envio_lote_id', 'estado'],
      where: { envio_lote_id: { in: lotes.map((lote) => lote.id) } },
      _count: { _all: true },
    });

    return {
      total,
      pagina,
      por_pagina: POR_PAGINA,
      lotes: lotes.map((lote) => ({
        ...lote,
        estados: contar(grupos.filter((grupo) => grupo.envio_lote_id === lote.id)),
      })),
    };
  }

  async findOne(copropiedad_id: number, id: number, pagina = 1) {
    const lote = await this.prisma.envio_lote.findUnique({
      where: { id, copropiedad_id },
      select: {
        id: true,
        programado_para: true,
        regla_recordatorio: { select: { nombre: true } },
      },
    });
    if (!lote) {
      throw new NotFoundException('Envío no encontrado');
    }

    const [grupos, correos] = await Promise.all([
      this.prisma.envio_correo.groupBy({
        by: ['estado'],
        where: { envio_lote_id: id },
        _count: { _all: true },
      }),
      this.prisma.envio_correo.findMany({
        where: { envio_lote_id: id },
        orderBy: { id: 'asc' },
        skip: (pagina - 1) * CORREOS_POR_PAGINA,
        take: CORREOS_POR_PAGINA,
        select: {
          id: true,
          estado: true,
          correo_destino: true,
          enviado_en: true,
          abierto_en: true,
          error: true,
          persona: { select: { nombres: true, apellidos: true } },
        },
      }),
    ]);

    const estados = contar(grupos);
    return {
      ...lote,
      estados,
      total: Object.values(estados).reduce((suma, n) => suma + n, 0),
      pagina,
      por_pagina: CORREOS_POR_PAGINA,
      correos: correos.map((correo) => ({ ...correo, id: Number(correo.id) })),
    };
  }

  /** Lo que muestra la UI: cuántos se han enviado, cuánto cupo queda y cuántos esperan. */
  async resumen(copropiedad_id?: number) {
    if (copropiedad_id) {
      await this.validarCopropiedad(copropiedad_id);
    }
    const { inicioDia, inicioMes } = enBogota();
    const { diario, mensual } = this.mail.limites;

    // Los topes son de toda la cuenta de Resend; los estados, del filtro elegido
    const [hoy, mes, grupos] = await Promise.all([
      this.prisma.envio_correo.count({ where: { enviado_en: { gte: inicioDia } } }),
      this.prisma.envio_correo.count({ where: { enviado_en: { gte: inicioMes } } }),
      this.prisma.envio_correo.groupBy({
        by: ['estado'],
        where: copropiedad_id ? { envio_lote: { copropiedad_id } } : {},
        _count: { _all: true },
      }),
    ]);

    const estados = contar(grupos);
    return {
      enviados_hoy: hoy,
      limite_diario: diario,
      enviados_mes: mes,
      limite_mensual: mensual,
      pendientes: estados.PENDIENTE,
      dias_estimados: Math.ceil(estados.PENDIENTE / diario),
      estados,
    };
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
}

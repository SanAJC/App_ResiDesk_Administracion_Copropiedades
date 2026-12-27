import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service.js';
import { EstadoReserva, EstadoSolicitud } from '../../generated/prisma/enums.js';
import { enBogota } from '../recordatorios/utils/tiempo.js';
import { CarteraPanelService } from './cartera_panel.service.js';

const PROXIMAS_RESERVAS = 5;
const SEMANA_MS = 7 * 86_400_000;

const porcentaje = (parte: number, total: number) =>
  total > 0 ? Math.round((parte * 100) / total) : null;

@Injectable()
export class PanelService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cartera: CarteraPanelService,
  ) {}

  async resumen(copropiedad_id?: number) {
    const copropiedades = await this.prisma.copropiedad.findMany({
      where: copropiedad_id ? { id: copropiedad_id } : { activa: true },
      select: { id: true },
    });
    if (copropiedad_id && copropiedades.length === 0) {
      throw new NotFoundException('Copropiedad no encontrada');
    }
    const ids = copropiedades.map((copropiedad) => copropiedad.id);

    // Con correo = su propietario principal vigente tiene correo, igual que al enviar recordatorios
    const [unidades, conCorreo] = await Promise.all([
      this.prisma.unidad.count({ where: { copropiedad_id: { in: ids } } }),
      this.prisma.unidad.count({
        where: {
          copropiedad_id: { in: ids },
          unidad_persona: {
            some: { es_principal: true, fecha_fin: null, persona: { correo: { not: null } } },
          },
        },
      }),
    ]);
    const [cartera, reservas, solicitudes, asamblea] = await Promise.all([
      this.cartera.resumen(ids, unidades),
      this.reservas(ids),
      this.solicitudes(ids),
      this.asamblea(ids),
    ]);

    return {
      copropiedades: ids.length,
      unidades,
      unidades_con_correo: conCorreo,
      porcentaje_con_correo: porcentaje(conCorreo, unidades),
      cartera,
      reservas,
      solicitudes,
      asamblea,
    };
  }

  private async reservas(ids: number[]) {
    const ahora = new Date();
    const deEllas = { unidad: { copropiedad_id: { in: ids } } };
    const [aprobadas, pendientes, proximas] = await Promise.all([
      this.prisma.reserva.count({
        where: {
          ...deEllas,
          estado: EstadoReserva.APROBADA,
          inicio: { gte: ahora, lt: new Date(ahora.getTime() + SEMANA_MS) },
        },
      }),
      this.prisma.reserva.count({
        where: { ...deEllas, estado: EstadoReserva.PENDIENTE, inicio: { gte: ahora } },
      }),
      this.prisma.reserva.findMany({
        where: {
          ...deEllas,
          estado: { in: [EstadoReserva.APROBADA, EstadoReserva.PENDIENTE] },
          inicio: { gte: ahora },
        },
        orderBy: { inicio: 'asc' },
        take: PROXIMAS_RESERVAS,
        select: {
          id: true,
          inicio: true,
          fin: true,
          estado: true,
          zona_comun: { select: { nombre: true } },
          unidad: { select: { codigo: true, copropiedad: { select: { nombre: true } } } },
        },
      }),
    ]);

    return {
      aprobadas_semana: aprobadas,
      pendientes,
      proximas: proximas.map(({ zona_comun, unidad, ...reserva }) => ({
        ...reserva,
        zona: zona_comun.nombre,
        unidad: unidad.codigo,
        copropiedad: unidad.copropiedad.nombre,
      })),
    };
  }

  private async solicitudes(ids: number[]) {
    const deEllas = { unidad: { copropiedad_id: { in: ids } } };
    const delMes = { ...deEllas, creado_en: { gte: enBogota().inicioMes } };
    const [abiertas, sinVer, radicadas, cerradas] = await Promise.all([
      this.prisma.solicitud.count({
        where: { ...deEllas, estado: { not: EstadoSolicitud.CERRADA } },
      }),
      this.prisma.solicitud.count({ where: { ...deEllas, estado: EstadoSolicitud.RADICADA } }),
      this.prisma.solicitud.count({ where: delMes }),
      this.prisma.solicitud.count({ where: { ...delMes, estado: EstadoSolicitud.CERRADA } }),
    ]);

    return {
      abiertas,
      sin_ver: sinVer,
      porcentaje_cerradas_mes: porcentaje(cerradas, radicadas),
    };
  }

  private async asamblea(ids: number[]) {
    const proxima = await this.prisma.asamblea.findFirst({
      where: { copropiedad_id: { in: ids }, fecha_hora: { gte: new Date() } },
      orderBy: { fecha_hora: 'asc' },
      select: {
        id: true,
        fecha_hora: true,
        tipo_asamblea: { select: { nombre: true } },
        copropiedad: { select: { nombre: true, _count: { select: { unidad: true } } } },
        confirmacion_asistencia: { select: { asistira: true } },
      },
    });
    if (!proxima) {
      return null;
    }

    const { tipo_asamblea, copropiedad, confirmacion_asistencia, ...asamblea } = proxima;
    const asistiran = confirmacion_asistencia.filter((c) => c.asistira).length;
    return {
      ...asamblea,
      tipo: tipo_asamblea.nombre,
      copropiedad: copropiedad.nombre,
      unidades: copropiedad._count.unidad,
      asistiran,
      no_asistiran: confirmacion_asistencia.length - asistiran,
    };
  }
}

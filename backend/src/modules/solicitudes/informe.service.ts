import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service.js';
import { EstadoSolicitud } from '../../generated/prisma/enums.js';

const HORA = 3_600_000;

@Injectable()
export class InformeService {
  constructor(private readonly prisma: PrismaService) {}

  /** Resumen mensual para el consejo. Sin datos personales: solo el código de la unidad. */
  async mensual(copropiedad_id: number, mes: string) {
    // El mes va de día 1 a día 1 en hora de Bogotá (UTC-5)
    const [anio, numero] = mes.split('-').map(Number);
    const desde = new Date(Date.UTC(anio, numero - 1, 1, 5));
    const hasta = new Date(Date.UTC(anio, numero, 1, 5));

    const [copropiedad, solicitudes] = await Promise.all([
      this.prisma.copropiedad.findUnique({
        where: { id: copropiedad_id },
        select: { id: true, nombre: true, nit: true, logo_url: true },
      }),
      this.prisma.solicitud.findMany({
        where: { unidad: { copropiedad_id }, creado_en: { gte: desde, lt: hasta } },
        orderBy: { id: 'asc' },
        select: {
          radicado: true,
          creado_en: true,
          estado: true,
          cerrado_en: true,
          unidad: { select: { codigo: true } },
          categoria_solicitud: { select: { nombre: true } },
        },
      }),
    ]);
    if (!copropiedad) {
      throw new NotFoundException('Copropiedad no encontrada');
    }

    const porCategoria: Record<string, number> = {};
    const porEstado = Object.fromEntries(Object.values(EstadoSolicitud).map((estado) => [estado, 0]));
    let cerradas = 0;
    let horasCierre = 0;
    for (const solicitud of solicitudes) {
      const categoria = solicitud.categoria_solicitud.nombre;
      porCategoria[categoria] = (porCategoria[categoria] ?? 0) + 1;
      porEstado[solicitud.estado]++;
      if (solicitud.cerrado_en) {
        cerradas++;
        horasCierre += (solicitud.cerrado_en.getTime() - solicitud.creado_en.getTime()) / HORA;
      }
    }

    return {
      mes,
      copropiedad,
      // Estado de las solicitudes recibidas en el mes, a hoy
      resumen: {
        recibidas: solicitudes.length,
        cerradas,
        abiertas: solicitudes.length - cerradas,
        promedio_horas_cierre: cerradas === 0 ? null : Math.round((horasCierre / cerradas) * 10) / 10,
      },
      por_categoria: porCategoria,
      por_estado: porEstado,
      solicitudes: solicitudes.map(({ categoria_solicitud, unidad, cerrado_en, ...solicitud }) => ({
        ...solicitud,
        unidad: unidad.codigo,
        categoria: categoria_solicitud.nombre,
        cerrado_en,
      })),
    };
  }
}

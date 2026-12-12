import { Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { PrismaService } from '../../database/prisma.service.js';
import { Prisma } from '../../generated/prisma/client.js';
import { Rol } from '../../generated/prisma/enums.js';
import { PushService } from '../notificaciones/push.service.js';
import { hoy } from '../persona/utils/fecha.js';

const UN_DIA = 24 * 60 * 60 * 1000;

export const DATOS_AVISO = {
  id: true,
  copropiedad_id: true,
  fecha_hora: true,
  tipo_asamblea: { select: { nombre: true } },
  copropiedad: { select: { nombre: true } },
} satisfies Prisma.asambleaSelect;

type Asamblea = Prisma.asambleaGetPayload<{ select: typeof DATOS_AVISO }>;

const TITULOS = {
  nueva: 'Nueva asamblea',
  cambio: 'Cambios en la asamblea',
  cancelada: 'Asamblea cancelada',
  recordatorio: 'Recordatorio de asamblea',
};

/** Si falta menos de un día, el aviso de creación o cambio ya hace de recordatorio. */
export function recordatorioDado(fecha_hora: Date) {
  return fecha_hora.getTime() - Date.now() <= UN_DIA ? new Date() : null;
}

@Injectable()
export class AvisoService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly push: PushService,
  ) {}

  /** A los residentes con unidad en la copropiedad. De una asamblea que ya pasó no se avisa. */
  async avisar(asamblea: Asamblea, motivo: keyof typeof TITULOS) {
    if (asamblea.fecha_hora <= new Date()) {
      return;
    }
    const fecha = new Intl.DateTimeFormat('es-CO', {
      dateStyle: 'long',
      timeStyle: 'short',
      timeZone: 'America/Bogota',
    }).format(asamblea.fecha_hora);

    await this.push.enviar(
      {
        activo: true,
        rol: Rol.RESIDENTE,
        persona: {
          unidad_persona: {
            some: {
              unidad: { copropiedad_id: asamblea.copropiedad_id },
              OR: [{ fecha_fin: null }, { fecha_fin: { gte: new Date(hoy()) } }],
            },
          },
        },
      },
      {
        titulo: `${TITULOS[motivo]} · ${asamblea.copropiedad.nombre}`,
        cuerpo: `${asamblea.tipo_asamblea.nombre}: ${fecha}`,
        url: motivo === 'cancelada' ? '/asambleas' : `/asambleas/${asamblea.id}`,
        etiqueta: `asamblea-${asamblea.id}`,
      },
    );
  }

  @Cron('0 */10 * * * *', { name: 'recordatorio-asambleas' })
  async recordar() {
    const ahora = new Date();
    const pendientes = await this.prisma.asamblea.findMany({
      where: {
        recordatorio_enviado_en: null,
        fecha_hora: { gt: ahora, lte: new Date(ahora.getTime() + UN_DIA) },
      },
      select: DATOS_AVISO,
    });
    if (pendientes.length === 0) {
      return;
    }

    // Se marcan antes de enviar: es preferible perder un aviso a repetirlo cada 10 minutos
    await this.prisma.asamblea.updateMany({
      where: { id: { in: pendientes.map((asamblea) => asamblea.id) } },
      data: { recordatorio_enviado_en: ahora },
    });
    for (const asamblea of pendientes) {
      await this.avisar(asamblea, 'recordatorio');
    }
  }
}

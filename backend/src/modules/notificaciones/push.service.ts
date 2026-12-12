import { Injectable, Logger } from '@nestjs/common';
import { sendNotification } from 'web-push';
import { PrismaService } from '../../database/prisma.service.js';
import { Prisma } from '../../generated/prisma/client.js';

const TANDA = 50;

export interface Aviso {
  titulo: string;
  cuerpo: string;
  url: string;
  etiqueta: string;
}

@Injectable()
export class PushService {
  private readonly logger = new Logger(PushService.name);

  constructor(private readonly prisma: PrismaService) {
    if (!this.llaves()) {
      this.logger.warn('Sin llaves VAPID: las notificaciones están desactivadas');
    }
  }

  llaves() {
    const { VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT } = process.env;
    if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY || !VAPID_SUBJECT) {
      return null;
    }
    return { publicKey: VAPID_PUBLIC_KEY, privateKey: VAPID_PRIVATE_KEY, subject: VAPID_SUBJECT };
  }

  /** Envía a todos los dispositivos de esos usuarios. Nunca falla: un aviso no tumba la operación. */
  async enviar(usuarios: Prisma.usuarioWhereInput, aviso: Aviso) {
    const vapidDetails = this.llaves();
    if (!vapidDetails) {
      return;
    }
    try {
      const suscripciones = await this.prisma.suscripcion_push.findMany({
        where: { usuario: usuarios },
        select: { id: true, endpoint: true, p256dh: true, auth: true },
      });
      const contenido = JSON.stringify(aviso);
      const vencidas: number[] = [];
      let fallidas = 0;

      for (let i = 0; i < suscripciones.length; i += TANDA) {
        await Promise.all(
          suscripciones.slice(i, i + TANDA).map(async ({ id, endpoint, p256dh, auth }) => {
            try {
              await sendNotification({ endpoint, keys: { p256dh, auth } }, contenido, {
                vapidDetails,
                TTL: 24 * 60 * 60,
                topic: aviso.etiqueta,
                timeout: 10_000,
              });
            } catch (error) {
              const estado = (error as { statusCode?: number }).statusCode;
              // 404 y 410: el navegador ya no existe
              if (estado === 404 || estado === 410) {
                vencidas.push(id);
              } else {
                fallidas++;
              }
            }
          }),
        );
      }

      if (vencidas.length > 0) {
        await this.prisma.suscripcion_push.deleteMany({ where: { id: { in: vencidas } } });
      }
      if (fallidas > 0) {
        this.logger.warn(`${fallidas} de ${suscripciones.length} notificaciones no se pudieron enviar`);
      }
    } catch (error) {
      this.logger.error(`No se pudieron enviar notificaciones: ${String(error)}`);
    }
  }
}

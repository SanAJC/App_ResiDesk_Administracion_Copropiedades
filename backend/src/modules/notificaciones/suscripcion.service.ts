import { BadRequestException, Injectable, ServiceUnavailableException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service.js';
import { SuscripcionDto } from './dto/suscripcion.js';
import { PushService } from './push.service.js';
import { esServicioPush } from './utils/servicios_push.js';

@Injectable()
export class SuscripcionService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly push: PushService,
  ) {}

  llavePublica() {
    const llaves = this.push.llaves();
    if (!llaves) {
      throw new ServiceUnavailableException('Las notificaciones no están configuradas');
    }
    return { llave: llaves.publicKey };
  }

  /** Si el navegador ya estaba registrado (celular compartido), pasa al usuario actual. */
  async guardar(usuario_id: number, { endpoint, keys }: SuscripcionDto) {
    if (!esServicioPush(endpoint)) {
      throw new BadRequestException('Suscripción no válida');
    }
    const datos = { usuario_id, p256dh: keys.p256dh, auth: keys.auth };
    await this.prisma.suscripcion_push.upsert({
      where: { endpoint },
      create: { endpoint, ...datos },
      update: datos,
      select: { id: true },
    });
  }

  async quitar(usuario_id: number, endpoint: string) {
    await this.prisma.suscripcion_push.deleteMany({ where: { endpoint, usuario_id } });
  }
}

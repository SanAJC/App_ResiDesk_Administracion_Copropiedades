import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service.js';
import { EstadoEnvio } from '../../generated/prisma/enums.js';

const { PENDIENTE, ENVIADO, ENTREGADO, ABIERTO, REBOTADO, FALLIDO } = EstadoEnvio;

type Evento = { type: string; created_at: string; data: unknown };

/** Pasa cada correo al estado que informa Resend; un estado nunca retrocede. */
@Injectable()
export class WebhookService {
  constructor(private readonly prisma: PrismaService) {}

  async aplicar(evento: Evento) {
    const data = evento.data as { email_id?: string; bounce?: { message?: string } };
    if (!data.email_id) {
      return;
    }

    switch (evento.type) {
      case 'email.delivered':
        return this.cambiar(data.email_id, [PENDIENTE, ENVIADO], { estado: ENTREGADO });
      case 'email.opened': {
        const cuando = new Date(evento.created_at);
        return this.cambiar(data.email_id, [PENDIENTE, ENVIADO, ENTREGADO], {
          estado: ABIERTO,
          abierto_en: Number.isNaN(cuando.getTime()) ? new Date() : cuando,
        });
      }
      case 'email.bounced':
        return this.cambiar(data.email_id, [PENDIENTE, ENVIADO, ENTREGADO], {
          estado: REBOTADO,
          error: data.bounce?.message ?? 'Rebotó',
        });
      case 'email.failed':
        return this.cambiar(data.email_id, [PENDIENTE, ENVIADO], {
          estado: FALLIDO,
          error: 'Resend no pudo enviarlo',
        });
    }
  }

  private cambiar(
    proveedor_msg_id: string,
    desde: EstadoEnvio[],
    data: { estado: EstadoEnvio; abierto_en?: Date; error?: string },
  ) {
    return this.prisma.envio_correo.updateMany({
      where: { proveedor_msg_id, estado: { in: desde } },
      data,
    });
  }
}

import {
  Controller,
  Headers,
  HttpCode,
  Post,
  Req,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import type { RawBodyRequest } from '@nestjs/common';
import type { Request } from 'express';
import { MailError, MailService } from '../../mail/mail.service.js';
import { WebhookService } from './webhook.service.js';
import { SkipThrottle } from '@nestjs/throttler';

// Pública: la protege la firma de Resend, comprobada sobre el cuerpo sin modificar
// Resend reintenta y ya se valida por firma: no se limita
@SkipThrottle()
@Controller('recordatorios/webhook')
export class WebhookController {
  constructor(
    private readonly mail: MailService,
    private readonly webhookService: WebhookService,
  ) {}

  @Post('resend')
  @HttpCode(200)
  async resend(
    @Req() req: RawBodyRequest<Request>,
    @Headers('svix-id') id = '',
    @Headers('svix-timestamp') timestamp = '',
    @Headers('svix-signature') signature = '',
  ) {
    let evento;
    try {
      evento = this.mail.verificarWebhook(req.rawBody?.toString('utf8') ?? '', {
        id,
        timestamp,
        signature,
      });
    } catch (error) {
      if (error instanceof MailError) {
        throw new ServiceUnavailableException('El webhook no está configurado');
      }
      throw new UnauthorizedException('Firma no válida');
    }

    // Siempre 200 si la firma es buena, para que Resend no reintente eventos que no usamos
    await this.webhookService.aplicar(evento);
    return { recibido: true };
  }
}

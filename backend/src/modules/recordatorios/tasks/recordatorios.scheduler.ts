import { Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { EnvioAutomaticoService } from '../envio_automatico.service.js';

@Injectable()
export class RecordatoriosScheduler {
  constructor(private readonly automatico: EnvioAutomaticoService) {}

  // Cada 10 minutos: lanza las reglas que tocan y envía lo que quede de cupo
  @Cron('0 */10 * * * *', { name: 'recordatorios', timeZone: 'America/Bogota' })
  ejecutar() {
    return this.automatico.procesar();
  }
}

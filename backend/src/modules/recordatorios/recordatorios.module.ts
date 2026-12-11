import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { DatabaseModule } from '../../database/database.module.js';
import { EnvioController } from './envio.controller.js';
import { EnvioService } from './envio.service.js';
import { EnvioAutomaticoService } from './envio_automatico.service.js';
import { MorososService } from './morosos.service.js';
import { RecordatoriosScheduler } from './tasks/recordatorios.scheduler.js';
import { ReglaController } from './regla.controller.js';
import { ReglaService } from './regla.service.js';
import { WebhookController } from './webhook.controller.js';
import { WebhookService } from './webhook.service.js';

@Module({
  imports: [DatabaseModule, ScheduleModule.forRoot()],
  controllers: [ReglaController, EnvioController, WebhookController],
  providers: [
    ReglaService,
    MorososService,
    EnvioService,
    EnvioAutomaticoService,
    WebhookService,
    RecordatoriosScheduler,
  ],
  exports: [MorososService],
})
export class RecordatoriosModule {}

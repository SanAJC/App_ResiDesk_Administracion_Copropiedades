import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module.js';
import { NotificacionesController } from './notificaciones.controller.js';
import { PushService } from './push.service.js';
import { SuscripcionService } from './suscripcion.service.js';

@Module({
  imports: [DatabaseModule],
  controllers: [NotificacionesController],
  providers: [PushService, SuscripcionService],
  exports: [PushService],
})
export class NotificacionesModule {}

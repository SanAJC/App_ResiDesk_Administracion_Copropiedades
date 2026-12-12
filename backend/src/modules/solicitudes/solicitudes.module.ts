import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module.js';
import { PersonaModule } from '../persona/persona.module.js';
import { AdjuntoService } from './adjunto.service.js';
import { InformeController } from './informe.controller.js';
import { InformeService } from './informe.service.js';
import { SolicitudController } from './solicitud.controller.js';
import { SolicitudService } from './solicitud.service.js';

@Module({
  imports: [DatabaseModule, PersonaModule],
  controllers: [SolicitudController, InformeController],
  providers: [SolicitudService, AdjuntoService, InformeService],
})
export class SolicitudesModule {}

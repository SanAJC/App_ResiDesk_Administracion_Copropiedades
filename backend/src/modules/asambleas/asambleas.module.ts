import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module.js';
import { NotificacionesModule } from '../notificaciones/notificaciones.module.js';
import { PersonaModule } from '../persona/persona.module.js';
import { AsambleaController } from './asamblea.controller.js';
import { AsambleaService } from './asamblea.service.js';
import { AvisoService } from './aviso.service.js';
import { DocumentoService } from './documento.service.js';
import { MisAsambleasController } from './mis_asambleas.controller.js';
import { MisAsambleasService } from './mis_asambleas.service.js';

@Module({
  imports: [DatabaseModule, PersonaModule, NotificacionesModule],
  controllers: [AsambleaController, MisAsambleasController],
  providers: [AsambleaService, AvisoService, DocumentoService, MisAsambleasService],
})
export class AsambleasModule {}

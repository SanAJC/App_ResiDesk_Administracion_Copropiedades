import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module.js';
import { AccesoService } from './acceso.service.js';
import { PersonaController } from './persona.controller.js';
import { PersonaService } from './persona.service.js';
import { UnidadPersonaController } from './unidad_persona.controller.js';
import { UnidadPersonaService } from './unidad_persona.service.js';
import { ResidentesController } from './residentes.controller.js';

@Module({
  imports: [DatabaseModule],
  controllers: [PersonaController, UnidadPersonaController, ResidentesController],
  providers: [PersonaService, UnidadPersonaService, AccesoService],
  exports: [AccesoService],
})
export class PersonaModule {}

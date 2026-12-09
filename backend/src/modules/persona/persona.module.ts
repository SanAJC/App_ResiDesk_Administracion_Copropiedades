import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module.js';
import { PersonaController } from './persona.controller.js';
import { PersonaService } from './persona.service.js';
import { UnidadPersonaController } from './unidad_persona.controller.js';
import { UnidadPersonaService } from './unidad_persona.service.js';

@Module({
  imports: [DatabaseModule],
  controllers: [PersonaController, UnidadPersonaController],
  providers: [PersonaService, UnidadPersonaService],
})
export class PersonaModule {}

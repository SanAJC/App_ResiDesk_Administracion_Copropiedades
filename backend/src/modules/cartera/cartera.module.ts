import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module.js';
import { CarteraService } from './cartera.service.js';
import { CarteraController } from './cartera.controller.js';
import { PersonaModule } from '../persona/persona.module.js';
import { RecordatoriosModule } from '../recordatorios/recordatorios.module.js';
import { SaldosController } from './saldos.controller.js';
import { SaldosService } from './saldos.service.js';

@Module({
  imports: [DatabaseModule, PersonaModule, RecordatoriosModule],
  controllers: [CarteraController, SaldosController],
  providers: [CarteraService, SaldosService],
})
export class CarteraModule {}

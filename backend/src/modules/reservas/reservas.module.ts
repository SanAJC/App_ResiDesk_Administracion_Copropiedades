import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module.js';
import { PersonaModule } from '../persona/persona.module.js';
import { RecordatoriosModule } from '../recordatorios/recordatorios.module.js';
import { BloqueoController } from './bloqueo.controller.js';
import { BloqueoService } from './bloqueo.service.js';
import { DisponibilidadController } from './disponibilidad.controller.js';
import { DisponibilidadService } from './disponibilidad.service.js';
import { HorarioController } from './horario.controller.js';
import { HorarioService } from './horario.service.js';
import { ReservaController } from './reserva.controller.js';
import { ReservaService } from './reserva.service.js';
import { ZonaController } from './zona.controller.js';
import { ZonaService } from './zona.service.js';

// Usa la cartera de recordatorios para saber si una unidad está en mora
@Module({
  imports: [DatabaseModule, PersonaModule, RecordatoriosModule],
  controllers: [ZonaController, HorarioController, BloqueoController, DisponibilidadController, ReservaController],
  providers: [
    ZonaService,
    HorarioService,
    BloqueoService,
    DisponibilidadService,
    ReservaService,
  ],
})
export class ReservasModule {}

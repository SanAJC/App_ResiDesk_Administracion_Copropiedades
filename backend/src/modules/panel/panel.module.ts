import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module.js';
import { RecordatoriosModule } from '../recordatorios/recordatorios.module.js';
import { CarteraPanelService } from './cartera_panel.service.js';
import { PanelController } from './panel.controller.js';
import { PanelService } from './panel.service.js';

@Module({
  imports: [DatabaseModule, RecordatoriosModule],
  controllers: [PanelController],
  providers: [PanelService, CarteraPanelService],
})
export class PanelModule {}

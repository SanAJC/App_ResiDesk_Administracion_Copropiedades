import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module.js';
import { CarteraService } from './cartera.service.js';
import { CarteraController } from './cartera.controller.js';

@Module({
  imports: [DatabaseModule],
  controllers: [CarteraController],
  providers: [CarteraService],
})
export class CarteraModule {}

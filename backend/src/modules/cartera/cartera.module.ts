import { Module } from '@nestjs/common';
import { CarteraService } from './cartera.service.js';
import { CarteraController } from './cartera.controller.js';

@Module({
  controllers: [CarteraController],
  providers: [CarteraService],
})
export class CarteraModule {}

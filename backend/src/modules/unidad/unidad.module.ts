import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module.js';
import { UnidadController } from './unidad.controller.js';
import { UnidadService } from './unidad.service.js';

@Module({
  imports: [DatabaseModule],
  controllers: [UnidadController],
  providers: [UnidadService],
})
export class UnidadModule {}

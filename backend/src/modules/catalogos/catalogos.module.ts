import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module.js';
import { CatalogosService } from './catalogos.service.js';
import { CatalogosController } from './catalogos.controller.js';

@Module({
  imports: [DatabaseModule],
  controllers: [CatalogosController],
  providers: [CatalogosService],
})
export class CatalogosModule {}

import { Module } from '@nestjs/common';
import { AsambleasService } from './asambleas.service.js';
import { AsambleasController } from './asambleas.controller.js';

@Module({
  controllers: [AsambleasController],
  providers: [AsambleasService],
})
export class AsambleasModule {}

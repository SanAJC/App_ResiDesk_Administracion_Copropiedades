import { Module } from '@nestjs/common';
import { CopropiedadService } from './copropiedad.service.js';
import { CopropiedadController } from './copropiedad.controller.js';

@Module({
  controllers: [CopropiedadController],
  providers: [CopropiedadService],
})
export class CopropiedadModule {}

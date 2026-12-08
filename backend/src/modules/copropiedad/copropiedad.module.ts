import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module.js';
import { CopropiedadService } from './copropiedad.service.js';
import { CopropiedadController } from './copropiedad.controller.js';

@Module({
  imports: [DatabaseModule],
  controllers: [CopropiedadController],
  providers: [CopropiedadService],
})
export class CopropiedadModule {}

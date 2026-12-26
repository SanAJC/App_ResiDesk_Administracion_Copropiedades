import { Controller, Get, Param, Query } from '@nestjs/common';
import { Rol } from '../../generated/prisma/enums.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { IdPipe } from '../catalogos/pipes/id.pipe.js';
import { MAX_INT } from '../catalogos/utils/limites.js';
import { FiltroInformeDto } from './dto/solicitud.js';
import { InformeService } from './informe.service.js';

const idPipe = new IdPipe(MAX_INT);

@Controller('copropiedad/:copropiedadId/solicitudes/informe')
export class InformeController {
  constructor(private readonly informeService: InformeService) {}

  @Roles([Rol.ADMINISTRADOR])
  @Get()
  mensual(@Param('copropiedadId', idPipe) copropiedadId: number, @Query() filtro: FiltroInformeDto) {
    return this.informeService.mensual(copropiedadId, filtro.mes);
  }
}

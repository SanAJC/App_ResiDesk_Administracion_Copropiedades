import { Controller, Get, Param } from '@nestjs/common';
import { Rol } from '../../generated/prisma/enums.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { IdPipe } from '../catalogos/pipes/id.pipe.js';
import { MAX_INT } from '../catalogos/utils/limites.js';
import { UnidadPersonaService } from './unidad_persona.service.js';

@Roles([Rol.ADMINISTRADOR])
@Controller('copropiedad/:copropiedadId/residentes-sin-unidad')
export class ResidentesController {
  constructor(private readonly unidadPersonaService: UnidadPersonaService) {}

  @Get()
  sinUnidad(@Param('copropiedadId', new IdPipe(MAX_INT)) copropiedadId: number) {
    return this.unidadPersonaService.sinUnidad(copropiedadId);
  }
}

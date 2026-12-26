import { Body, Controller, Delete, Get, HttpCode, Param, Post } from '@nestjs/common';
import { Rol } from '../../generated/prisma/enums.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { IdPipe } from '../catalogos/pipes/id.pipe.js';
import { MAX_INT } from '../catalogos/utils/limites.js';
import { BloqueoService } from './bloqueo.service.js';
import { CreateBloqueoDto } from './dto/bloqueo.js';
import { Accion } from '../../common/logs/accion.decorator.js';

const idPipe = new IdPipe(MAX_INT);

@Roles([Rol.ADMINISTRADOR])
@Controller('copropiedad/:copropiedadId/reservas/zonas/:zonaId/bloqueos')
export class BloqueoController {
  constructor(private readonly bloqueoService: BloqueoService) {}

  @Accion('Bloqueo de fechas creado')
  @Post()
  create(
    @Param('copropiedadId', idPipe) copropiedadId: number,
    @Param('zonaId', idPipe) zonaId: number,
    @Body() data: CreateBloqueoDto,
  ) {
    return this.bloqueoService.create(copropiedadId, zonaId, data);
  }

  @Get()
  findAll(
    @Param('copropiedadId', idPipe) copropiedadId: number,
    @Param('zonaId', idPipe) zonaId: number,
  ) {
    return this.bloqueoService.findAll(copropiedadId, zonaId);
  }

  @Accion('Bloqueo de fechas borrado')
  @Delete(':id')
  @HttpCode(204)
  remove(
    @Param('copropiedadId', idPipe) copropiedadId: number,
    @Param('zonaId', idPipe) zonaId: number,
    @Param('id', idPipe) id: number,
  ) {
    return this.bloqueoService.remove(copropiedadId, zonaId, id);
  }
}

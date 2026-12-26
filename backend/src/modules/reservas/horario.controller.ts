import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';
import { Rol } from '../../generated/prisma/enums.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { IdPipe } from '../catalogos/pipes/id.pipe.js';
import { MAX_INT } from '../catalogos/utils/limites.js';
import { CreateHorarioDto, UpdateHorarioDto } from './dto/horario.js';
import { HorarioService } from './horario.service.js';
import { Accion } from '../../common/logs/accion.decorator.js';

const idPipe = new IdPipe(MAX_INT);

@Roles([Rol.ADMINISTRADOR])
@Controller('copropiedad/:copropiedadId/reservas/zonas/:zonaId/horarios')
export class HorarioController {
  constructor(private readonly horarioService: HorarioService) {}

  @Accion('Horario creado')
  @Post()
  create(
    @Param('copropiedadId', idPipe) copropiedadId: number,
    @Param('zonaId', idPipe) zonaId: number,
    @Body() data: CreateHorarioDto,
  ) {
    return this.horarioService.create(copropiedadId, zonaId, data);
  }

  @Get()
  findAll(
    @Param('copropiedadId', idPipe) copropiedadId: number,
    @Param('zonaId', idPipe) zonaId: number,
  ) {
    return this.horarioService.findAll(copropiedadId, zonaId);
  }

  @Accion('Horario actualizado')
  @Patch(':id')
  update(
    @Param('copropiedadId', idPipe) copropiedadId: number,
    @Param('zonaId', idPipe) zonaId: number,
    @Param('id', idPipe) id: number,
    @Body() data: UpdateHorarioDto,
  ) {
    return this.horarioService.update(copropiedadId, zonaId, id, data);
  }

  @Accion('Horario borrado')
  @Delete(':id')
  @HttpCode(204)
  remove(
    @Param('copropiedadId', idPipe) copropiedadId: number,
    @Param('zonaId', idPipe) zonaId: number,
    @Param('id', idPipe) id: number,
  ) {
    return this.horarioService.remove(copropiedadId, zonaId, id);
  }
}

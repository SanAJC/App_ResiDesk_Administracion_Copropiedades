import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';
import { Rol } from '../../generated/prisma/enums.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { IdPipe } from '../catalogos/pipes/id.pipe.js';
import { MAX_INT } from '../catalogos/utils/limites.js';
import { CreateReglaDto, UpdateReglaDto } from './dto/regla.js';
import { ReglaService } from './regla.service.js';
import { Accion } from '../../common/logs/accion.decorator.js';

const idPipe = new IdPipe(MAX_INT);

@Roles([Rol.ADMINISTRADOR])
@Controller('copropiedad/:copropiedadId/recordatorios/reglas')
export class ReglaController {
  constructor(private readonly reglaService: ReglaService) {}

  @Accion('Regla de recordatorio creada')
  @Post()
  create(
    @Param('copropiedadId', idPipe) copropiedadId: number,
    @Body() data: CreateReglaDto,
  ) {
    return this.reglaService.create(copropiedadId, data);
  }

  @Get()
  findAll(@Param('copropiedadId', idPipe) copropiedadId: number) {
    return this.reglaService.findAll(copropiedadId);
  }

  @Get(':id')
  findOne(
    @Param('copropiedadId', idPipe) copropiedadId: number,
    @Param('id', idPipe) id: number,
  ) {
    return this.reglaService.findOne(copropiedadId, id);
  }

  @Accion('Regla de recordatorio actualizada')
  @Patch(':id')
  update(
    @Param('copropiedadId', idPipe) copropiedadId: number,
    @Param('id', idPipe) id: number,
    @Body() data: UpdateReglaDto,
  ) {
    return this.reglaService.update(copropiedadId, id, data);
  }

  @Accion('Regla de recordatorio borrada')
  @Delete(':id')
  @HttpCode(204)
  remove(
    @Param('copropiedadId', idPipe) copropiedadId: number,
    @Param('id', idPipe) id: number,
  ) {
    return this.reglaService.remove(copropiedadId, id);
  }
}

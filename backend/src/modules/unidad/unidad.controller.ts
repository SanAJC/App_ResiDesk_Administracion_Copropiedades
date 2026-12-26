import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';
import { Rol } from '../../generated/prisma/enums.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { IdPipe } from '../catalogos/pipes/id.pipe.js';
import { MAX_INT } from '../catalogos/utils/limites.js';
import { CreateUnidadDto, UpdateUnidadDto } from './dto/unidad.js';
import { UnidadPipe } from './pipes/unidad.pipe.js';
import { UnidadService } from './unidad.service.js';
import { Accion } from '../../common/logs/accion.decorator.js';

const idPipe = new IdPipe(MAX_INT);

@Roles([Rol.ADMINISTRADOR])
@Controller('copropiedad/:copropiedadId/unidad')
export class UnidadController {
  constructor(private readonly unidadService: UnidadService) {}

  @Accion('Unidad creada')
  @Post()
  create(
    @Param('copropiedadId', idPipe) copropiedadId: number,
    @Body(UnidadPipe) data: CreateUnidadDto,
  ) {
    return this.unidadService.create(copropiedadId, data);
  }

  @Get()
  findAll(@Param('copropiedadId', idPipe) copropiedadId: number) {
    return this.unidadService.findAll(copropiedadId);
  }

  @Get(':id')
  findOne(
    @Param('copropiedadId', idPipe) copropiedadId: number,
    @Param('id', idPipe) id: number,
  ) {
    return this.unidadService.findOne(copropiedadId, id);
  }

  @Accion('Unidad actualizada')
  @Patch(':id')
  update(
    @Param('copropiedadId', idPipe) copropiedadId: number,
    @Param('id', idPipe) id: number,
    @Body(UnidadPipe) data: UpdateUnidadDto,
  ) {
    return this.unidadService.update(copropiedadId, id, data);
  }

  @Accion('Unidad borrada')
  @Delete(':id')
  @HttpCode(204)
  remove(
    @Param('copropiedadId', idPipe) copropiedadId: number,
    @Param('id', idPipe) id: number,
  ) {
    return this.unidadService.remove(copropiedadId, id);
  }
}

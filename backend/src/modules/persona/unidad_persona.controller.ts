import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseBoolPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { Rol } from '../../generated/prisma/enums.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { IdPipe } from '../catalogos/pipes/id.pipe.js';
import { MAX_INT } from '../catalogos/utils/limites.js';
import { CreateUnidadPersonaDto, UpdateUnidadPersonaDto } from './dto/unidad_persona.js';
import { UnidadPersonaPipe } from './pipes/unidad_persona.pipe.js';
import { UnidadPersonaService } from './unidad_persona.service.js';
import { Accion } from '../../common/logs/accion.decorator.js';

const idPipe = new IdPipe(MAX_INT);

@Roles([Rol.ADMINISTRADOR])
@Controller('copropiedad/:copropiedadId/unidad/:unidadId/persona')
export class UnidadPersonaController {
  constructor(private readonly unidadPersonaService: UnidadPersonaService) {}

  @Accion('Persona vinculada a unidad')
  @Post()
  create(
    @Param('copropiedadId', idPipe) copropiedadId: number,
    @Param('unidadId', idPipe) unidadId: number,
    @Body(UnidadPersonaPipe) data: CreateUnidadPersonaDto,
  ) {
    return this.unidadPersonaService.create(copropiedadId, unidadId, data);
  }

  @Get()
  findAll(
    @Param('copropiedadId', idPipe) copropiedadId: number,
    @Param('unidadId', idPipe) unidadId: number,
    @Query('todos', new ParseBoolPipe({ optional: true })) todos?: boolean,
  ) {
    return this.unidadPersonaService.findAll(copropiedadId, unidadId, todos ?? false);
  }

  @Accion('Vínculo de unidad actualizado')
  @Patch(':id')
  update(
    @Param('copropiedadId', idPipe) copropiedadId: number,
    @Param('unidadId', idPipe) unidadId: number,
    @Param('id', idPipe) id: number,
    @Body() data: UpdateUnidadPersonaDto,
  ) {
    return this.unidadPersonaService.update(copropiedadId, unidadId, id, data);
  }

  @Accion('Vínculo de unidad borrado')
  @Delete(':id')
  @HttpCode(204)
  remove(
    @Param('copropiedadId', idPipe) copropiedadId: number,
    @Param('unidadId', idPipe) unidadId: number,
    @Param('id', idPipe) id: number,
  ) {
    return this.unidadPersonaService.remove(copropiedadId, unidadId, id);
  }
}

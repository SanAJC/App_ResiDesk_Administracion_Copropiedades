import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query } from '@nestjs/common';
import { Rol } from '../../generated/prisma/enums.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { IdPipe } from '../catalogos/pipes/id.pipe.js';
import { MAX_INT } from '../catalogos/utils/limites.js';
import { CreatePersonaDto, FiltroPersonaDto, UpdatePersonaDto } from './dto/persona.js';
import { PersonaService } from './persona.service.js';
import { PersonaPipe } from './pipes/persona.pipe.js';
import { Accion } from '../../common/logs/accion.decorator.js';

const idPipe = new IdPipe(MAX_INT);

@Roles([Rol.ADMINISTRADOR])
@Controller('persona')
export class PersonaController {
  constructor(private readonly personaService: PersonaService) {}

  @Accion('Persona creada')
  @Post()
  create(@Body(PersonaPipe) data: CreatePersonaDto) {
    return this.personaService.create(data);
  }

  @Get()
  findAll(@Query() filtro: FiltroPersonaDto) {
    return this.personaService.findAll(filtro);
  }

  @Get(':id')
  findOne(@Param('id', idPipe) id: number) {
    return this.personaService.findOne(id);
  }

  @Accion('Persona actualizada')
  @Patch(':id')
  update(@Param('id', idPipe) id: number, @Body(PersonaPipe) data: UpdatePersonaDto) {
    return this.personaService.update(id, data);
  }

  @Accion('Persona borrada')
  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', idPipe) id: number) {
    return this.personaService.remove(id);
  }
}

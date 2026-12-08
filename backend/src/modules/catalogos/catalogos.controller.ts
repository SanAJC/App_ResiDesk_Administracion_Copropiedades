import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseEnumPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { Rol } from '../../generated/prisma/enums.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CatalogosService } from './catalogos.service.js';
import { CreateCiudadDto, UpdateCiudadDto } from './dto/ciudad.js';
import { NombreDto } from './dto/nombre.js';
import { CreateTipoDocumentoDto, UpdateTipoDocumentoDto } from './dto/tipo_documento.js';
import { DepartamentoPipe } from './pipes/departamento.pipe.js';
import { IdPipe } from './pipes/id.pipe.js';
import { TextoPipe } from './pipes/texto.pipe.js';
import { CatalogoSimple } from './utils/catalogo_simple.js';
import { MAX_INT } from './utils/limites.js';

const catalogoPipe = new ParseEnumPipe(CatalogoSimple, {
  errorHttpStatusCode: HttpStatus.NOT_FOUND,
});

// Leer: cualquier usuario autenticado. Crear, editar y borrar: solo la administradora.
// Las rutas fijas van antes que ':catalogo' para que Express no las confunda.
@Controller('catalogos')
export class CatalogosController {
  constructor(private readonly catalogosService: CatalogosService) {}

  // --- Tipo de documento ---

  // Público (ver auth.module.ts): el registro lo necesita
  @Get('tipo-documento')
  findTiposDocumento() {
    return this.catalogosService.findTiposDocumento();
  }

  @Get('tipo-documento/:id')
  findTipoDocumento(@Param('id', new IdPipe()) id: number) {
    return this.catalogosService.findTipoDocumento(id);
  }

  @Roles([Rol.ADMINISTRADOR])
  @Post('tipo-documento')
  createTipoDocumento(@Body(TextoPipe) data: CreateTipoDocumentoDto) {
    return this.catalogosService.createTipoDocumento(data);
  }

  @Roles([Rol.ADMINISTRADOR])
  @Patch('tipo-documento/:id')
  updateTipoDocumento(
    @Param('id', new IdPipe()) id: number,
    @Body(TextoPipe) data: UpdateTipoDocumentoDto,
  ) {
    return this.catalogosService.updateTipoDocumento(id, data);
  }

  @Roles([Rol.ADMINISTRADOR])
  @Delete('tipo-documento/:id')
  @HttpCode(204)
  removeTipoDocumento(@Param('id', new IdPipe()) id: number) {
    return this.catalogosService.removeTipoDocumento(id);
  }

  // --- Ciudad ---

  @Get('ciudad')
  findCiudades() {
    return this.catalogosService.findCiudades();
  }

  @Get('ciudad/:id')
  findCiudad(@Param('id', new IdPipe(MAX_INT)) id: number) {
    return this.catalogosService.findCiudad(id);
  }

  @Roles([Rol.ADMINISTRADOR])
  @Post('ciudad')
  createCiudad(@Body(TextoPipe, DepartamentoPipe) data: CreateCiudadDto) {
    return this.catalogosService.createCiudad(data);
  }

  @Roles([Rol.ADMINISTRADOR])
  @Patch('ciudad/:id')
  updateCiudad(
    @Param('id', new IdPipe(MAX_INT)) id: number,
    @Body(TextoPipe, DepartamentoPipe) data: UpdateCiudadDto,
  ) {
    return this.catalogosService.updateCiudad(id, data);
  }

  @Roles([Rol.ADMINISTRADOR])
  @Delete('ciudad/:id')
  @HttpCode(204)
  removeCiudad(@Param('id', new IdPipe(MAX_INT)) id: number) {
    return this.catalogosService.removeCiudad(id);
  }

  // --- Catálogos que solo tienen nombre ---

  @Get(':catalogo')
  findAll(@Param('catalogo', catalogoPipe) catalogo: CatalogoSimple) {
    return this.catalogosService.findAll(catalogo);
  }

  @Get(':catalogo/:id')
  findOne(
    @Param('catalogo', catalogoPipe) catalogo: CatalogoSimple,
    @Param('id', new IdPipe()) id: number,
  ) {
    return this.catalogosService.findOne(catalogo, id);
  }

  @Roles([Rol.ADMINISTRADOR])
  @Post(':catalogo')
  create(
    @Param('catalogo', catalogoPipe) catalogo: CatalogoSimple,
    @Body(TextoPipe) data: NombreDto,
  ) {
    return this.catalogosService.create(catalogo, data.nombre);
  }

  @Roles([Rol.ADMINISTRADOR])
  @Patch(':catalogo/:id')
  update(
    @Param('catalogo', catalogoPipe) catalogo: CatalogoSimple,
    @Param('id', new IdPipe()) id: number,
    @Body(TextoPipe) data: NombreDto,
  ) {
    return this.catalogosService.update(catalogo, id, data.nombre);
  }

  @Roles([Rol.ADMINISTRADOR])
  @Delete(':catalogo/:id')
  @HttpCode(204)
  remove(
    @Param('catalogo', catalogoPipe) catalogo: CatalogoSimple,
    @Param('id', new IdPipe()) id: number,
  ) {
    return this.catalogosService.remove(catalogo, id);
  }
}

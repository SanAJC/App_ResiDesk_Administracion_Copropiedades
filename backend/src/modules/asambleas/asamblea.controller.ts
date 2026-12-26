import {
  BadRequestException,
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
  Req,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { StoredUpload } from '@nestjs/storage';
import type { Request } from 'express';
import { Rol } from '../../generated/prisma/enums.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { IdPipe } from '../catalogos/pipes/id.pipe.js';
import { MAX_INT } from '../catalogos/utils/limites.js';
import { AsambleaService } from './asamblea.service.js';
import {
  CreateAsambleaDto,
  DocumentoDto,
  FiltroAsambleasDto,
  UpdateAsambleaDto,
} from './dto/asamblea.js';
import { DocumentoService } from './documento.service.js';
import { OPCIONES_DOCUMENTO } from './utils/documento.js';
import { Accion } from '../../common/logs/accion.decorator.js';
import { Throttle } from '@nestjs/throttler';
import { LIMITE_ARCHIVOS } from '../../common/limites.js';

const idPipe = new IdPipe(MAX_INT);

@Roles([Rol.ADMINISTRADOR])
@Controller('copropiedad/:copropiedadId/asambleas')
export class AsambleaController {
  constructor(
    private readonly asambleaService: AsambleaService,
    private readonly documentoService: DocumentoService,
  ) {}

  @Accion('Asamblea creada')
  @Post()
  create(
    @Param('copropiedadId', idPipe) copropiedadId: number,
    @Body() data: CreateAsambleaDto,
    @Req() req: Request,
  ) {
    return this.asambleaService.create(copropiedadId, req.user!.userId, data);
  }

  @Get()
  findAll(
    @Param('copropiedadId', idPipe) copropiedadId: number,
    @Query() filtro: FiltroAsambleasDto,
    @Query('proximas', new ParseBoolPipe({ optional: true })) proximas?: boolean,
  ) {
    return this.asambleaService.findAll(copropiedadId, filtro, proximas);
  }

  @Get(':id')
  findOne(@Param('copropiedadId', idPipe) copropiedadId: number, @Param('id', idPipe) id: number) {
    return this.asambleaService.findOne(copropiedadId, id);
  }

  @Accion('Asamblea actualizada')
  @Patch(':id')
  update(
    @Param('copropiedadId', idPipe) copropiedadId: number,
    @Param('id', idPipe) id: number,
    @Body() data: UpdateAsambleaDto,
  ) {
    return this.asambleaService.update(copropiedadId, id, data);
  }

  @Accion('Asamblea borrada')
  @Delete(':id')
  @HttpCode(204)
  remove(@Param('copropiedadId', idPipe) copropiedadId: number, @Param('id', idPipe) id: number) {
    return this.asambleaService.remove(copropiedadId, id);
  }

  @Accion('Documento de asamblea subido')
  @Post(':id/documentos')
  @Throttle(LIMITE_ARCHIVOS)
  @UseInterceptors(FileInterceptor('archivo', OPCIONES_DOCUMENTO))
  subirDocumento(
    @Param('copropiedadId', idPipe) copropiedadId: number,
    @Param('id', idPipe) id: number,
    @Body() data: DocumentoDto,
    @UploadedFile() file: StoredUpload | undefined,
  ) {
    if (!file) {
      throw new BadRequestException('Envía el archivo en el campo "archivo"');
    }
    return this.documentoService.subir(copropiedadId, id, file, data.nombre);
  }

  @Accion('Documento de asamblea borrado')
  @Delete(':id/documentos/:documentoId')
  @HttpCode(204)
  quitarDocumento(
    @Param('copropiedadId', idPipe) copropiedadId: number,
    @Param('id', idPipe) id: number,
    @Param('documentoId', idPipe) documentoId: number,
  ) {
    return this.documentoService.quitar(copropiedadId, id, documentoId);
  }
}

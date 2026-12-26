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
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { InjectDisk, serveFile, StorageDisk } from '@nestjs/storage';
import type { StoredUpload } from '@nestjs/storage';
import type { Request, Response } from 'express';
import { Rol } from '../../generated/prisma/enums.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { IdPipe } from '../catalogos/pipes/id.pipe.js';
import { MAX_INT } from '../catalogos/utils/limites.js';
import { CreateZonaDto, UpdateZonaDto } from './dto/zona.js';
import { OPCIONES_FOTO } from './utils/foto.js';
import { ZonaService } from './zona.service.js';
import { Accion } from '../../common/logs/accion.decorator.js';
import { Throttle } from '@nestjs/throttler';
import { LIMITE_ARCHIVOS } from '../../common/limites.js';

const idPipe = new IdPipe(MAX_INT);
const RUTA = 'copropiedad/:copropiedadId/reservas/zonas';

// @Roles va en cada ruta porque la de la foto es pública
@Controller()
export class ZonaController {
  constructor(
    private readonly zonaService: ZonaService,
    @InjectDisk('zonas') private readonly fotos: StorageDisk,
  ) {}

  @Accion('Zona común creada')
  @Roles([Rol.ADMINISTRADOR])
  @Post(RUTA)
  create(@Param('copropiedadId', idPipe) copropiedadId: number, @Body() data: CreateZonaDto) {
    return this.zonaService.create(copropiedadId, data);
  }

  @Roles([Rol.ADMINISTRADOR])
  @Get(RUTA)
  findAll(
    @Param('copropiedadId', idPipe) copropiedadId: number,
    @Query('activa', new ParseBoolPipe({ optional: true })) activa?: boolean,
  ) {
    return this.zonaService.findAll(copropiedadId, activa);
  }

  @Get('reservas/zonas/foto/:file')
  foto(
    @Param('file') file: string,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return serveFile(this.fotos, file, { req, res, disposition: 'inline' });
  }

  @Roles([Rol.ADMINISTRADOR])
  @Get(`${RUTA}/:id`)
  findOne(
    @Param('copropiedadId', idPipe) copropiedadId: number,
    @Param('id', idPipe) id: number,
  ) {
    return this.zonaService.findOne(copropiedadId, id);
  }

  @Accion('Zona común actualizada')
  @Roles([Rol.ADMINISTRADOR])
  @Patch(`${RUTA}/:id`)
  update(
    @Param('copropiedadId', idPipe) copropiedadId: number,
    @Param('id', idPipe) id: number,
    @Body() data: UpdateZonaDto,
  ) {
    return this.zonaService.update(copropiedadId, id, data);
  }

  @Accion('Zona común borrada')
  @Roles([Rol.ADMINISTRADOR])
  @Delete(`${RUTA}/:id`)
  @HttpCode(204)
  remove(
    @Param('copropiedadId', idPipe) copropiedadId: number,
    @Param('id', idPipe) id: number,
  ) {
    return this.zonaService.remove(copropiedadId, id);
  }

  @Accion('Foto de zona cambiada')
  @Roles([Rol.ADMINISTRADOR])
  @Post(`${RUTA}/:id/foto`)
  @Throttle(LIMITE_ARCHIVOS)
  @UseInterceptors(FileInterceptor('foto', OPCIONES_FOTO))
  updateFoto(
    @Param('copropiedadId', idPipe) copropiedadId: number,
    @Param('id', idPipe) id: number,
    @UploadedFile() file: StoredUpload | undefined,
  ) {
    if (!file) {
      throw new BadRequestException('Envía el archivo en el campo "foto"');
    }
    return this.zonaService.updateFoto(copropiedadId, id, file.key);
  }
}

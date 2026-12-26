import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Post,
  Query,
  Req,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { serveFile } from '@nestjs/storage';
import type { StoredUpload } from '@nestjs/storage';
import type { Request, Response } from 'express';
import { Rol } from '../../generated/prisma/enums.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { IdPipe } from '../catalogos/pipes/id.pipe.js';
import { MAX_INT } from '../catalogos/utils/limites.js';
import { AdjuntoService } from './adjunto.service.js';
import {
  CreateSolicitudDto,
  FiltroBandejaDto,
  FiltroSolicitudesDto,
  NotaDto,
  ResponderDto,
} from './dto/solicitud.js';
import { SolicitudService } from './solicitud.service.js';
import { OPCIONES_FOTO } from './utils/foto.js';
import { Accion } from '../../common/logs/accion.decorator.js';
import { Throttle } from '@nestjs/throttler';
import { LIMITE_ARCHIVOS } from '../../common/limites.js';

const idPipe = new IdPipe(MAX_INT);

@Controller('solicitudes')
export class SolicitudController {
  constructor(
    private readonly solicitudService: SolicitudService,
    private readonly adjuntoService: AdjuntoService,
  ) {}

  // Residente

  @Accion('Solicitud radicada')
  @Roles([Rol.RESIDENTE])
  @Post()
  crear(@Body() data: CreateSolicitudDto, @Req() req: Request) {
    return this.solicitudService.crear(req.user!.userId, data);
  }

  @Roles([Rol.RESIDENTE])
  @Get('mias')
  mias(@Query() filtro: FiltroSolicitudesDto, @Req() req: Request) {
    return this.solicitudService.delResidente(req.user!.userId, filtro);
  }

  @Roles([Rol.RESIDENTE])
  @Post(':id/adjuntos')
  @Throttle(LIMITE_ARCHIVOS)
  @UseInterceptors(FileInterceptor('foto', OPCIONES_FOTO))
  subirFoto(
    @Param('id', idPipe) id: number,
    @UploadedFile() file: StoredUpload | undefined,
    @Req() req: Request,
  ) {
    if (!file) {
      throw new BadRequestException('Envía el archivo en el campo "foto"');
    }
    return this.adjuntoService.subir(req.user!.userId, id, file);
  }

  // Administradora

  @Roles([Rol.ADMINISTRADOR])
  @Get()
  bandeja(@Query() filtro: FiltroBandejaDto) {
    return this.solicitudService.bandeja(filtro);
  }

  @Accion('Solicitud marcada como vista')
  @Roles([Rol.ADMINISTRADOR])
  @Post(':id/vista')
  @HttpCode(200)
  marcarVista(@Param('id', idPipe) id: number, @Req() req: Request) {
    return this.solicitudService.marcarVista(id, req.user!.userId);
  }

  @Accion('Solicitud respondida')
  @Roles([Rol.ADMINISTRADOR])
  @Post(':id/responder')
  @HttpCode(200)
  responder(@Param('id', idPipe) id: number, @Body() data: ResponderDto) {
    return this.solicitudService.responder(id, data);
  }

  @Accion('Solicitud cerrada')
  @Roles([Rol.ADMINISTRADOR])
  @Post(':id/cerrar')
  @HttpCode(200)
  cerrar(@Param('id', idPipe) id: number) {
    return this.solicitudService.cerrar(id);
  }

  @Accion('Nota interna agregada')
  @Roles([Rol.ADMINISTRADOR])
  @Post(':id/notas')
  agregarNota(@Param('id', idPipe) id: number, @Body() data: NotaDto, @Req() req: Request) {
    return this.solicitudService.agregarNota(id, req.user!.userId, data);
  }

  // Ambos

  @Roles([Rol.ADMINISTRADOR, Rol.RESIDENTE])
  @Get(':id')
  findOne(@Param('id', idPipe) id: number, @Req() req: Request) {
    const { userId, role } = req.user!;
    return this.solicitudService.findOne(userId, role, id);
  }

  @Roles([Rol.ADMINISTRADOR, Rol.RESIDENTE])
  @Get(':id/adjuntos/:adjuntoId')
  async foto(
    @Param('id', idPipe) id: number,
    @Param('adjuntoId', idPipe) adjuntoId: number,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { userId, role } = req.user!;
    const { disco, key } = await this.adjuntoService.ubicar(userId, role, id, adjuntoId);
    return serveFile(disco, key, { req, res, disposition: 'inline' });
  }
}

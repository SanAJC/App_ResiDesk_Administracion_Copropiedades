import { Body, Controller, Get, Param, ParseBoolPipe, Put, Query, Req, Res } from '@nestjs/common';
import { serveFile } from '@nestjs/storage';
import type { Request, Response } from 'express';
import { Rol } from '../../generated/prisma/enums.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { IdPipe } from '../catalogos/pipes/id.pipe.js';
import { MAX_INT } from '../catalogos/utils/limites.js';
import { AsistenciaDto, FiltroAsambleasDto } from './dto/asamblea.js';
import { DocumentoService } from './documento.service.js';
import { MisAsambleasService } from './mis_asambleas.service.js';
import { Accion } from '../../common/logs/accion.decorator.js';

const idPipe = new IdPipe(MAX_INT);

@Controller('asambleas')
export class MisAsambleasController {
  constructor(
    private readonly misAsambleas: MisAsambleasService,
    private readonly documentoService: DocumentoService,
  ) {}

  @Roles([Rol.RESIDENTE])
  @Get()
  listar(
    @Query() filtro: FiltroAsambleasDto,
    @Req() req: Request,
    @Query('proximas', new ParseBoolPipe({ optional: true })) proximas?: boolean,
  ) {
    return this.misAsambleas.listar(req.user!.userId, filtro, proximas);
  }

  @Roles([Rol.RESIDENTE])
  @Get(':id')
  detalle(@Param('id', idPipe) id: number, @Req() req: Request) {
    return this.misAsambleas.detalle(req.user!.userId, id);
  }

  @Accion('Asistencia confirmada')
  @Roles([Rol.RESIDENTE])
  @Put(':id/asistencia')
  confirmar(@Param('id', idPipe) id: number, @Body() data: AsistenciaDto, @Req() req: Request) {
    return this.misAsambleas.confirmar(req.user!.userId, id, data);
  }

  @Roles([Rol.ADMINISTRADOR, Rol.RESIDENTE])
  @Get(':id/documentos/:documentoId')
  async documento(
    @Param('id', idPipe) id: number,
    @Param('documentoId', idPipe) documentoId: number,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { userId, role } = req.user!;
    const { disco, key } = await this.documentoService.ubicar(userId, role, id, documentoId);
    return serveFile(disco, key, { req, res, disposition: 'inline' });
  }
}

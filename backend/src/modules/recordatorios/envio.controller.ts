import { Body, Controller, Get, Param, Post, Query, Req } from '@nestjs/common';
import type { Request } from 'express';
import { Rol } from '../../generated/prisma/enums.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { IdPipe } from '../catalogos/pipes/id.pipe.js';
import { MAX_INT } from '../catalogos/utils/limites.js';
import { CreateEnvioDto, FiltroResumenDto, PaginaDto } from './dto/envio.js';
import { EnvioService } from './envio.service.js';
import { Accion } from '../../common/logs/accion.decorator.js';

const idPipe = new IdPipe(MAX_INT);

@Roles([Rol.ADMINISTRADOR])
@Controller()
export class EnvioController {
  constructor(private readonly envioService: EnvioService) {}

  @Accion('Envío manual de recordatorios')
  @Post('copropiedad/:copropiedadId/recordatorios/envios')
  create(
    @Param('copropiedadId', idPipe) copropiedadId: number,
    @Body() data: CreateEnvioDto,
    @Req() req: Request,
  ) {
    // req.user lo deja AuthMiddleware
    return this.envioService.crearManual(copropiedadId, req.user!.userId, data);
  }

  @Get('copropiedad/:copropiedadId/recordatorios/envios')
  findAll(@Param('copropiedadId', idPipe) copropiedadId: number, @Query() { pagina }: PaginaDto) {
    return this.envioService.findAll(copropiedadId, pagina);
  }

  @Get('copropiedad/:copropiedadId/recordatorios/envios/:id')
  findOne(
    @Param('copropiedadId', idPipe) copropiedadId: number,
    @Param('id', idPipe) id: number,
    @Query() { pagina }: PaginaDto,
  ) {
    return this.envioService.findOne(copropiedadId, id, pagina);
  }

  @Get('recordatorios/resumen')
  resumen(@Query() filtro: FiltroResumenDto) {
    return this.envioService.resumen(filtro.copropiedadId);
  }
}

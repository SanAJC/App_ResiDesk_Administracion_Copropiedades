import { Controller, Get, Param, Req } from '@nestjs/common';
import type { Request } from 'express';
import { Rol } from '../../generated/prisma/enums.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { IdPipe } from '../catalogos/pipes/id.pipe.js';
import { MAX_INT } from '../catalogos/utils/limites.js';
import { SaldosService } from './saldos.service.js';

const idPipe = new IdPipe(MAX_INT);

@Controller()
export class SaldosController {
  constructor(private readonly saldosService: SaldosService) {}

  @Roles([Rol.ADMINISTRADOR])
  @Get('copropiedad/:copropiedadId/cartera')
  estado(@Param('copropiedadId', idPipe) copropiedadId: number) {
    return this.saldosService.estado(copropiedadId);
  }

  @Roles([Rol.ADMINISTRADOR])
  @Get('copropiedad/:copropiedadId/cartera/unidades/:unidadId')
  detalle(
    @Param('copropiedadId', idPipe) copropiedadId: number,
    @Param('unidadId', idPipe) unidadId: number,
  ) {
    return this.saldosService.detalle(copropiedadId, unidadId);
  }

  @Roles([Rol.RESIDENTE])
  @Get('mi-cartera')
  mias(@Req() req: Request) {
    // req.user lo deja AuthMiddleware
    return this.saldosService.mias(req.user!.userId);
  }
}

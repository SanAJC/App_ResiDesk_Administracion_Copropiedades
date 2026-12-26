import { Controller, Get, Param, Query, Req } from '@nestjs/common';
import type { Request } from 'express';
import { Rol } from '../../generated/prisma/enums.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { IdPipe } from '../catalogos/pipes/id.pipe.js';
import { MAX_INT } from '../catalogos/utils/limites.js';
import { DisponibilidadService } from './disponibilidad.service.js';
import { DisponibilidadDto } from './dto/reserva.js';

@Controller('reservas')
export class DisponibilidadController {
  constructor(private readonly disponibilidadService: DisponibilidadService) {}

  @Roles([Rol.RESIDENTE])
  @Get('mis-zonas')
  zonas(@Req() req: Request) {
    return this.disponibilidadService.zonasDeResidente(req.user!.userId);
  }

  @Roles([Rol.RESIDENTE])
  @Get('mis-unidades')
  unidades(@Req() req: Request) {
    return this.disponibilidadService.unidadesDeResidente(req.user!.userId);
  }

  @Roles([Rol.ADMINISTRADOR, Rol.RESIDENTE])
  @Get('zonas/:zonaId/disponibilidad')
  disponibilidad(
    @Param('zonaId', new IdPipe(MAX_INT)) zonaId: number,
    @Query() rango: DisponibilidadDto,
    @Req() req: Request,
  ) {
    const { userId, role } = req.user!;
    return this.disponibilidadService.consultar(userId, role, zonaId, rango.desde, rango.hasta);
  }
}

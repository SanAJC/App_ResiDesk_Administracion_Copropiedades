import { Body, Controller, Get, HttpCode, Param, Post, Query, Req } from '@nestjs/common';
import type { Request } from 'express';
import { Rol } from '../../generated/prisma/enums.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { IdPipe } from '../catalogos/pipes/id.pipe.js';
import { MAX_INT } from '../catalogos/utils/limites.js';
import { CreateReservaDto, FiltroReservasDto } from './dto/reserva.js';
import { ReservaService } from './reserva.service.js';
import { Accion } from '../../common/logs/accion.decorator.js';

const idPipe = new IdPipe(MAX_INT);
const ADMIN = 'copropiedad/:copropiedadId/reservas';

@Controller()
export class ReservaController {
  constructor(private readonly reservaService: ReservaService) {}

  // Residente

  @Accion('Reserva solicitada')
  @Roles([Rol.RESIDENTE])
  @Post('reservas')
  crear(@Body() data: CreateReservaDto, @Req() req: Request) {
    return this.reservaService.crear(req.user!.userId, data);
  }

  @Roles([Rol.RESIDENTE])
  @Get('reservas/mias')
  mias(@Query() filtro: FiltroReservasDto, @Req() req: Request) {
    return this.reservaService.delResidente(req.user!.userId, filtro);
  }

  @Accion('Reserva cancelada')
  @Roles([Rol.ADMINISTRADOR, Rol.RESIDENTE])
  @Post('reservas/:id/cancelar')
  @HttpCode(200)
  cancelar(@Param('id', idPipe) id: number, @Req() req: Request) {
    const { userId, role } = req.user!;
    return this.reservaService.cancelar(userId, role, id);
  }

  // Administradora

  @Roles([Rol.ADMINISTRADOR])
  @Get(ADMIN)
  findAll(
    @Param('copropiedadId', idPipe) copropiedadId: number,
    @Query() filtro: FiltroReservasDto,
  ) {
    return this.reservaService.delaCopropiedad(copropiedadId, filtro);
  }

  @Roles([Rol.ADMINISTRADOR])
  @Get(`${ADMIN}/:id`)
  findOne(
    @Param('copropiedadId', idPipe) copropiedadId: number,
    @Param('id', idPipe) id: number,
  ) {
    return this.reservaService.findOne(copropiedadId, id);
  }

  @Accion('Reserva aprobada')
  @Roles([Rol.ADMINISTRADOR])
  @Post(`${ADMIN}/:id/aprobar`)
  @HttpCode(200)
  aprobar(
    @Param('copropiedadId', idPipe) copropiedadId: number,
    @Param('id', idPipe) id: number,
    @Req() req: Request,
  ) {
    return this.reservaService.aprobar(copropiedadId, id, req.user!.userId);
  }

  @Accion('Reserva rechazada')
  @Roles([Rol.ADMINISTRADOR])
  @Post(`${ADMIN}/:id/rechazar`)
  @HttpCode(200)
  rechazar(
    @Param('copropiedadId', idPipe) copropiedadId: number,
    @Param('id', idPipe) id: number,
    @Req() req: Request,
  ) {
    return this.reservaService.rechazar(copropiedadId, id, req.user!.userId);
  }
}

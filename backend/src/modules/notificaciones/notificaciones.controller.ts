import { Body, Controller, Delete, Get, HttpCode, Post, Req } from '@nestjs/common';
import type { Request } from 'express';
import { EndpointDto, SuscripcionDto } from './dto/suscripcion.js';
import { SuscripcionService } from './suscripcion.service.js';

@Controller('notificaciones')
export class NotificacionesController {
  constructor(private readonly suscripciones: SuscripcionService) {}

  @Get('llave-publica')
  llavePublica() {
    return this.suscripciones.llavePublica();
  }

  @Post('suscripcion')
  @HttpCode(204)
  guardar(@Body() data: SuscripcionDto, @Req() req: Request) {
    return this.suscripciones.guardar(req.user!.userId, data);
  }

  @Delete('suscripcion')
  @HttpCode(204)
  quitar(@Body() data: EndpointDto, @Req() req: Request) {
    return this.suscripciones.quitar(req.user!.userId, data.endpoint);
  }
}

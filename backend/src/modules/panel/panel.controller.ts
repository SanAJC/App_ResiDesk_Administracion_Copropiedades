import { Controller, Get, Query } from '@nestjs/common';
import { Rol } from '../../generated/prisma/enums.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { FiltroPanelDto } from './dto/panel.js';
import { PanelService } from './panel.service.js';

@Roles([Rol.ADMINISTRADOR])
@Controller('panel')
export class PanelController {
  constructor(private readonly panelService: PanelService) {}

  @Get()
  resumen(@Query() filtro: FiltroPanelDto) {
    return this.panelService.resumen(filtro.copropiedadId);
  }
}

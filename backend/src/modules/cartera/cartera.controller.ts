import {
  BadRequestException,
  Controller,
  Get,
  HttpCode,
  Param,
  Post,
  Req,
  Res,
  StreamableFile,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { StoredUpload } from '@nestjs/storage';
import type { Request, Response } from 'express';
import { XLSX_TIPO } from '../../excel/leer_hoja.js';
import { Rol } from '../../generated/prisma/enums.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { IdPipe } from '../catalogos/pipes/id.pipe.js';
import { MAX_INT } from '../catalogos/utils/limites.js';
import { CarteraService } from './cartera.service.js';
import { OPCIONES_CARGA } from './utils/subida.js';
import { Accion } from '../../common/logs/accion.decorator.js';
import { Throttle } from '@nestjs/throttler';
import { LIMITE_ARCHIVOS } from '../../common/limites.js';

const idPipe = new IdPipe(MAX_INT);

@Roles([Rol.ADMINISTRADOR])
@Controller()
export class CarteraController {
  constructor(private readonly carteraService: CarteraService) {}

  @Get('copropiedad/:copropiedadId/cartera/plantilla')
  async plantilla(
    @Param('copropiedadId', idPipe) copropiedadId: number,
    @Res({ passthrough: true }) res: Response,
  ) {
    const libro = await this.carteraService.plantilla(copropiedadId);
    res.set({
      'Content-Type': XLSX_TIPO,
      'Content-Disposition': 'attachment; filename="plantilla_cartera.xlsx"',
    });
    return new StreamableFile(libro);
  }

  @Accion('Cartera cargada para revisión')
  @Post('copropiedad/:copropiedadId/cartera/cargas')
  @Throttle(LIMITE_ARCHIVOS)
  @UseInterceptors(FileInterceptor('archivo', OPCIONES_CARGA))
  subir(
    @Param('copropiedadId', idPipe) copropiedadId: number,
    @UploadedFile() archivo: StoredUpload | undefined,
    @Req() req: Request,
  ) {
    if (!archivo) {
      throw new BadRequestException('Envía el archivo en el campo "archivo"');
    }
    // req.user lo deja AuthMiddleware
    return this.carteraService.subir(copropiedadId, req.user!.userId, archivo);
  }

  @Get('copropiedad/:copropiedadId/cartera/cargas')
  findAll(@Param('copropiedadId', idPipe) copropiedadId: number) {
    return this.carteraService.findAll(copropiedadId);
  }

  @Get('copropiedad/:copropiedadId/cartera/cargas/:id')
  findOne(
    @Param('copropiedadId', idPipe) copropiedadId: number,
    @Param('id', idPipe) id: number,
  ) {
    return this.carteraService.findOne(copropiedadId, id);
  }

  @Accion('Carga de cartera confirmada')
  @Post('copropiedad/:copropiedadId/cartera/cargas/:id/confirmar')
  @HttpCode(200)
  confirmar(
    @Param('copropiedadId', idPipe) copropiedadId: number,
    @Param('id', idPipe) id: number,
  ) {
    return this.carteraService.confirmar(copropiedadId, id);
  }
}

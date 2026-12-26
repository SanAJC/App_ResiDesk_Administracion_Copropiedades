import {
  BadRequestException,
  Body,
  Controller,
  Get,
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
import { CopropiedadService } from './copropiedad.service.js';
import { CreateCopropiedadDto, UpdateCopropiedadDto } from './dto/copropiedad.js';
import { CopropiedadPipe } from './pipes/copropiedad.pipe.js';
import { OPCIONES_LOGO } from './utils/logo.js';
import { Accion } from '../../common/logs/accion.decorator.js';
import { Throttle } from '@nestjs/throttler';
import { LIMITE_ARCHIVOS } from '../../common/limites.js';

// @Roles va en cada ruta porque la del logo es pública
@Controller('copropiedad')
export class CopropiedadController {
  constructor(
    private readonly copropiedadService: CopropiedadService,
    @InjectDisk('logos') private readonly logos: StorageDisk,
  ) {}

  @Accion('Copropiedad creada')
  @Roles([Rol.ADMINISTRADOR])
  @Post()
  create(@Body(CopropiedadPipe) data: CreateCopropiedadDto) {
    return this.copropiedadService.create(data);
  }

  @Roles([Rol.ADMINISTRADOR])
  @Get()
  findAll(@Query('activa', new ParseBoolPipe({ optional: true })) activa?: boolean) {
    return this.copropiedadService.findAll(activa);
  }

  @Get('logo/:file')
  logo(
    @Param('file') file: string,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return serveFile(this.logos, file, { req, res, disposition: 'inline' });
  }

  @Roles([Rol.ADMINISTRADOR])
  @Get(':id')
  findOne(@Param('id', new IdPipe(MAX_INT)) id: number) {
    return this.copropiedadService.findOne(id);
  }

  @Accion('Copropiedad actualizada')
  @Roles([Rol.ADMINISTRADOR])
  @Patch(':id')
  update(
    @Param('id', new IdPipe(MAX_INT)) id: number,
    @Body(CopropiedadPipe) data: UpdateCopropiedadDto,
  ) {
    return this.copropiedadService.update(id, data);
  }

  @Accion('Código de registro cambiado')
  @Roles([Rol.ADMINISTRADOR])
  @Post(':id/codigo')
  renovarCodigo(@Param('id', new IdPipe(MAX_INT)) id: number) {
    return this.copropiedadService.renovarCodigo(id);
  }

  @Accion('Logo de copropiedad cambiado')
  @Roles([Rol.ADMINISTRADOR])
  @Post(':id/logo')
  @Throttle(LIMITE_ARCHIVOS)
  @UseInterceptors(FileInterceptor('logo', OPCIONES_LOGO))
  updateLogo(
    @Param('id', new IdPipe(MAX_INT)) id: number,
    @UploadedFile() file: StoredUpload | undefined,
  ) {
    if (!file) {
      throw new BadRequestException('Envía el archivo en el campo "logo"');
    }
    return this.copropiedadService.updateLogo(id, file.key);
  }
}

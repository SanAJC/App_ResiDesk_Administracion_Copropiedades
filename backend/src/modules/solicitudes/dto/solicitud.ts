import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsNotEmpty, IsOptional, IsString, Matches, Max, MaxLength, Min } from 'class-validator';
import { EstadoSolicitud } from '../../../generated/prisma/enums.js';
import { MAX_INT, MAX_SMALLINT } from '../../catalogos/utils/limites.js';

export class CreateSolicitudDto {
  @IsInt()
  @Min(1)
  @Max(MAX_INT)
  unidad_id: number;

  @IsInt()
  @Min(1)
  @Max(MAX_SMALLINT)
  categoria_solicitud_id: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  asunto: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(5000)
  descripcion: string;
}

export class ResponderDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(5000)
  respuesta: string;
}

export class NotaDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  mensaje: string;
}

export class FiltroSolicitudesDto {
  @IsOptional()
  @IsEnum(EstadoSolicitud)
  estado?: EstadoSolicitud;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(MAX_SMALLINT)
  categoriaId?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100000)
  pagina?: number;
}

export class FiltroBandejaDto extends FiltroSolicitudesDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(MAX_INT)
  copropiedadId?: number;
}

export class FiltroInformeDto {
  // Mes del informe, ej. 2026-12
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, { message: 'mes debe tener el formato AAAA-MM' })
  mes: string;
}

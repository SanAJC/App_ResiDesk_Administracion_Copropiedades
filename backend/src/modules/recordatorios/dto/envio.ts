import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';
import { MAX_INT } from '../../catalogos/utils/limites.js';

export class CreateEnvioDto {
  // Por defecto, todo el que esté en mora (1 día o más)
  @ValidateIf((_, value) => value !== undefined)
  @IsInt()
  @Min(0)
  @Max(MAX_INT)
  dias_mora_desde?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(MAX_INT)
  dias_mora_hasta?: number | null;

  // Código que empieza así, por ejemplo "T2-" para una torre
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MaxLength(20)
  prefijo?: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(5000)
  @IsInt({ each: true })
  @Min(1, { each: true })
  @Max(MAX_INT, { each: true })
  unidad_ids?: number[];
}

// Filtro de la vista previa: llega en la URL, por eso los números se convierten
export class FiltroVistaPreviaDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(MAX_INT)
  dias_mora_desde?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(MAX_INT)
  dias_mora_hasta?: number;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  prefijo?: string;
}

export class PaginaDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100000)
  pagina?: number;
}

export class FiltroResumenDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(MAX_INT)
  copropiedadId?: number;
}

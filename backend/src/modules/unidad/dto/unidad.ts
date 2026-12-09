import {
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';
import { MAX_SMALLINT } from '../../catalogos/utils/limites.js';

export class CreateUnidadDto {
  @IsInt()
  @Min(1)
  @Max(MAX_SMALLINT)
  tipo_unidad_id: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  codigo: string;

  @IsNumber({ maxDecimalPlaces: 4 })
  @IsPositive()
  @Max(100)
  coeficiente: number;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @Max(999999.99)
  area_m2?: number | null;
}

export class UpdateUnidadDto {
  @ValidateIf((_, value) => value !== undefined)
  @IsInt()
  @Min(1)
  @Max(MAX_SMALLINT)
  tipo_unidad_id?: number;

  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  codigo?: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsNumber({ maxDecimalPlaces: 4 })
  @IsPositive()
  @Max(100)
  coeficiente?: number;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @Max(999999.99)
  area_m2?: number | null;
}

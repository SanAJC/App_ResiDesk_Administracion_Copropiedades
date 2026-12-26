import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';
import { MAX_INT } from '../../catalogos/utils/limites.js';

const MAX_VALOR = 9999999999.99;
// Un año de anticipación es más que suficiente
const MAX_HORAS = 8760;

export class CreateZonaDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  nombre: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  descripcion?: string | null;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(MAX_INT)
  capacidad?: number | null;

  // Solo informativos: la plataforma no cobra
  @ValidateIf((_, value) => value !== undefined)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(MAX_VALOR)
  valor_reserva?: number;

  @ValidateIf((_, value) => value !== undefined)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(MAX_VALOR)
  valor_deposito?: number;

  @ValidateIf((_, value) => value !== undefined)
  @IsInt()
  @Min(0)
  @Max(MAX_HORAS)
  anticipacion_min_horas?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(MAX_INT)
  max_reservas_mes?: number | null;

  // false = la reserva queda aprobada al solicitarla
  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  requiere_aprobacion?: boolean;

  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  bloquea_morosos?: boolean;

  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  activa?: boolean;
}

// Los obligatorios se pueden omitir, pero no enviar en null.
// descripcion, capacidad y max_reservas_mes en null se borran.
export class UpdateZonaDto {
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  nombre?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  descripcion?: string | null;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(MAX_INT)
  capacidad?: number | null;

  @ValidateIf((_, value) => value !== undefined)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(MAX_VALOR)
  valor_reserva?: number;

  @ValidateIf((_, value) => value !== undefined)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(MAX_VALOR)
  valor_deposito?: number;

  @ValidateIf((_, value) => value !== undefined)
  @IsInt()
  @Min(0)
  @Max(MAX_HORAS)
  anticipacion_min_horas?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(MAX_INT)
  max_reservas_mes?: number | null;

  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  requiere_aprobacion?: boolean;

  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  bloquea_morosos?: boolean;

  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  activa?: boolean;
}

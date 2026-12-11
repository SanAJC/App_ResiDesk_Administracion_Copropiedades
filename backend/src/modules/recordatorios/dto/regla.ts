import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';
import { MAX_INT } from '../../catalogos/utils/limites.js';

const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

export class CreateReglaDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  nombre: string;

  // Con 0 días de mora la regla cubre "antes" y "al vencer"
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

  @IsInt()
  @Min(1)
  @Max(28)
  dia_envio_mes: number;

  // De 07:00 a 19:00 (Ley 2300 de 2023)
  @ValidateIf((_, value) => value !== undefined)
  @Matches(HORA, { message: 'hora_envio debe tener el formato HH:MM' })
  hora_envio?: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  activa?: boolean;
}

export class UpdateReglaDto {
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  nombre?: string;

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

  @ValidateIf((_, value) => value !== undefined)
  @IsInt()
  @Min(1)
  @Max(28)
  dia_envio_mes?: number;

  @ValidateIf((_, value) => value !== undefined)
  @Matches(HORA, { message: 'hora_envio debe tener el formato HH:MM' })
  hora_envio?: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  activa?: boolean;
}

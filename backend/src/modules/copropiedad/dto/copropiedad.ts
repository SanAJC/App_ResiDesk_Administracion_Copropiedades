import {
  IsBoolean,
  IsEmail,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';
import { MAX_INT } from '../../catalogos/utils/limites.js';

export class CreateCopropiedadDto {
  // Admite puntos y espacios; el formato se revisa en el pipe
  @IsString()
  @IsNotEmpty()
  @MaxLength(25)
  nit: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  nombre: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  direccion: string;

  @IsInt()
  @Min(1)
  @Max(MAX_INT)
  ciudad_id: number;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  telefono?: string | null;

  @IsOptional()
  @IsEmail()
  @MaxLength(120)
  correo?: string | null;
}

// Los obligatorios se pueden omitir, pero no enviar en null.
// telefono y correo en null se borran.
export class UpdateCopropiedadDto {
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  @MaxLength(25)
  nit?: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  nombre?: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  direccion?: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsInt()
  @Min(1)
  @Max(MAX_INT)
  ciudad_id?: number;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  telefono?: string | null;

  @IsOptional()
  @IsEmail()
  @MaxLength(120)
  correo?: string | null;

  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  activa?: boolean;
}

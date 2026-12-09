import { Type } from 'class-transformer';
import {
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
import { MAX_SMALLINT } from '../../catalogos/utils/limites.js';

export class CreatePersonaDto {
  @IsInt()
  @Min(1)
  @Max(MAX_SMALLINT)
  tipo_documento_id: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  numero_documento: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  nombres: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  apellidos: string;

  @IsOptional()
  @IsEmail()
  @MaxLength(120)
  correo?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  telefono?: string | null;
}

export class UpdatePersonaDto {
  @ValidateIf((_, value) => value !== undefined)
  @IsInt()
  @Min(1)
  @Max(MAX_SMALLINT)
  tipo_documento_id?: number;

  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  numero_documento?: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  nombres?: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  apellidos?: string;

  @IsOptional()
  @IsEmail()
  @MaxLength(120)
  correo?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  telefono?: string | null;
}

export class FiltroPersonaDto {
  @IsOptional()
  @IsString()
  @MaxLength(80)
  buscar?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100000)
  pagina?: number;
}

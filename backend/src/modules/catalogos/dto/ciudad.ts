import { IsInt, IsNotEmpty, IsString, Max, MaxLength, Min, ValidateIf } from 'class-validator';
import { MAX_SMALLINT } from '../utils/limites.js';

export class CreateCiudadDto {
  @IsInt()
  @Min(1)
  @Max(MAX_SMALLINT)
  departamento_id: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  nombre: string;
}

// Los campos se pueden omitir, pero no enviar en null
export class UpdateCiudadDto {
  @ValidateIf((_, value) => value !== undefined)
  @IsInt()
  @Min(1)
  @Max(MAX_SMALLINT)
  departamento_id?: number;

  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  nombre?: string;
}

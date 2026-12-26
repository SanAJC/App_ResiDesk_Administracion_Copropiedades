import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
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

// Sin zona horaria se toma la hora de Bogotá
const FECHA_HORA = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(Z|[+-]\d{2}:\d{2})?$/;
const MENSAJE_FECHA = 'La fecha debe tener el formato AAAA-MM-DDTHH:MM (hora de Bogotá)';

export class CreateAsambleaDto {
  // 1 ordinaria, 2 extraordinaria
  @IsInt()
  @Min(1)
  @Max(2)
  tipo_asamblea_id: number;

  // 1 presencial, 2 virtual, 3 mixta
  @IsInt()
  @Min(1)
  @Max(3)
  modalidad_asamblea_id: number;

  @Matches(FECHA_HORA, { message: MENSAJE_FECHA })
  fecha_hora: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  lugar?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  enlace_virtual?: string | null;

  // En el orden en que se tratarán
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(50)
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  @MaxLength(300, { each: true })
  orden_dia?: string[];
}

// Si se envía orden_dia, reemplaza la lista completa. lugar y enlace en null se borran.
export class UpdateAsambleaDto {
  @ValidateIf((_, value) => value !== undefined)
  @IsInt()
  @Min(1)
  @Max(2)
  tipo_asamblea_id?: number;

  @ValidateIf((_, value) => value !== undefined)
  @IsInt()
  @Min(1)
  @Max(3)
  modalidad_asamblea_id?: number;

  @ValidateIf((_, value) => value !== undefined)
  @Matches(FECHA_HORA, { message: MENSAJE_FECHA })
  fecha_hora?: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  lugar?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  enlace_virtual?: string | null;

  @ValidateIf((_, value) => value !== undefined)
  @IsArray()
  @ArrayMaxSize(50)
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  @MaxLength(300, { each: true })
  orden_dia?: string[];
}

export class DocumentoDto {
  // Si no se envía, se usa el nombre del archivo
  @IsOptional()
  @IsString()
  @MaxLength(150)
  nombre?: string;
}

export class AsistenciaDto {
  @IsInt()
  @Min(1)
  @Max(MAX_INT)
  unidad_id: number;

  @IsBoolean()
  asistira: boolean;
}

export class FiltroAsambleasDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100000)
  pagina?: number;
}

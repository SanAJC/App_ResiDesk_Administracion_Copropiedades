import {
  IsBoolean,
  IsInt,
  IsISO8601,
  IsOptional,
  Matches,
  Max,
  Min,
  ValidateIf,
} from 'class-validator';
import { MAX_INT, MAX_SMALLINT } from '../../catalogos/utils/limites.js';

const FORMATO_FECHA = /^\d{4}-\d{2}-\d{2}$/;

export class CreateUnidadPersonaDto {
  @IsInt()
  @Min(1)
  @Max(MAX_INT)
  persona_id: number;

  @IsInt()
  @Min(1)
  @Max(MAX_SMALLINT)
  tipo_vinculo_id: number;

  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  es_principal?: boolean;

  @ValidateIf((_, value) => value !== undefined)
  @Matches(FORMATO_FECHA)
  @IsISO8601({ strict: true })
  fecha_inicio?: string;
}

export class UpdateUnidadPersonaDto {
  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  es_principal?: boolean;

  // null vuelve a dejar el vínculo vigente
  @IsOptional()
  @Matches(FORMATO_FECHA)
  @IsISO8601({ strict: true })
  fecha_fin?: string | null;
}

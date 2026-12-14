import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';
import { MAX_INT } from '../../catalogos/utils/limites.js';

export class FiltroPanelDto {
  /** Sin él, se suman todas las copropiedades activas. */
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(MAX_INT)
  copropiedadId?: number;
}

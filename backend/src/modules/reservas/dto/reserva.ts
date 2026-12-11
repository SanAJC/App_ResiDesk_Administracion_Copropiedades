import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString, Matches, Max, MaxLength, Min } from 'class-validator';
import { EstadoReserva } from '../../../generated/prisma/enums.js';
import { MAX_INT } from '../../catalogos/utils/limites.js';

// Sin zona horaria se toma la hora de Bogotá
const FECHA_HORA = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(Z|[+-]\d{2}:\d{2})?$/;
const FECHA = /^\d{4}-\d{2}-\d{2}$/;

export class CreateReservaDto {
  @IsInt()
  @Min(1)
  @Max(MAX_INT)
  zona_comun_id: number;

  @IsInt()
  @Min(1)
  @Max(MAX_INT)
  unidad_id: number;

  // Inicio del turno, tal como lo devuelve la disponibilidad
  @Matches(FECHA_HORA, { message: 'inicio debe tener el formato AAAA-MM-DDTHH:MM (hora de Bogotá)' })
  inicio: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  observacion?: string | null;
}

export class DisponibilidadDto {
  @Matches(FECHA, { message: 'desde debe tener el formato AAAA-MM-DD' })
  desde: string;

  @Matches(FECHA, { message: 'hasta debe tener el formato AAAA-MM-DD' })
  hasta: string;
}

export class FiltroReservasDto {
  @IsOptional()
  @IsEnum(EstadoReserva)
  estado?: EstadoReserva;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(MAX_INT)
  zonaId?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100000)
  pagina?: number;
}

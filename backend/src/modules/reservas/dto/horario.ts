import { IsInt, Matches, Max, Min, ValidateIf } from 'class-validator';

const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
const MENSAJE_HORA = 'La hora debe tener el formato HH:MM';

export class CreateHorarioDto {
  // 1 = lunes ... 7 = domingo
  @IsInt()
  @Min(1)
  @Max(7)
  dia_semana: number;

  @Matches(HORA, { message: MENSAJE_HORA })
  hora_inicio: string;

  @Matches(HORA, { message: MENSAJE_HORA })
  hora_fin: string;

  @IsInt()
  @Min(5)
  @Max(1440)
  duracion_turno_min: number;
}

export class UpdateHorarioDto {
  @ValidateIf((_, value) => value !== undefined)
  @IsInt()
  @Min(1)
  @Max(7)
  dia_semana?: number;

  @ValidateIf((_, value) => value !== undefined)
  @Matches(HORA, { message: MENSAJE_HORA })
  hora_inicio?: string;

  @ValidateIf((_, value) => value !== undefined)
  @Matches(HORA, { message: MENSAJE_HORA })
  hora_fin?: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsInt()
  @Min(5)
  @Max(1440)
  duracion_turno_min?: number;
}

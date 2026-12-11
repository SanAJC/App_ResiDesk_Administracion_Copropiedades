import { IsNotEmpty, IsString, Matches, MaxLength } from 'class-validator';

// Sin zona horaria se toma la hora de Bogotá
const FECHA_HORA = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(Z|[+-]\d{2}:\d{2})?$/;
const MENSAJE = 'La fecha debe tener el formato AAAA-MM-DDTHH:MM (hora de Bogotá)';

export class CreateBloqueoDto {
  @Matches(FECHA_HORA, { message: MENSAJE })
  inicio: string;

  @Matches(FECHA_HORA, { message: MENSAJE })
  fin: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  motivo: string;
}

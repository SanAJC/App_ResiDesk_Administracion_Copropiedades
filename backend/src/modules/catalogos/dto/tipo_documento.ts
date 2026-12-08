import { IsNotEmpty, IsString, MaxLength, ValidateIf } from 'class-validator';

export class CreateTipoDocumentoDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(5)
  codigo: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(40)
  nombre: string;
}

// Los campos se pueden omitir, pero no enviar en null
export class UpdateTipoDocumentoDto {
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  @MaxLength(5)
  codigo?: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  @MaxLength(40)
  nombre?: string;
}

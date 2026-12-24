import { Equals, IsEmail, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min, MinLength } from "class-validator";

export class RegisterDto {
    // Se usa como usuario.correo_login y persona.correo
    @IsEmail()
    @IsNotEmpty()
    @MaxLength(120)
    email: string;

    @IsString()
    @IsNotEmpty()
    @MinLength(5)
    @MaxLength(72) // bcrypt ignora lo que pase de 72 bytes
    password: string;

    // Id del catálogo tipo_documento
    @IsInt()
    @Min(1)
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
    @IsString()
    @MaxLength(20)
    telefono?: string;

    // Lo entrega la administradora; admite minúsculas, espacios y guiones
    @IsString()
    @IsNotEmpty()
    @MaxLength(20)
    codigo_copropiedad: string;

    // Autorización de tratamiento de datos (Ley 1581 de 2012): sin ella no hay cuenta
    @Equals(true, { message: 'Debes autorizar el tratamiento de tus datos personales' })
    autoriza_datos: boolean;
}

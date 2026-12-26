import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class NombreDto {
  // Cada catálogo tiene además su propio límite (ver utils/catalogo_simple.ts)
  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  nombre: string;
}

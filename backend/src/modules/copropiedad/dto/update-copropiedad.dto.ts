import { PartialType } from '@nestjs/mapped-types';
import { CreateCopropiedadDto } from './create-copropiedad.dto.js';

export class UpdateCopropiedadDto extends PartialType(CreateCopropiedadDto) {}

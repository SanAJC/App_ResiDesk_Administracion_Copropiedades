import { PartialType } from '@nestjs/mapped-types';
import { CreateCarteraDto } from './create-cartera.dto.js';

export class UpdateCarteraDto extends PartialType(CreateCarteraDto) {}

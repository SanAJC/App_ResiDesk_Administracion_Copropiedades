import { PartialType } from '@nestjs/mapped-types';
import { CreateAsambleaDto } from './create-asamblea.dto.js';

export class UpdateAsambleaDto extends PartialType(CreateAsambleaDto) {}

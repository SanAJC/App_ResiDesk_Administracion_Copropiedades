import { Injectable } from '@nestjs/common';
import { CreateCopropiedadDto } from './dto/create-copropiedad.dto.js';
import { UpdateCopropiedadDto } from './dto/update-copropiedad.dto.js';

@Injectable()
export class CopropiedadService {
  create(createCopropiedadDto: CreateCopropiedadDto) {
    return 'This action adds a new copropiedad';
  }

  findAll() {
    return `This action returns all copropiedad`;
  }

  findOne(id: number) {
    return `This action returns a #${id} copropiedad`;
  }

  update(id: number, updateCopropiedadDto: UpdateCopropiedadDto) {
    return `This action updates a #${id} copropiedad`;
  }

  remove(id: number) {
    return `This action removes a #${id} copropiedad`;
  }
}

import { Injectable } from '@nestjs/common';
import { CreateAsambleaDto } from './dto/create-asamblea.dto.js';
import { UpdateAsambleaDto } from './dto/update-asamblea.dto.js';

@Injectable()
export class AsambleasService {
  create(createAsambleaDto: CreateAsambleaDto) {
    return 'This action adds a new asamblea';
  }

  findAll() {
    return `This action returns all asambleas`;
  }

  findOne(id: number) {
    return `This action returns a #${id} asamblea`;
  }

  update(id: number, updateAsambleaDto: UpdateAsambleaDto) {
    return `This action updates a #${id} asamblea`;
  }

  remove(id: number) {
    return `This action removes a #${id} asamblea`;
  }
}

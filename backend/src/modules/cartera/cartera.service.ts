import { Injectable } from '@nestjs/common';
import { CreateCarteraDto } from './dto/create-cartera.dto.js';
import { UpdateCarteraDto } from './dto/update-cartera.dto.js';

@Injectable()
export class CarteraService {
  create(createCarteraDto: CreateCarteraDto) {
    return 'This action adds a new cartera';
  }

  findAll() {
    return `This action returns all cartera`;
  }

  findOne(id: number) {
    return `This action returns a #${id} cartera`;
  }

  update(id: number, updateCarteraDto: UpdateCarteraDto) {
    return `This action updates a #${id} cartera`;
  }

  remove(id: number) {
    return `This action removes a #${id} cartera`;
  }
}

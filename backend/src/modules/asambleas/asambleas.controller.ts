import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { AsambleasService } from './asambleas.service.js';
import { CreateAsambleaDto } from './dto/create-asamblea.dto.js';
import { UpdateAsambleaDto } from './dto/update-asamblea.dto.js';

@Controller('asambleas')
export class AsambleasController {
  constructor(private readonly asambleasService: AsambleasService) {}

  @Post()
  create(@Body() createAsambleaDto: CreateAsambleaDto) {
    return this.asambleasService.create(createAsambleaDto);
  }

  @Get()
  findAll() {
    return this.asambleasService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.asambleasService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateAsambleaDto: UpdateAsambleaDto) {
    return this.asambleasService.update(+id, updateAsambleaDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.asambleasService.remove(+id);
  }
}

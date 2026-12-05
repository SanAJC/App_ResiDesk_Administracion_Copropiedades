import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { CopropiedadService } from './copropiedad.service.js';
import { CreateCopropiedadDto } from './dto/create-copropiedad.dto.js';
import { UpdateCopropiedadDto } from './dto/update-copropiedad.dto.js';

@Controller('copropiedad')
export class CopropiedadController {
  constructor(private readonly copropiedadService: CopropiedadService) {}

  @Post()
  create(@Body() createCopropiedadDto: CreateCopropiedadDto) {
    return this.copropiedadService.create(createCopropiedadDto);
  }

  @Get()
  findAll() {
    return this.copropiedadService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.copropiedadService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateCopropiedadDto: UpdateCopropiedadDto) {
    return this.copropiedadService.update(+id, updateCopropiedadDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.copropiedadService.remove(+id);
  }
}

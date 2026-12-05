import { Test, TestingModule } from '@nestjs/testing';
import { CopropiedadController } from './copropiedad.controller.js';
import { CopropiedadService } from './copropiedad.service.js';

describe('CopropiedadController', () => {
  let controller: CopropiedadController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CopropiedadController],
      providers: [CopropiedadService],
    }).compile();

    controller = module.get<CopropiedadController>(CopropiedadController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});

import { Test, TestingModule } from '@nestjs/testing';
import { AsambleasController } from './asambleas.controller.js';
import { AsambleasService } from './asambleas.service.js';

describe('AsambleasController', () => {
  let controller: AsambleasController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AsambleasController],
      providers: [AsambleasService],
    }).compile();

    controller = module.get<AsambleasController>(AsambleasController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});

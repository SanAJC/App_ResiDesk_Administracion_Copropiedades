import { Test, TestingModule } from '@nestjs/testing';
import { AsambleasService } from './asambleas.service.js';

describe('AsambleasService', () => {
  let service: AsambleasService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AsambleasService],
    }).compile();

    service = module.get<AsambleasService>(AsambleasService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});

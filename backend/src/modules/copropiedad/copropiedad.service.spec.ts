import { Test, TestingModule } from '@nestjs/testing';
import { CopropiedadService } from './copropiedad.service.js';

describe('CopropiedadService', () => {
  let service: CopropiedadService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CopropiedadService],
    }).compile();

    service = module.get<CopropiedadService>(CopropiedadService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});

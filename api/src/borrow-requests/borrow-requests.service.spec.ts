import { Test } from '@nestjs/testing';
import { BorrowRequestsService } from './borrow-requests.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('BorrowRequestsService', () => {
  let service: BorrowRequestsService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        BorrowRequestsService,
        {
          provide: PrismaService,
          useValue: {},
        },
      ],
    }).compile();

    service = module.get<BorrowRequestsService>(
      BorrowRequestsService,
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
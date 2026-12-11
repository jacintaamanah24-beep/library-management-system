
import { Test } from '@nestjs/testing';
import { BorrowRequestsController } from '../borrow-requests/borrow-requests.controller.js';
import { BorrowRequestsService } from '../borrow-requests/borrow-requests.service.js';

describe('BorrowRequestsController', () => {
  let controller: BorrowRequestsController;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      controllers: [BorrowRequestsController],
      providers: [
        {
          provide: BorrowRequestsService,
          useValue: {},
        },
      ],
    }).compile();

    controller = module.get<BorrowRequestsController>(
      BorrowRequestsController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});

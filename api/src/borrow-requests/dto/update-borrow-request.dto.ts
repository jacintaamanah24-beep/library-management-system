import { BorrowStatus } from '@prisma/client';

export class UpdateBorrowRequestDto {
  status: BorrowStatus;
  dueDate?: string;
}

import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { calculateFine } from './fine-calculator.js';

@Injectable()
export class BorrowRequestsService {
  constructor(private prisma: PrismaService) {}

  // Patron submits a borrowing request
  async create(userId: number, bookId: number) {
    const book = await this.prisma.book.findUnique({
      where: { id: bookId },
    });

    if (!book) {
      throw new NotFoundException('Book not found');
    }

    return this.prisma.borrowRequest.create({
      data: {
        userId,
        bookId,
        bookTitle: book.title,
        bookAuthor: book.author,
      },
    });
  }

  // Librarian views all borrowing requests
  async findAll() {
    return this.prisma.borrowRequest.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        book: true,
      },
      orderBy: {
        requestDate: 'desc',
      },
    });
  }

  // Patron views their own borrowing requests
  async findMyRequests(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      include: {
        book: true,
      },
      orderBy: {
        requestDate: 'desc',
      },
    });
  }

  // Librarian updates a borrowing request
  async updateStatus(
    id: number,
    status: BorrowStatus,
    dueDate?: Date,
  ) {
    const request = await this.prisma.borrowRequest.findUnique({
      where: { id },
    });

    if (!request) {
      throw new NotFoundException('Borrowing request not found');
    }

    const data: {
      status: BorrowStatus;
      dueDate?: Date;
      returnDate?: Date;
      fineAmount?: number;
    } = { status };

    if (dueDate) {
      data.dueDate = dueDate;
    }

    if (status === BorrowStatus.RETURNED) {
      if (!request.dueDate && !dueDate) {
        throw new BadRequestException(
          'A due date must be set before returning the book',
        );
      }

      const returnDate = new Date();
      const effectiveDueDate = dueDate ?? request.dueDate!;

      data.returnDate = returnDate;
      data.fineAmount = calculateFine(
        effectiveDueDate,
        returnDate,
      );
    }

    return this.prisma.borrowRequest.update({
      where: { id },
      data,
    });
  }
}

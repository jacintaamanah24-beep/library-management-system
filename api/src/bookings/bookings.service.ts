
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { BookingStatus } from '@prisma/client';

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService) {}

  // Create a booking and prevent overlapping reservations
  async create(
    userId: number,
    spaceId: number,
    date: string,
    startTime: string,
    endTime: string,
  ) {
    const bookingDate = new Date(`${date}T00:00:00`);
    const start = new Date(`${date}T${startTime}:00`);
    const end = new Date(`${date}T${endTime}:00`);

    if (
      Number.isNaN(bookingDate.getTime()) ||
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime())
    ) {
      throw new BadRequestException('Invalid booking date or time');
    }

    if (end <= start) {
      throw new BadRequestException(
        'End time must be later than start time',
      );
    }

    const space = await this.prisma.space.findUnique({
      where: { id: spaceId },
    });

    if (!space) {
      throw new NotFoundException('Space not found');
    }

    const conflictingBooking =
      await this.prisma.booking.findFirst({
        where: {
          spaceId,
          date: bookingDate,
          status: {
            not: BookingStatus.CANCELLED,
          },
          startTime: {
            lt: end,
          },
          endTime: {
            gt: start,
          },
        },
      });

    if (conflictingBooking) {
      throw new ConflictException(
        'This space is already booked for the selected time',
      );
    }

    return this.prisma.booking.create({
      data: {
        userId,
        spaceId,
        date: bookingDate,
        startTime: start,
        endTime: end,
      },
    });
  }

  // Librarian views all bookings
  async findAll() {
    return this.prisma.booking.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        space: true,
      },
      orderBy: {
        date: 'asc',
      },
    });
  }

  // Patron views their own bookings
  async findMyBookings(userId: number) {
    return this.prisma.booking.findMany({
      where: { userId },
      include: {
        space: true,
      },
      orderBy: {
        date: 'asc',
      },
    });
  }
}

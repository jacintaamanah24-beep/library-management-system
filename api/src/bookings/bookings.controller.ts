
import {
  Controller,
  Post,
  Get,
  Body,
  Req,
  UseGuards,
} from '@nestjs/common';

import { BookingsService } from './bookings.service.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';

@Controller('bookings')
@UseGuards(JwtAuthGuard)
export class BookingsController {
  constructor(
    private readonly bookingsService: BookingsService,
  ) {}

  // Patron creates a booking
  @Post()
  create(
    @Req() req: any,
    @Body() dto: CreateBookingDto,
  ) {
    return this.bookingsService.create(
      req.user.userId,
      dto.spaceId,
      dto.date,
      dto.startTime,
      dto.endTime,
    );
  }

  // Patron views their own bookings
  @Get('my-bookings')
  findMyBookings(@Req() req: any) {
    return this.bookingsService.findMyBookings(
      req.user.userId,
    );
  }

  // Librarian views all bookings
  @Get()
  @UseGuards(RolesGuard)
  @Roles('LIBRARIAN')
  findAll() {
    return this.bookingsService.findAll();
  }
}

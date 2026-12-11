
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  ParseIntPipe,
  UseGuards,
  Req,
} from '@nestjs/common';

import { ReviewsService } from './reviews.service.js';
import { CreateReviewDto } from './dto/create-review.dto.js';
import { UpdateReviewDto } from './dto/update-review.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';

@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Post(':bookId')
  @UseGuards(JwtAuthGuard)
  create(
    @Param('bookId', ParseIntPipe) bookId: number,
    @Body() dto: CreateReviewDto,
    @Req() req: any,
  ) {
    return this.reviewsService.create(
      req.user.userId,
      bookId,
      dto.rating,
      dto.comment,
    );
  }

  @Get('book/:bookId')
  findByBook(@Param('bookId', ParseIntPipe) bookId: number) {
    return this.reviewsService.findByBook(bookId);
  }

  @Patch(':reviewId')
  @UseGuards(JwtAuthGuard)
  update(
    @Param('reviewId', ParseIntPipe) reviewId: number,
    @Body() dto: UpdateReviewDto,
    @Req() req: any,
  ) {
    return this.reviewsService.update(
      reviewId,
      req.user.userId,
      dto.rating,
      dto.comment,
    );
  }

  @Delete(':reviewId')
  @UseGuards(JwtAuthGuard)
  remove(
    @Param('reviewId', ParseIntPipe) reviewId: number,
    @Req() req: any,
  ) {
    return this.reviewsService.remove(reviewId, req.user.userId);
  }
}

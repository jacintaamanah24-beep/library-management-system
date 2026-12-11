import { Test, TestingModule } from '@nestjs/testing';
import { ReviewsService } from './reviews.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { beforeEach, describe, expect, it, vi } from 'vitest';

describe('ReviewsService', () => {
  let service: ReviewsService;

  const prismaMock = {
    book: {
      findUnique: vi.fn(),
    },
    review: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
      aggregate: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReviewsService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
      ],
    }).compile();

    service = module.get<ReviewsService>(ReviewsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should successfully create a book review', async () => {
    const userId = 1;
    const bookId = 2;
    const rating = 5;
    const comment = 'Excellent book!';

    const mockBook = {
      id: bookId,
      title: 'The Great Gatsby',
    };

    const mockReview = {
      id: 1,
      userId,
      bookId,
      rating,
      comment,
    };

    prismaMock.book.findUnique.mockResolvedValue(mockBook);
    prismaMock.review.findUnique.mockResolvedValue(null);
    prismaMock.review.create.mockResolvedValue(mockReview);

    const result = await service.create(userId, bookId, rating, comment);

    expect(result).toEqual(mockReview);

    expect(prismaMock.book.findUnique).toHaveBeenCalledWith({
      where: { id: bookId },
    });

    expect(prismaMock.review.create).toHaveBeenCalledWith({
      data: { userId, bookId, rating, comment },
    });
  });

  it('should reject a rating below 1', async () => {
    await expect(service.create(1, 2, 0, 'Invalid rating')).rejects.toThrow(
      'Rating must be between 1 and 5',
    );
  });

  it('should reject a rating above 5', async () => {
    await expect(service.create(1, 2, 6, 'Invalid rating')).rejects.toThrow(
      'Rating must be between 1 and 5',
    );
  });
  it('should prevent a user from reviewing the same book twice', async () => {
    const existingReview = {
      id: 1,
      userId: 1,
      bookId: 2,
      rating: 4,
      comment: 'Already reviewed',
    };

    prismaMock.book.findUnique.mockResolvedValue({
      id: 2,
      title: 'The Great Gatsby',
    });

    prismaMock.review.findUnique.mockResolvedValue(existingReview);

    await expect(service.create(1, 2, 5, 'Another review')).rejects.toThrow(
      'You have already reviewed this book',
    );

    expect(prismaMock.review.create).not.toHaveBeenCalled();
  });
  it('should reject a review for a book that does not exist', async () => {
    prismaMock.book.findUnique.mockResolvedValue(null);

    await expect(service.create(1, 999, 5, 'Great book')).rejects.toThrow(
      'Book not found',
    );

    expect(prismaMock.review.create).not.toHaveBeenCalled();
  });
  it('should prevent a user from editing another users review', async () => {
    prismaMock.review.findUnique.mockResolvedValue({
      id: 1,
      userId: 2,
      bookId: 2,
      rating: 4,
      comment: 'Good book',
    });

    await expect(service.update(1, 1, 5, 'Updated comment')).rejects.toThrow(
      'You can only edit your own reviews',
    );

    expect(prismaMock.review.update).not.toHaveBeenCalled();
  });
  it('should prevent a user from deleting another users review', async () => {
    prismaMock.review.findUnique.mockResolvedValue({
      id: 1,
      userId: 2,
      bookId: 2,
      rating: 4,
      comment: 'Good book',
    });

    await expect(service.remove(1, 1)).rejects.toThrow(
      'You can only delete your own reviews',
    );

    expect(prismaMock.review.delete).not.toHaveBeenCalled();
  });
  it('should retrieve book reviews and calculate the average rating', async () => {
    const mockReviews = [
      { id: 1, userId: 1, bookId: 2, rating: 5, comment: 'Excellent' },
      { id: 2, userId: 2, bookId: 2, rating: 3, comment: 'Good' },
    ];

    prismaMock.book.findUnique.mockResolvedValue({
      id: 2,
      title: 'The Great Gatsby',
    });

    prismaMock.review.findMany.mockResolvedValue(mockReviews);

    prismaMock.review.aggregate.mockResolvedValue({
      _avg: { rating: 4 },
      _count: { rating: 2 },
    });

    const result = await service.findByBook(2);

    expect(result).toEqual({
      reviews: mockReviews,
      averageRating: 4,
      totalReviews: 2,
    });
  });
});

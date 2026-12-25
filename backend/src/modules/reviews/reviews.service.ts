import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { ProductType } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { UpsertReviewDto } from './dto/upsert-review.dto';

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  private parseProductType(raw: string): ProductType {
    const upper = (raw || '').toUpperCase();
    if (upper === 'BOT_EA' || upper === 'BOT') return ProductType.BOT_EA;
    if (upper === 'INDICATOR') return ProductType.INDICATOR;
    if (upper === 'SIGNAL') return ProductType.SIGNAL;
    throw new HttpException(
      { errorCode: 'REV_002', message: 'Loại sản phẩm không hợp lệ' },
      HttpStatus.BAD_REQUEST,
    );
  }

  private productFilter(productType: ProductType, productId: string) {
    if (productType === ProductType.INDICATOR) return { indicatorId: productId };
    if (productType === ProductType.SIGNAL) return { signalId: productId };
    return { botId: productId };
  }

  async findByProduct(rawType: string, productId: string) {
    const productType = this.parseProductType(rawType);
    const filter = this.productFilter(productType, productId);

    const reviews = await this.prisma.review.findMany({
      where: filter,
      include: {
        user: { select: { id: true, fullName: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    const totalCount = reviews.length;
    const averageRating =
      totalCount > 0
        ? Number(
            (
              reviews.reduce((sum, item) => sum + item.rating, 0) / totalCount
            ).toFixed(2),
          )
        : null;

    return {
      success: true,
      data: {
        reviews,
        averageRating,
        totalCount,
      },
    };
  }

  async getMyEligibility(rawType: string, productId: string, userId: string) {
    const productType = this.parseProductType(rawType);
    const filter = this.productFilter(productType, productId);

    const [license, myReview] = await Promise.all([
      this.prisma.license.findFirst({
        where: { userId, ...filter },
      }),
      this.prisma.review.findFirst({
        where: { userId, ...filter },
        include: { user: { select: { id: true, fullName: true } } },
      }),
    ]);

    return {
      success: true,
      data: {
        canReview: Boolean(license),
        reason: license ? 'OK' : 'NO_LICENSE',
        myReview: myReview || null,
      },
    };
  }

  async upsertReview(
    rawType: string,
    productId: string,
    userId: string,
    dto: UpsertReviewDto,
  ) {
    const productType = this.parseProductType(rawType);
    const filter = this.productFilter(productType, productId);
    const comment = dto.comment.trim();

    if (comment.length < 5 || comment.length > 1000) {
      throw new HttpException(
        { errorCode: 'REV_003', message: 'Nội dung đánh giá cần từ 5 đến 1000 ký tự' },
        HttpStatus.BAD_REQUEST,
      );
    }

    const license = await this.prisma.license.findFirst({
      where: { userId, ...filter },
    });

    if (!license) {
      throw new HttpException(
        {
          errorCode: 'REV_001',
          message: 'Chỉ khách hàng đã sở hữu License của sản phẩm này mới có thể gửi đánh giá',
        },
        HttpStatus.FORBIDDEN,
      );
    }

    const existing = await this.prisma.review.findFirst({
      where: { userId, ...filter },
    });

    const saved = existing
      ? await this.prisma.review.update({
          where: { id: existing.id },
          data: { rating: dto.rating, comment },
          include: { user: { select: { id: true, fullName: true } } },
        })
      : await this.prisma.review.create({
          data: {
            userId,
            productType,
            ...filter,
            rating: dto.rating,
            comment,
          },
          include: { user: { select: { id: true, fullName: true } } },
        });

    return { success: true, data: saved };
  }
}

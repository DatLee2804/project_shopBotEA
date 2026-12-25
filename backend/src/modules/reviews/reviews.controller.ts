import { Controller, Get, Put, Param, Body } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ReviewsService } from './reviews.service';
import { UpsertReviewDto } from './dto/upsert-review.dto';
import { Public } from '../../common/decorators/public.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('8. Reviews (Đánh giá từ khách có License)')
@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Public()
  @Get(':productType/:productId')
  @ApiOperation({ summary: '[READ] Xem danh sách đánh giá thật của sản phẩm' })
  findByProduct(
    @Param('productType') productType: string,
    @Param('productId') productId: string,
  ) {
    return this.reviewsService.findByProduct(productType, productId);
  }

  @ApiBearerAuth()
  @Get(':productType/:productId/me')
  @ApiOperation({ summary: '[READ] Kiểm tra quyền gửi đánh giá của user hiện tại' })
  getMyEligibility(
    @Param('productType') productType: string,
    @Param('productId') productId: string,
    @CurrentUser() user: { id: string },
  ) {
    return this.reviewsService.getMyEligibility(productType, productId, user.id);
  }

  @ApiBearerAuth()
  @Put(':productType/:productId')
  @ApiOperation({ summary: '[CREATE/UPDATE] Gửi hoặc cập nhật đánh giá (chỉ khách có License)' })
  upsertReview(
    @Param('productType') productType: string,
    @Param('productId') productId: string,
    @CurrentUser() user: { id: string },
    @Body() dto: UpsertReviewDto,
  ) {
    return this.reviewsService.upsertReview(productType, productId, user.id, dto);
  }
}

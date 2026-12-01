import { IsOptional, IsString, IsEnum, IsInt, Min, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';
import { IndicatorCategory, IndicatorStatus } from '@prisma/client';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class QueryIndicatorsDto {
  @ApiPropertyOptional({ description: 'Từ khóa tìm kiếm tên hoặc mô tả Indicator', example: 'SMC' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    description: 'Lọc theo nền tảng (ALL, MT4, MT5, BOTH)',
    enum: ['ALL', 'MT4', 'MT5', 'BOTH'],
  })
  @IsOptional()
  @IsString()
  platform?: string;

  @ApiPropertyOptional({
    description: 'Lọc theo danh mục Indicator',
    enum: IndicatorCategory,
  })
  @IsOptional()
  @IsEnum(IndicatorCategory)
  category?: IndicatorCategory;

  @ApiPropertyOptional({
    description: 'Lọc theo trạng thái duyệt',
    enum: IndicatorStatus,
  })
  @IsOptional()
  @IsEnum(IndicatorStatus)
  status?: IndicatorStatus;

  @ApiPropertyOptional({ description: 'Độ chính xác tối thiểu (%)', example: 80 })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  minAccuracy?: number;

  @ApiPropertyOptional({ description: 'Chỉ lọc Indicator Non-Repaint ("true")', example: 'true' })
  @IsOptional()
  @IsString()
  nonRepaint?: string;

  @ApiPropertyOptional({
    description: 'Kiểu sắp xếp nhanh (newest, price_asc, popular)',
    enum: ['newest', 'price_asc', 'popular'],
  })
  @IsOptional()
  @IsString()
  sort?: string;

  @ApiPropertyOptional({ description: 'Số trang hiện tại', default: 1, minimum: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  page?: number = 1;

  @ApiPropertyOptional({ description: 'Số lượng bản ghi mỗi trang', default: 12, minimum: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  limit?: number = 12;
}

import { IsOptional, IsString, IsEnum, IsInt, Min, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';
import { SignalCategory, SignalRisk, SignalStatus } from '@prisma/client';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class QuerySignalsDto {
  @ApiPropertyOptional({ description: 'Từ khóa tìm kiếm tên hoặc mô tả Signal', example: 'Gold' })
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
    description: 'Lọc theo danh mục phong cách Signal',
    enum: SignalCategory,
  })
  @IsOptional()
  @IsEnum(SignalCategory)
  category?: SignalCategory;

  @ApiPropertyOptional({
    description: 'Lọc theo mức độ rủi ro',
    enum: SignalRisk,
  })
  @IsOptional()
  @IsEnum(SignalRisk)
  riskLevel?: SignalRisk;

  @ApiPropertyOptional({
    description: 'Lọc theo trạng thái duyệt',
    enum: SignalStatus,
  })
  @IsOptional()
  @IsEnum(SignalStatus)
  status?: SignalStatus;

  @ApiPropertyOptional({ description: 'Tăng trưởng tối thiểu (%)', example: 100 })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  minGrowth?: number;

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

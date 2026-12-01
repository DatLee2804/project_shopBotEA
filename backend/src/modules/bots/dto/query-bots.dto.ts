import { IsOptional, IsString, IsEnum, IsInt, Min, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';
import { BotStatus } from '@prisma/client';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class QueryBotsDto {
  @ApiPropertyOptional({ description: 'Từ khóa tìm kiếm theo tên hoặc mô tả Bot EA', example: 'XAUUSD' })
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
    description: 'Lọc theo trạng thái duyệt (mặc định APPROVED)',
    enum: BotStatus,
  })
  @IsOptional()
  @IsEnum(BotStatus)
  status?: BotStatus;

  @ApiPropertyOptional({ description: 'Tỷ lệ Win Rate tối thiểu (%)', example: 70 })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  minWinRate?: number;

  @ApiPropertyOptional({ description: 'Mức Drawdown tối đa (%)', example: 20 })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  maxDrawdown?: number;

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

  @ApiPropertyOptional({ description: 'Trường sắp xếp', default: 'createdAt' })
  @IsOptional()
  @IsString()
  sortBy?: string = 'createdAt';

  @ApiPropertyOptional({ description: 'Thứ tự sắp xếp', enum: ['asc', 'desc'], default: 'desc' })
  @IsOptional()
  @IsString()
  sortOrder?: 'asc' | 'desc' = 'desc';
}

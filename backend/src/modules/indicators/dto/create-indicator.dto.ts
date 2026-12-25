import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsEnum,
  IsOptional,
  IsBoolean,
  MaxLength,
  Min,
} from 'class-validator';
import { Platform, IndicatorCategory } from '@prisma/client';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateIndicatorDto {
  @ApiProperty({
    description: 'Tên sản phẩm Chỉ báo (Indicator)',
    example: 'Ocean SMC OrderBlock & FVG Sniper',
  })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({
    description: 'Mô tả ngắn gọn về Indicator (tối đa 255 ký tự)',
    example: 'Tự động vẽ vùng Order Block, BOS/CHoCH và Fair Value Gap chuẩn SMC không vẽ lại',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  shortDesc: string;

  @ApiProperty({
    description: 'Bài viết mô tả chi tiết Indicator, hướng dẫn cài đặt (hỗ trợ Markdown)',
    example: '## Công dụng\nXác định dòng tiền tổ chức (Smart Money) trực quan trên biểu đồ MT4/MT5.',
  })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({
    description: 'Giá bán bản quyền vĩnh viễn (USD) — nhập 0 nếu miễn phí',
    example: 79,
    minimum: 0,
  })
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  price: number;

  @ApiPropertyOptional({
    description: 'Nền tảng MetaTrader hỗ trợ',
    enum: Platform,
    default: Platform.MT5,
    example: Platform.MT5,
  })
  @IsEnum(Platform)
  @IsOptional()
  platform?: Platform;

  @ApiPropertyOptional({
    description: 'Phiên bản hiện tại của Indicator',
    example: '1.0.0',
  })
  @IsString()
  @IsOptional()
  version?: string;

  @ApiPropertyOptional({
    description: 'Đường dẫn file thực thi (.ex4/.ex5) trên kho S3/R2',
    example: 'indicators/ocean-smc-sniper/main.ex5',
  })
  @IsString()
  @IsOptional()
  fileKey?: string;

  @ApiPropertyOptional({
    description: 'Đường dẫn file bản Demo (.ex4/.ex5)',
    example: 'indicators/ocean-smc-sniper/demo.ex5',
  })
  @IsString()
  @IsOptional()
  demoFileKey?: string;

  @ApiPropertyOptional({
    description: 'URL ảnh bìa sản phẩm Indicator',
    example: 'https://images.unsplash.com/photo-1642790106117-e829e14a795f?w=800&q=80',
  })
  @IsString()
  @IsOptional()
  thumbnailUrl?: string;

  @ApiPropertyOptional({
    description: 'Phân loại nhóm chỉ báo kỹ thuật',
    enum: IndicatorCategory,
    default: IndicatorCategory.SMC_ICT,
    example: IndicatorCategory.SMC_ICT,
  })
  @IsEnum(IndicatorCategory)
  @IsOptional()
  category?: IndicatorCategory;

  @ApiPropertyOptional({
    description: 'Độ chính xác tín hiệu (%)',
    example: 86.5,
  })
  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  accuracyRate?: number;

  @ApiPropertyOptional({
    description: 'Cam kết không vẽ lại tín hiệu (Non-Repaint)',
    default: true,
    example: true,
  })
  @IsBoolean()
  @IsOptional()
  isNonRepaint?: boolean;

  @ApiPropertyOptional({
    description: 'Hỗ trợ cảnh báo Popup / Telegram / Mobile Push',
    default: true,
    example: true,
  })
  @IsBoolean()
  @IsOptional()
  hasAlert?: boolean;

  @ApiPropertyOptional({
    description: 'Các khung thời gian hỗ trợ',
    example: 'M5, M15, H1, H4',
  })
  @IsString()
  @IsOptional()
  timeframes?: string;

  @ApiPropertyOptional({
    description: 'Link kiểm chứng Myfxbook hoặc MQL5 (https)',
  })
  @IsString()
  @IsOptional()
  verifyUrl?: string;
}

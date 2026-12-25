import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsEnum,
  IsOptional,
  MaxLength,
  Min,
} from 'class-validator';
import { Platform } from '@prisma/client';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateBotDto {
  @ApiProperty({
    description: 'Tên sản phẩm Bot EA',
    example: 'OceanGold AI Scalper Pro XAUUSD',
  })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({
    description: 'Mô tả ngắn hiển thị trên thẻ sản phẩm (tối đa 255 ký tự)',
    example: 'Bot giao dịch vàng tự động khung M5 với thuật toán quản lý vốn thông minh',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  shortDesc: string;

  @ApiProperty({
    description: 'Bài viết mô tả chi tiết chiến lược, thông số khuyến nghị (hỗ trợ Markdown)',
    example: '## Giới thiệu\nBot EA chuyên đánh XAUUSD khung M5 với SL cứng 15 pips, không nhồi lệnh.',
  })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({
    description: 'Giá bán bản quyền vĩnh viễn (USD) — nhập 0 nếu miễn phí',
    example: 149,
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
    description: 'Phiên bản hiện tại của Bot EA',
    example: '1.0.0',
  })
  @IsString()
  @IsOptional()
  version?: string;

  @ApiPropertyOptional({
    description: 'Đường dẫn file thực thi (.ex4/.ex5) trên kho lưu trữ S3/R2',
    example: 'bots/oceangold-ai-scalper/main.ex5',
  })
  @IsString()
  @IsOptional()
  fileKey?: string;

  @ApiPropertyOptional({
    description: 'Đường dẫn file bản Demo (.ex4/.ex5)',
    example: 'bots/oceangold-ai-scalper/demo.ex5',
  })
  @IsString()
  @IsOptional()
  demoFileKey?: string;

  @ApiPropertyOptional({
    description: 'URL ảnh bìa sản phẩm',
    example: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&q=80',
  })
  @IsString()
  @IsOptional()
  thumbnailUrl?: string;

  @ApiPropertyOptional({
    description: 'Tỷ lệ thắng Backtest (%)',
    example: 79.5,
  })
  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  winRate?: number;

  @ApiPropertyOptional({
    description: 'Sụt giảm tài khoản tối đa Max Drawdown (%)',
    example: 9.8,
  })
  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  maxDrawdown?: number;

  @ApiPropertyOptional({
    description: 'Hệ số lợi nhuận Profit Factor',
    example: 2.35,
  })
  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  profitFactor?: number;

  @ApiPropertyOptional({
    description: 'Số vốn nạp tối thiểu khuyến nghị để chạy Bot EA (USD)',
    example: 500,
    minimum: 0,
  })
  @IsNumber()
  @Min(0)
  @IsOptional()
  @Type(() => Number)
  minDeposit?: number;

  @ApiPropertyOptional({
    description: 'Link kiểm chứng Myfxbook hoặc MQL5 (https)',
  })
  @IsString()
  @IsOptional()
  verifyUrl?: string;
}

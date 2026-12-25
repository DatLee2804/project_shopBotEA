import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsEnum,
  IsOptional,
  IsInt,
  MaxLength,
  Min,
} from 'class-validator';
import { Platform, SignalCategory, SignalRisk } from '@prisma/client';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateSignalDto {
  @ApiProperty({
    description: 'Tên kênh Tín hiệu Giao dịch (Signal)',
    example: 'OceanAlpha Gold Institutional Live',
  })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({
    description: 'Mô tả ngắn hiển thị trên thẻ Signal (tối đa 255 ký tự)',
    example: 'Tài khoản Live thực chiến XAUUSD +348% sau 52 tuần, sao chép lệnh tự động độ trễ mili-giây',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  shortDesc: string;

  @ApiProperty({
    description: 'Bài viết mô tả chiến lược giao dịch, quy tắc quản lý vốn và cách copy',
    example: '## Chiến lược Live\nMỗi lệnh đều đặt SL cứng 1.2% Equity, tự động đồng bộ tỷ lệ Lot.',
  })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({
    description: 'Phí đăng ký sao chép tín hiệu (USD/tháng) — nhập 0 nếu miễn phí',
    example: 39,
    minimum: 0,
  })
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  price: number;

  @ApiPropertyOptional({
    description: 'Nền tảng hỗ trợ sao chép (MT4, MT5, BOTH)',
    enum: Platform,
    default: Platform.MT5,
    example: Platform.MT5,
  })
  @IsEnum(Platform)
  @IsOptional()
  platform?: Platform;

  @ApiPropertyOptional({
    description: 'Phiên bản hệ thống Copier / Signal',
    example: 'Live-v3.0',
  })
  @IsString()
  @IsOptional()
  version?: string;

  @ApiPropertyOptional({
    description: 'Đường dẫn file EA Copier đi kèm (.ex4/.ex5)',
    example: 'signals/oceanalpha-gold/oceanea_copier_v3.ex5',
  })
  @IsString()
  @IsOptional()
  fileKey?: string;

  @ApiPropertyOptional({
    description: 'Đường dẫn file bản Demo / Investor Read-only',
    example: 'signals/oceanalpha-gold/oceanea_copier_demo.ex5',
  })
  @IsString()
  @IsOptional()
  demoFileKey?: string;

  @ApiPropertyOptional({
    description: 'URL ảnh bìa / biểu đồ tăng trưởng Signal',
    example: 'https://images.unsplash.com/photo-1640340434855-6084b1f4901c?auto=format&fit=crop&w=600&q=80',
  })
  @IsString()
  @IsOptional()
  thumbnailUrl?: string;

  @ApiPropertyOptional({
    description: 'Nhóm phong cách giao dịch của Signal',
    enum: SignalCategory,
    default: SignalCategory.GOLD_SCALPING,
    example: SignalCategory.GOLD_SCALPING,
  })
  @IsEnum(SignalCategory)
  @IsOptional()
  category?: SignalCategory;

  @ApiPropertyOptional({
    description: 'Tổng mức tăng trưởng tài khoản Live (%)',
    example: 348.5,
  })
  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  growthPercent?: number;

  @ApiPropertyOptional({
    description: 'Lợi nhuận trung bình hàng tháng (%)',
    example: 14.6,
  })
  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  monthlyAvg?: number;

  @ApiPropertyOptional({
    description: 'Mức sụt giảm tài khoản tối đa Max Drawdown (%)',
    example: 8.4,
  })
  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  maxDrawdown?: number;

  @ApiPropertyOptional({
    description: 'Tỷ lệ lệnh thắng (%)',
    example: 79.2,
  })
  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  winRate?: number;

  @ApiPropertyOptional({
    description: 'Hệ số lợi nhuận Profit Factor',
    example: 2.54,
  })
  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  profitFactor?: number;

  @ApiPropertyOptional({
    description: 'Số lượng nhà đầu tư đang sao chép (Subscribers)',
    example: 214,
  })
  @IsInt()
  @Min(0)
  @IsOptional()
  @Type(() => Number)
  subscribers?: number;

  @ApiPropertyOptional({
    description: 'Số tuần hoạt động thực tế liên tục',
    example: 52,
  })
  @IsInt()
  @Min(1)
  @IsOptional()
  @Type(() => Number)
  weeksActive?: number;

  @ApiPropertyOptional({
    description: 'Phân loại mức độ rủi ro (LOW, MEDIUM, HIGH)',
    enum: SignalRisk,
    default: SignalRisk.LOW,
    example: SignalRisk.LOW,
  })
  @IsEnum(SignalRisk)
  @IsOptional()
  riskLevel?: SignalRisk;

  @ApiPropertyOptional({
    description: 'Tên máy chủ sàn giao dịch của tài khoản Master',
    example: 'ICMarketsSC-MT5-4',
  })
  @IsString()
  @IsOptional()
  brokerServer?: string;

  @ApiPropertyOptional({
    description: 'Số vốn tối thiểu khuyến nghị để copy an toàn (USD)',
    example: 300,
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

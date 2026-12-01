import { IsEnum, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { ProductType } from '@prisma/client';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateInquiryDto {
  @ApiProperty({
    description: 'Họ và tên khách hàng',
    example: 'Nguyễn Minh Hoàng',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  fullName: string;

  @ApiProperty({
    description: 'Số điện thoại hoặc Zalo liên hệ',
    example: '0909123456',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  phone: string;

  @ApiPropertyOptional({
    description: 'Email liên hệ (không bắt buộc)',
    example: 'hoang.trader@gmail.com',
  })
  @IsString()
  @IsOptional()
  email?: string;

  @ApiPropertyOptional({
    description: 'Username Telegram (không bắt buộc)',
    example: '@hoang_fx',
  })
  @IsString()
  @IsOptional()
  telegram?: string;

  @ApiProperty({
    description: 'Loại sản phẩm muốn thuê (BOT_EA, INDICATOR hoặc SIGNAL)',
    enum: ProductType,
    example: ProductType.BOT_EA,
  })
  @IsEnum(ProductType)
  productType: ProductType;

  @ApiPropertyOptional({
    description: 'UUID của sản phẩm đang xem',
  })
  @IsString()
  @IsOptional()
  productId?: string;

  @ApiProperty({
    description: 'Tên sản phẩm Bot EA / Indicator / Signal khách muốn thuê',
    example: 'Marine PropFirm Challenge Passer',
  })
  @IsString()
  @IsNotEmpty()
  productTitle: string;

  @ApiPropertyOptional({
    description: 'Gói thời hạn khách muốn thuê hoặc tư vấn',
    example: 'Thuê 1 Tháng',
  })
  @IsString()
  @IsOptional()
  rentalPlan?: string;

  @ApiPropertyOptional({
    description: 'Mức vốn dự kiến chạy tài khoản',
    example: '$500 - $2,000',
  })
  @IsString()
  @IsOptional()
  capitalRange?: string;

  @ApiPropertyOptional({
    description: 'Ghi chú thêm (sàn giao dịch, khung giờ liên hệ...)',
    example: 'Mình đang dùng sàn Exness MT5, cần hỗ trợ cài lên VPS.',
  })
  @IsString()
  @IsOptional()
  note?: string;
}

import { IsString, IsNotEmpty, IsOptional, IsEnum } from 'class-validator';
import { ProductType } from '@prisma/client';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CheckoutDto {
  @ApiPropertyOptional({
    description: 'Loại sản phẩm cần thanh toán (BOT_EA, INDICATOR hoặc SIGNAL)',
    enum: ProductType,
    example: ProductType.BOT_EA,
  })
  @IsEnum(ProductType)
  @IsOptional()
  productType?: ProductType;

  @ApiPropertyOptional({
    description: 'ID của Bot EA cần mua (nếu productType = BOT_EA)',
    example: 'dán-uuid-bot-ea-vào-đây',
  })
  @IsString()
  @IsOptional()
  botId?: string;

  @ApiPropertyOptional({
    description: 'ID của Indicator cần mua (nếu productType = INDICATOR)',
    example: '',
  })
  @IsString()
  @IsOptional()
  indicatorId?: string;

  @ApiPropertyOptional({
    description: 'ID của Signal cần đăng ký copy (nếu productType = SIGNAL)',
    example: '',
  })
  @IsString()
  @IsOptional()
  signalId?: string;

  @ApiProperty({
    description: 'Phương thức thanh toán (STRIPE, USDT, VIETQR, FREE)',
    example: 'VIETQR',
  })
  @IsString()
  @IsNotEmpty()
  paymentMethod: string;
}
